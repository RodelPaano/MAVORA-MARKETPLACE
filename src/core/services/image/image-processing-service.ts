// Import required types and services
import { AppError as AppException } from "@/core/errors/app-error";
import { logger } from "@/core/logger";
import * as FileSystem from "expo-file-system/legacy";
import * as ImageManipulator from "expo-image-manipulator";
import { Image, Platform } from "react-native";

/**
 * Image Processing Service
 * Handles image validation, compression, resizing, and optimization.
 *
 * Mirrors the functionality from the Flutter ImageProcessingService class.
 */
export class ImageProcessingService {
  // Image size limits
  public static readonly MAX_WIDTH = 1200;
  public static readonly MAX_HEIGHT = 1200;
  public static readonly QUALITY = 85;
  public static readonly THUMBNAIL_SIZE = 300;
  public static readonly MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
  public static readonly TARGET_SIZE_KB = 300; // Target 300KB per image
  public static readonly MAX_UPLOAD_BYTES = 1024 * 1024; // Hard limit 1MB after compression

  // Allowed file extensions
  private static readonly ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png", "webp"];

  // Singleton pattern
  private static instance: ImageProcessingService;

  private constructor() {}

  /** Get the singleton instance */
  public static getInstance(): ImageProcessingService {
    if (!ImageProcessingService.instance) {
      ImageProcessingService.instance = new ImageProcessingService();
    }
    return ImageProcessingService.instance;
  }

