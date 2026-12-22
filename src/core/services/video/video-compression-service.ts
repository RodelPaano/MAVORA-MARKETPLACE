import { AppConstants } from "@/core/constants/app-constants";
import { logger } from "@/core/logger";
import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";

export type CompressedVideo = {
  uri: string;
  mimeType: "video/mp4" | "video/webm" | "video/quicktime";
  extension: ".mp4" | ".webm" | ".mov";
  sizeBytes: number;
  durationSeconds: number;
  width: number | null;
  height: number | null;
  wasCompressed: boolean;
};

export type VideoCompressionInput = {
  uri: string;
  fileName?: string | null;
  mimeType?: string | null;
  fileSizeBytes?: number | null;
  durationMs?: number | null;
  width?: number | null;
  height?: number | null;
};

type CompressionOptions = {
  /** Size we aim for after compression. Defaults to 4 MB. */
  targetBytes?: number;
  /** Server / bucket hard limit. Defaults to 5 MB. */
  hardMaxBytes?: number;
  maxDurationSeconds?: number;
  onProgress?: (progress: number) => void;
};

const MAX_INPUT_BYTES = 250 * 1024 * 1024;
const DEFAULT_TARGET_BYTES = 4 * 1024 * 1024;
const DEFAULT_HARD_MAX_BYTES = AppConstants.maxProductVideoBytes;
const DEFAULT_MAX_DURATION_SECONDS = AppConstants.maxProductVideoDurationSeconds;

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

function even(value: number): number {
  const rounded = Math.max(2, Math.round(value));
  return rounded % 2 === 0 ? rounded : rounded + 1;
}

function waitForMediaEvent(
  element: HTMLVideoElement,
  eventName: "loadedmetadata" | "loadeddata" | "seeked",
): Promise<void> {
  return new Promise((resolve, reject) => {
    const onSuccess = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error("Unable to read this video file."));
    };
    const cleanup = () => {
      element.removeEventListener(eventName, onSuccess);
      element.removeEventListener("error", onError);
    };
    element.addEventListener(eventName, onSuccess, { once: true });
    element.addEventListener("error", onError, { once: true });
  });
}

function pickWebRecorderMimeType(): string {
  const candidates = [
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/mp4",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  for (const candidate of candidates) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(candidate)) {
      return candidate;
    }
  }
  return "";
}

function webVideoMimeDetails(recorderMimeType: string): {
  mimeType: CompressedVideo["mimeType"];
  extension: CompressedVideo["extension"];
} {
  if (recorderMimeType.toLowerCase().startsWith("video/mp4")) {
    return { mimeType: "video/mp4", extension: ".mp4" };
  }
  return { mimeType: "video/webm", extension: ".webm" };
}

