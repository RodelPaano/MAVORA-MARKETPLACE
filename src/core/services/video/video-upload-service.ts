import { AppConstants } from "@/core/constants/app-constants";
import { mapError } from "@/core/errors/app-error";
import { logger } from "@/core/logger";
import type { CompressedVideo } from "@/core/services/video/video-compression-service";
import * as supabaseService from "@/core/services/supabase-service";
import * as Crypto from "expo-crypto";

const ALLOWED_MIME_TYPES: CompressedVideo["mimeType"][] = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
];

/**
 * Uploads already-compressed product videos to the private-write,
 * public-read `product-videos` bucket. The file path is always owned by the
 * business folder so storage RLS can verify membership.
 */
export class VideoUploadService {
  private static instance: VideoUploadService;

  private constructor() {}

  public static getInstance(): VideoUploadService {
    if (!VideoUploadService.instance) {
      VideoUploadService.instance = new VideoUploadService();
    }
    return VideoUploadService.instance;
  }

  public async uploadProductVideo(
    video: CompressedVideo,
    businessId: string,
    productId: string,
  ): Promise<string> {
    let path: string | null = null;
    try {
      if (!businessId || !productId) throw new Error("Choose a product before uploading a video.");
      if (!ALLOWED_MIME_TYPES.includes(video.mimeType)) {
        throw new Error("Invalid video file type.");
      }
      if (!Number.isFinite(video.sizeBytes) || video.sizeBytes <= 0) {
        throw new Error("The compressed video is empty.");
      }
      if (video.sizeBytes > AppConstants.maxProductVideoBytes) {
        throw new Error("Video exceeds the 5 MB upload limit after compression.");
      }
      if (
        !Number.isFinite(video.durationSeconds) ||
        video.durationSeconds <= 0 ||
        video.durationSeconds > AppConstants.maxProductVideoDurationSeconds
      ) {
        throw new Error("Video must be 60 seconds or shorter.");
      }

      const response = await fetch(video.uri);
      if (!response.ok) throw new Error("Unable to read the compressed video.");
      const bytes = new Uint8Array(await response.arrayBuffer());
      if (!bytes.length) throw new Error("The compressed video is empty.");
      if (bytes.length > AppConstants.maxProductVideoBytes) {
        throw new Error("Video exceeds the 5 MB upload limit after compression.");
      }
      if (Math.abs(bytes.length - video.sizeBytes) > 1024) {
        throw new Error("Compressed video size does not match its metadata. Choose the video again.");
      }

      path = `${businessId}/${productId}/${Crypto.randomUUID()}${video.extension}`;
      logger.info("Uploading product video:", {
        bucket: AppConstants.productVideosBucket,
        businessId,
        productId,
        path,
        mimeType: video.mimeType,
        sizeBytes: video.sizeBytes,
      });
      const { error } = await supabaseService
        .storageBucket(AppConstants.productVideosBucket)
        .upload(path, bytes, {
          contentType: video.mimeType,
          upsert: false,
        });
      if (error) throw mapError(error);
      return path;
    } catch (error) {
      logger.error("Error uploading product video:", {
        error,
        bucket: AppConstants.productVideosBucket,
        businessId,
        productId,
        path,
      });
      throw error;
    }
  }

  public async deleteProductVideo(path: string): Promise<void> {
    if (!path || !path.trim()) return;
    try {
      const { error } = await supabaseService
        .storageBucket(AppConstants.productVideosBucket)
        .remove([path]);
      if (error) throw mapError(error);
    } catch (error) {
      logger.error("Error deleting product video:", { error, path });
      throw error;
    }
  }
}

export const videoUploadService = VideoUploadService.getInstance();