  /**
   * Validate image file before processing
   * @param fileUri - URI of the image file to validate
   * @returns Promise resolving to true if valid
   * @throws AppException if validation fails
   */
  public async validateImage(
    fileUri: string,
    fileName?: string | null,
    mimeType?: string | null,
  ): Promise<boolean> {
    try {
      const isWeb = Platform.OS === "web";
      const isInlineUri = /^(blob:|data:)/i.test(fileUri);
      let fileSize: number | null = null;
      let detectedType: string | null = null;

      // On web and inline URIs, fetch reads the file. expo-file-system does not
      // support blob/data URIs on every platform.
      if (isWeb || isInlineUri) {
        const response = await fetch(fileUri);
        if (!response.ok) {
          throw new AppException("invalid_file_type", "Valid image file type");
        }
        detectedType = response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() ?? null;
        const blob = await response.blob();
        fileSize = blob.size;
      } else {
        try {
          const fileInfo = await FileSystem.getInfoAsync(fileUri);
          if (!fileInfo.exists || typeof fileInfo.size !== "number") {
            throw new AppException("invalid_file_type", "Invalid image file type");
          }
          fileSize = fileInfo.size;
        } catch (fileError) {
          if (fileError instanceof AppException) throw fileError;
          const response = await fetch(fileUri);
          if (!response.ok) {
            throw new AppException("invalid_file_type", "Invalid image file type");
          }
          detectedType = response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() ?? null;
          const blob = await response.blob();
          fileSize = blob.size;
        }
      }

      // Check file size
      if (typeof fileSize === "number" && fileSize > ImageProcessingService.MAX_FILE_SIZE_BYTES) {
        throw new AppException("file_too_large", "File too large");
      }

      const allowedMimeTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
      const rawExt = (fileName ?? fileUri).split(/[?#]/, 1)[0].split(".").pop()?.toLowerCase();
      const ext = rawExt && /^[a-z0-9]+$/.test(rawExt) ? rawExt : null;
      const validExtension = Boolean(
        ext && ImageProcessingService.ALLOWED_EXTENSIONS.includes(ext),
      );
      const normalizedMime = (mimeType ?? detectedType)?.split(";")[0]?.trim().toLowerCase() ?? null;
      const validMimeType = Boolean(normalizedMime && allowedMimeTypes.includes(normalizedMime));
      const inlineImageData = /^data:image\/(jpeg|jpg|png|webp)[;,]/i.test(fileUri);

      // Web pickers may send a blob URI with no file name. Use the image MIME
      // type from the asset or the fetched blob instead of rejecting the file.
      if (normalizedMime && !validMimeType) {
        throw new AppException(
          "invalid_file_type",
          "Invalid file type. Use JPG, PNG, or WebP only.",
        );
      }
      if (!validExtension && !validMimeType && !inlineImageData && !isWeb) {
        throw new AppException(
          "invalid_file_type",
          "Invalid file type. Use JPG, PNG, or WebP only.",
        );
      }

      return true;
    } catch (error) {
      if (error instanceof AppException) {
        throw error;
      }
      throw new AppException("invalid_file_type", "Invalid image file");
    }
  }

  /**
   * Optimize image for upload
   * Compresses and resizes to meet size and dimension requirements
   * @param fileUri - URI of the image file to optimize
   * @returns Promise resolving to optimized image URI
   * @throws AppException if processing fails
   */
  public async optimizeImage(
    fileUri: string,
    fileName?: string | null,
    mimeType?: string | null,
  ): Promise<string> {
    try {
      await this.validateImage(fileUri, fileName, mimeType);

      if (Platform.OS === "web") {
        try {
          const dimensions = await this.getImageDimensions(fileUri);
          return await this._optimizeWithManipulator(fileUri, dimensions);
        } catch (webManipulatorError) {
          logger.warn("ImageManipulator failed on web; using canvas compression.", {
            webManipulatorError,
          });
          return await this._optimizeOnWeb(fileUri);
        }
      }

      const dimensions = await this.getImageDimensions(fileUri);
      return await this._optimizeWithManipulator(fileUri, dimensions);
    } catch (error) {
      if (error instanceof AppException) {
        throw error;
      }
      throw new AppException("unknown", "Image processing failed");
    }
  }

  /**
   * Resize and compress in passes until the file is at or below the target.
   * Returns the smallest safe result, or rejects images that stay above 1 MB.
   */
  private async _optimizeWithManipulator(
    fileUri: string,
    dimensions: { width: number; height: number },
  ): Promise<string> {
    const targetBytes = ImageProcessingService.TARGET_SIZE_KB * 1024;
    const qualities = [85, 75, 65, 55, 45, 35];
    const scales = [1, 0.85, 0.7, 0.58, 0.48, 0.4];
    let bestUri: string | null = null;
    let bestSize = Number.POSITIVE_INFINITY;

    for (let index = 0; index < qualities.length; index += 1) {
      const maxWidth = Math.max(
        320,
        Math.round(ImageProcessingService.MAX_WIDTH * scales[index]),
      );
      const maxHeight = Math.max(
        320,
        Math.round(ImageProcessingService.MAX_HEIGHT * scales[index]),
      );
      const resizeScale = Math.min(
        1,
        maxWidth / Math.max(1, dimensions.width),
        maxHeight / Math.max(1, dimensions.height),
      );
      const resize =
        resizeScale < 1
          ? [
              {
                resize: {
                  width: Math.max(1, Math.round(dimensions.width * resizeScale)),
                  height: Math.max(1, Math.round(dimensions.height * resizeScale)),
                },
              },
            ]
          : [];

      const result = await ImageManipulator.manipulateAsync(fileUri, resize, {
        base64: false,
        compress: qualities[index],
        format: ImageManipulator.SaveFormat.JPEG,
      });
      const size = await this._getUriSize(result.uri);
      if (size !== null && size > 0 && size < bestSize) {
        bestSize = size;
        bestUri = result.uri;
      }
      if (size !== null && size <= targetBytes) {
        return result.uri;
      }
      if (size === null && !bestUri) {
        bestUri = result.uri;
      }
    }

    if (bestUri && bestSize <= ImageProcessingService.MAX_UPLOAD_BYTES) {
      return bestUri;
    }
    throw new AppException(
      "file_too_large",
      "Image could not be compressed below 1 MB. Choose a smaller image.",
    );
  }

  /** Browser-only canvas compression fallback for blob/data image URIs. */
  private async _optimizeOnWeb(fileUri: string): Promise<string> {
    if (typeof document === "undefined" || typeof createImageBitmap === "undefined") {
      throw new AppException("unknown", "Image compression is not supported in this browser.");
    }
    const response = await fetch(fileUri);
    if (!response.ok) {
      throw new AppException("invalid_file_type", "Unable to read the selected image.");
    }
    const sourceBlob = await response.blob();
    if (!sourceBlob.type.toLowerCase().startsWith("image/")) {
      throw new AppException("invalid_file_type", "Invalid image file type.");
    }
    const bitmap = await createImageBitmap(sourceBlob);
    try {
      const targetBytes = ImageProcessingService.TARGET_SIZE_KB * 1024;
      const qualities = [0.85, 0.72, 0.6, 0.48, 0.38];
      const scales = [1, 0.85, 0.7, 0.58, 0.48];
      let bestBlob: Blob | null = null;
      let bestUrl: string | null = null;

      for (let index = 0; index < qualities.length; index += 1) {
        const maxWidth = Math.max(
          320,
          Math.round(ImageProcessingService.MAX_WIDTH * scales[index]),
        );
        const maxHeight = Math.max(
          320,
          Math.round(ImageProcessingService.MAX_HEIGHT * scales[index]),
        );
        const scale = Math.min(
          1,
          maxWidth / Math.max(1, bitmap.width),
          maxHeight / Math.max(1, bitmap.height),
        );
        const width = Math.max(1, Math.round(bitmap.width * scale));
        const height = Math.max(1, Math.round(bitmap.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        if (!context) {
          throw new AppException("unknown", "Image compression is not supported in this browser.");
        }
        context.fillStyle = "#FFFFFF";
        context.fillRect(0, 0, width, height);
        context.drawImage(bitmap, 0, 0, width, height);
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/jpeg", qualities[index]),
        );
        if (!blob || blob.size <= 0) continue;
        if (!bestBlob || blob.size < bestBlob.size) {
          if (bestUrl) URL.revokeObjectURL(bestUrl);
          bestBlob = blob;
          bestUrl = URL.createObjectURL(blob);
        }
        if (blob.size <= targetBytes && bestUrl) {
          return bestUrl;
        }
      }

      if (bestBlob && bestBlob.size <= ImageProcessingService.MAX_UPLOAD_BYTES && bestUrl) {
        return bestUrl;
      }
      if (bestUrl) URL.revokeObjectURL(bestUrl);
      throw new AppException(
        "file_too_large",
        "Image could not be compressed below 1 MB. Choose a smaller image.",
      );
    } finally {
      bitmap.close();
    }
  }

  private async _getUriSize(uri: string): Promise<number | null> {
    if (Platform.OS === "web" || /^(blob:|data:)/i.test(uri)) {
      try {
        const response = await fetch(uri);
        if (!response.ok) return null;
        return (await response.blob()).size;
      } catch {
        return null;
      }
    }
    try {
      const info = await FileSystem.getInfoAsync(uri);
      if (info.exists && typeof info.size === "number") return info.size;
    } catch {
      // Fall through to fetch.
    }
    try {
      const response = await fetch(uri);
      if (!response.ok) return null;
      return (await response.blob()).size;
    } catch {
      return null;
    }
  }

  /**
   * Generate thumbnail from image
   * @param fileUri - URI of the image file
   * @returns Promise resolving to thumbnail image URI or null if failed
   */
  public async generateThumbnail(fileUri: string): Promise<string | null> {
    try {
      await this.validateImage(fileUri);

      const result = await ImageManipulator.manipulateAsync(
        fileUri,
        [
          {
            resize: {
              width: ImageProcessingService.THUMBNAIL_SIZE,
              height: ImageProcessingService.THUMBNAIL_SIZE,
            },
          },
        ],
        {
          base64: false,
          compress: 70,
          format: ImageManipulator.SaveFormat.JPEG,
        },
      );

      return result.uri;
    } catch (error) {
      logger.warn("Error generating thumbnail:", { error });
      return null;
    }
  }

  /**
   * Optimize multiple images
   * @param fileUris - Array of image file URIs to optimize
   * @returns Promise resolving to array of optimized image URIs
   */
  public async optimizeImages(fileUris: string[]): Promise<string[]> {
    const optimizedFiles: string[] = [];

    for (const fileUri of fileUris) {
      try {
        const optimized = await this.optimizeImage(fileUri);
        optimizedFiles.push(optimized);
      } catch (error) {
        console.warn(`Error optimizing image ${fileUri}:`, error);
        // Skip failed images
        continue;
      }
    }

    return optimizedFiles;
  }

  /**
   * Calculate optimal quality based on current size and target
   * @param currentSize - Current file size in bytes
   * @param targetSize - Target file size in bytes
   * @returns Quality percentage (0-100)
   */
  private _calculateQuality(currentSize: number, targetSize: number): number {
    if (currentSize <= targetSize) {
      return ImageProcessingService.QUALITY;
    }

    // Calculate compression ratio needed
    const ratio = targetSize / currentSize;

    // Adjust quality based on ratio
    // If we need 50% reduction, use 50% of current quality
    const newQuality = Math.min(
      ImageProcessingService.QUALITY,
      Math.max(40, ImageProcessingService.QUALITY * ratio),
    );

    return Math.round(newQuality);
  }

  /**
   * Get image dimensions
   * @param fileUri - URI of the image file
   * @returns Promise resolving to image dimensions or null if failed
   */
  public async getImageDimensions(
    fileUri: string,
  ): Promise<{ width: number; height: number }> {
    try {
      return await new Promise((resolve, reject) => {
        Image.getSize(
          fileUri,
          (width, height) => resolve({ width, height }),
          (error) => reject(error),
        );
      });
    } catch (error) {
      logger.warn("Error getting image dimensions:", { error });
      throw new AppException("invalid_file_type", "Unable to read image dimensions");
    }
  }

  /**
   * Check if image needs optimization
   * @param fileUri - URI of the image file
   * @returns Promise resolving to true if image needs optimization
   */
  public async needsOptimization(fileUri: string): Promise<boolean> {
    try {
      await this.validateImage(fileUri);

      const fileInfo = await FileSystem.getInfoAsync(fileUri);
      if (!fileInfo.exists || typeof fileInfo.size !== "number") {
        return false;
      }

      return fileInfo.size > ImageProcessingService.TARGET_SIZE_KB * 1024;
    } catch {
      return false;
    }
  }

  /**
   * Get resize instructions based on image dimensions
   * @param fileUri - URI of the image file
   * @returns Array of resize operations
   */
  private async _getResizeInstructions(
    fileUri: string,
    fileName?: string | null,
    mimeType?: string | null,
  ): Promise<{ resize: { width?: number; height?: number } }[]> {
    await this.validateImage(fileUri, fileName, mimeType);
    const { width, height } = await this.getImageDimensions(fileUri);
    const scale = Math.min(
      1,
      ImageProcessingService.MAX_WIDTH / width,
      ImageProcessingService.MAX_HEIGHT / height,
    );
    if (scale === 1) return [];
    return [{
      resize: {
        width: Math.max(1, Math.round(width * scale)),
        height: Math.max(1, Math.round(height * scale)),
      },
    }];
  }
}

// Export a singleton instance for convenience
export const imageProcessingService = ImageProcessingService.getInstance();