async function recordWebVideo(
  video: HTMLVideoElement,
  durationSeconds: number,
  sourceWidth: number,
  sourceHeight: number,
  maxDimension: number,
  videoBitsPerSecond: number,
  targetBytes: number,
  onProgress?: (progress: number) => void,
): Promise<{ blob: Blob; width: number; height: number; mimeType: string }> {
  void targetBytes;
  const scale = Math.min(1, maxDimension / Math.max(sourceWidth, sourceHeight));
  const width = even(sourceWidth * scale);
  const height = even(sourceHeight * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Video compression is not supported on this device.");

  context.drawImage(video, 0, 0, width, height);

  const stream = canvas.captureStream(30);
  // Add the original audio when the browser exposes it. Video is always
  // re-encoded through the canvas, so the output is smaller than the source.
  try {
    const capture = (video as HTMLVideoElement & {
      captureStream?: () => MediaStream;
      mozCaptureStream?: () => MediaStream;
    });
    const sourceStream = capture.captureStream?.() ?? capture.mozCaptureStream?.();
    sourceStream?.getAudioTracks().forEach((track) => stream.addTrack(track));
  } catch {
    // Audio capture is best-effort; the compressed video still uploads.
  }

  const recorderMimeType = pickWebRecorderMimeType();
  if (!recorderMimeType) {
    throw new Error("This browser cannot compress video. Try Chrome, Edge, or Safari.");
  }

  const recorder = new MediaRecorder(stream, {
    mimeType: recorderMimeType,
    videoBitsPerSecond,
    audioBitsPerSecond: 64_000,
  });
  const chunks: BlobPart[] = [];
  let frameHandle = 0;

  const cleanup = () => {
    if (frameHandle) cancelAnimationFrame(frameHandle);
    stream.getTracks().forEach((track) => track.stop());
  };

  return await new Promise<{ blob: Blob; width: number; height: number; mimeType: string }>((resolve, reject) => {
    let settled = false;
    const fail = (error: Error) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(error);
    };

    const drawFrame = () => {
      if (video.ended) return;
      try {
        context.drawImage(video, 0, 0, width, height);
      } catch {
        // The frame may not be ready yet; the next animation frame retries.
      }
      if (durationSeconds > 0) {
        onProgress?.(clamp(video.currentTime / durationSeconds, 0.02, 0.95));
      }
      frameHandle = requestAnimationFrame(drawFrame);
    };

    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) chunks.push(event.data);
    };
    recorder.onerror = () => fail(new Error("Video compression failed. Try another video."));
    recorder.onstop = () => {
      if (settled) return;
      settled = true;
      cleanup();
      const type = recorder.mimeType || recorderMimeType;
      const blob = new Blob(chunks, { type });
      if (!blob.size) {
        reject(new Error("Video compression produced an empty file."));
        return;
      }
      resolve({ blob, width, height, mimeType: type });
    };

    const finish = () => {
      if (recorder.state !== "inactive") recorder.stop();
    };

    video.onended = finish;
    video.onerror = () => fail(new Error("Unable to play this video for compression."));

    video.currentTime = 0;
    recorder.start(250);
    frameHandle = requestAnimationFrame(drawFrame);
    video.play().catch((error: unknown) => {
      // Autoplay with sound can be blocked. Retry muted so compression can
      // still finish (the picture is always re-encoded).
      if (video.muted) {
        fail(error instanceof Error ? error : new Error("Unable to play this video."));
        return;
      }
      video.muted = true;
      video.play().catch((playError: unknown) =>
        fail(playError instanceof Error ? playError : new Error("Unable to play this video.")),
      );
    });
  });
}

async function compressWebVideo(
  input: VideoCompressionInput,
  options: Required<Pick<CompressionOptions, "targetBytes" | "hardMaxBytes" | "maxDurationSeconds">> &
    Pick<CompressionOptions, "onProgress">,
): Promise<CompressedVideo> {
  if (typeof document === "undefined" || typeof MediaRecorder === "undefined") {
    throw new Error("Video compression is not supported in this browser.");
  }
  if (input.fileSizeBytes && input.fileSizeBytes > MAX_INPUT_BYTES) {
    throw new Error("This video is too large to process. Choose a file up to 250 MB.");
  }
  if (
    input.durationMs &&
    input.durationMs / 1000 > options.maxDurationSeconds
  ) {
    throw new Error(`Video must be ${options.maxDurationSeconds} seconds or shorter.`);
  }

  const video = document.createElement("video");
  video.preload = "auto";
  video.playsInline = true;
  video.setAttribute("playsinline", "true");
  video.crossOrigin = "anonymous";
  video.src = input.uri;
  video.load();

  try {
    await waitForMediaEvent(video, "loadedmetadata");
    const durationSeconds = Number.isFinite(video.duration)
      ? video.duration
      : (input.durationMs ?? 0) / 1000;
    const sourceWidth = video.videoWidth || input.width || 0;
    const sourceHeight = video.videoHeight || input.height || 0;

    if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
      throw new Error("Unable to read the video duration.");
    }
    if (durationSeconds > options.maxDurationSeconds) {
      throw new Error(`Video must be ${options.maxDurationSeconds} seconds or shorter.`);
    }
    if (!sourceWidth || !sourceHeight) {
      throw new Error("Unable to read the video size.");
    }

    options.onProgress?.(0.02);
    await waitForMediaEvent(video, "loadeddata").catch(() => undefined);

    const isLongClip = durationSeconds > 30;
    const baseDimension = isLongClip ? 540 : 720;
    const bitBudget = Math.max(
      180_000,
      Math.floor((options.targetBytes * 8 * 0.85) / durationSeconds) - 64_000,
    );
    const baseBitrate = clamp(bitBudget, 160_000, 2_200_000);
    const attempts = [
      { maxDimension: baseDimension, bitrate: baseBitrate },
      { maxDimension: Math.min(baseDimension, 420), bitrate: Math.max(130_000, Math.round(baseBitrate * 0.62)) },
    ];

    let lastError: Error | null = null;
    for (const attempt of attempts) {
      try {
        video.currentTime = 0;
        await waitForMediaEvent(video, "seeked").catch(() => undefined);
        const recorded = await recordWebVideo(
          video,
          durationSeconds,
          sourceWidth,
          sourceHeight,
          attempt.maxDimension,
          attempt.bitrate,
          options.targetBytes,
          options.onProgress,
        );
        if (recorded.blob.size > options.hardMaxBytes) {
          lastError = new Error("Video is still larger than 5 MB after compression.");
          continue;
        }
        const details = webVideoMimeDetails(recorded.mimeType);
        const uri = URL.createObjectURL(recorded.blob);
        options.onProgress?.(1);
        return {
          uri,
          mimeType: details.mimeType,
          extension: details.extension,
          sizeBytes: recorded.blob.size,
          durationSeconds,
          width: recorded.width,
          height: recorded.height,
          wasCompressed: true,
        };
      } catch (error) {
        lastError = error instanceof Error ? error : new Error("Video compression failed.");
      }
    }

    throw lastError ?? new Error("Video compression failed.");
  } finally {
    video.pause();
    video.removeAttribute("src");
    video.load();
  }
}

async function nativeFileSize(uri: string, fallback: number | null | undefined): Promise<number> {
  try {
    const info = await FileSystem.getInfoAsync(uri);
    if (info.exists && typeof info.size === "number" && info.size > 0) {
      return info.size;
    }
  } catch {
    // Fall through to the metadata size.
  }
  return typeof fallback === "number" && fallback > 0 ? fallback : 0;
}

function mimeFromUri(uri: string): {
  mimeType: CompressedVideo["mimeType"];
  extension: CompressedVideo["extension"];
} {
  const clean = uri.split(/[?#]/, 1)[0].toLowerCase();
  if (clean.endsWith(".webm")) return { mimeType: "video/webm", extension: ".webm" };
  if (clean.endsWith(".mov") || clean.endsWith(".qt")) {
    return { mimeType: "video/quicktime", extension: ".mov" };
  }
  return { mimeType: "video/mp4", extension: ".mp4" };
}

async function compressNativeVideo(
  input: VideoCompressionInput,
  options: Required<Pick<CompressionOptions, "targetBytes" | "hardMaxBytes" | "maxDurationSeconds">> &
    Pick<CompressionOptions, "onProgress">,
): Promise<CompressedVideo> {
  if (input.fileSizeBytes && input.fileSizeBytes > MAX_INPUT_BYTES) {
    throw new Error("This video is too large to process. Choose a file up to 250 MB.");
  }
  if (input.durationMs && input.durationMs / 1000 > options.maxDurationSeconds) {
    throw new Error(`Video must be ${options.maxDurationSeconds} seconds or shorter.`);
  }

  let compressor: typeof import("expo-image-and-video-compressor") | null = null;
  try {
    compressor = await import("expo-image-and-video-compressor");
  } catch (error) {
    logger.warn("Native video compressor is unavailable in this build.", { error });
  }

  const originalSize = await nativeFileSize(input.uri, input.fileSizeBytes);
  if (!compressor) {
    if (originalSize > options.hardMaxBytes) {
      throw new Error(
        "Video compression is not available in this build. Use the web app or a development build to compress large videos.",
      );
    }
    const fallbackDuration = (input.durationMs ?? 0) / 1000;
    if (!Number.isFinite(fallbackDuration) || fallbackDuration <= 0) {
      throw new Error("Unable to read the video duration.");
    }
    const details = mimeFromUri(input.uri);
    if (details.mimeType === "video/quicktime") {
      // Keep the server whitelist happy when the picker returns a MOV file.
      throw new Error("Video needs re-encoding, but compression is unavailable in this build.");
    }
    return {
      uri: input.uri,
      mimeType: details.mimeType,
      extension: details.extension,
      sizeBytes: originalSize,
      durationSeconds: fallbackDuration,
      width: input.width ?? null,
      height: input.height ?? null,
      wasCompressed: false,
    };
  }

  let metadata: Awaited<ReturnType<typeof compressor.getMetadata>>;
  try {
    metadata = await compressor.getMetadata(input.uri);
  } catch {
    metadata = {
      width: input.width ?? 0,
      height: input.height ?? 0,
      duration: (input.durationMs ?? 0) / 1000,
      size: originalSize,
      extension: "mp4",
    };
  }

  const durationSeconds = metadata.duration || (input.durationMs ?? 0) / 1000;
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
    throw new Error("Unable to read the video duration.");
  }
  if (durationSeconds > options.maxDurationSeconds) {
    throw new Error(`Video must be ${options.maxDurationSeconds} seconds or shorter.`);
  }

  const sourceWidth = metadata.width || input.width || 0;
  const sourceHeight = metadata.height || input.height || 0;
  const isLongClip = durationSeconds > 30;
  const baseDimension = isLongClip ? 540 : 720;
  const bitBudget = Math.max(
    180_000,
    Math.floor((options.targetBytes * 8 * 0.85) / durationSeconds) - 96_000,
  );
  const baseBitrate = clamp(bitBudget, 180_000, 1_800_000);
  const attempts = [
    { maxSize: baseDimension, bitrate: baseBitrate },
    { maxSize: Math.min(baseDimension, 420), bitrate: Math.max(130_000, Math.round(baseBitrate * 0.62)) },
  ];

  let lastError: Error | null = null;
  for (const attempt of attempts) {
    try {
      options.onProgress?.(0.05);
      const compressedUri = await compressor.compress(
        input.uri,
        {
          bitrate: attempt.bitrate,
          maxSize: attempt.maxSize,
          codec: "h264",
          speed: "fast",
          minimumFileSizeForCompress: 0.15,
          progressDivider: 5,
        },
        (progress: number) => options.onProgress?.(0.05 + clamp(progress, 0, 1) * 0.9),
      );
      const compressedMetadata = await compressor.getMetadata(compressedUri).catch(() => null);
      const sizeBytes = await nativeFileSize(compressedUri, compressedMetadata?.size ?? null);
      if (sizeBytes <= 0) throw new Error("Compressed video size could not be read.");
      if (sizeBytes > options.hardMaxBytes) {
        lastError = new Error("Video is still larger than 5 MB after compression.");
        continue;
      }
      const details = mimeFromUri(compressedUri);
      if (details.mimeType === "video/quicktime") {
        throw new Error("Compressed video format is not supported. Try another video.");
      }
      const scale = Math.min(1, attempt.maxSize / Math.max(sourceWidth || 1, sourceHeight || 1));
      options.onProgress?.(1);
      return {
        uri: compressedUri,
        mimeType: details.mimeType,
        extension: details.extension,
        sizeBytes,
        durationSeconds,
        width: compressedMetadata?.width || (sourceWidth ? even(sourceWidth * scale) : null),
        height: compressedMetadata?.height || (sourceHeight ? even(sourceHeight * scale) : null),
        wasCompressed: true,
      };
    } catch (error) {
      lastError = error instanceof Error ? error : new Error("Video compression failed.");
    }
  }

  // Last resort: if the original is already below the limit, keep it so the
  // seller can still upload. Oversized files are rejected.
  if (originalSize > 0 && originalSize <= options.hardMaxBytes) {
    const details = mimeFromUri(input.uri);
    if (details.mimeType !== "video/quicktime") {
      options.onProgress?.(1);
      return {
        uri: input.uri,
        mimeType: details.mimeType,
        extension: details.extension,
        sizeBytes: originalSize,
        durationSeconds,
        width: sourceWidth || null,
        height: sourceHeight || null,
        wasCompressed: false,
      };
    }
  }
  throw lastError ?? new Error("Video compression failed. Try a shorter or smaller video.");
}

export class VideoCompressionService {
  private static instance: VideoCompressionService;

  private constructor() {}

  public static getInstance(): VideoCompressionService {
    if (!VideoCompressionService.instance) {
      VideoCompressionService.instance = new VideoCompressionService();
    }
    return VideoCompressionService.instance;
  }

  /**
   * Shrinks a picked product video to fit the 5 MB server limit before any
   * upload happens. Web uses canvas + MediaRecorder; native builds use the
   * hardware Expo compressor module.
   */
  public async compressVideo(
    input: VideoCompressionInput,
    options: CompressionOptions = {},
  ): Promise<CompressedVideo> {
    const resolved = {
      targetBytes: options.targetBytes ?? DEFAULT_TARGET_BYTES,
      hardMaxBytes: options.hardMaxBytes ?? DEFAULT_HARD_MAX_BYTES,
      maxDurationSeconds: options.maxDurationSeconds ?? DEFAULT_MAX_DURATION_SECONDS,
      onProgress: options.onProgress,
    };

    if (input.mimeType && !input.mimeType.toLowerCase().startsWith("video/")) {
      throw new Error("Choose a video file.");
    }

    return Platform.OS === "web"
      ? compressWebVideo(input, resolved)
      : compressNativeVideo(input, resolved);
  }
}

export const videoCompressionService = VideoCompressionService.getInstance();

export function formatVideoBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
