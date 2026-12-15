// Import required types and services
import { AppError as AppException } from "@/core/errors/app-error";
import { logger } from "@/core/logger";
import * as FileSystem from "expo-file-system";
import * as ImageManipulator from "expo-image-manipulator";
import { Image } from "react-native";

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
      // Check if file exists
      const fileInfo = await FileSystem.getInfoAsync(fileUri);
      if (!fileInfo.exists || typeof fileInfo.size !== "number") {
        throw new AppException("invalid_file_type", "Invalid image file type");
      }

      // Check file size
      if (fileInfo.size > ImageProcessingService.MAX_FILE_SIZE_BYTES) {
        throw new AppException("file_too_large", "File too large");
      }

      // Check file extension
      const ext = (fileName ?? fileUri).split(/[?#]/, 1)[0].split(".").pop()?.toLowerCase();
      const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp"];
      const validExtension = Boolean(
        ext && ImageProcessingService.ALLOWED_EXTENSIONS.includes(ext),
      );
      const validMimeType = Boolean(mimeType && allowedMimeTypes.includes(mimeType));
      if ((!validExtension && !validMimeType) || (mimeType && !validMimeType)) {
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
      // Validate first
      await this.validateImage(fileUri, fileName, mimeType);

      // Process image with expo-image-manipulator
      const result = await ImageManipulator.manipulateAsync(
        fileUri,
        await this._getResizeInstructions(fileUri, fileName, mimeType),
        {
          base64: false,
          compress: ImageProcessingService.QUALITY,
          format: ImageManipulator.SaveFormat.JPEG,
        },
      );

      // Check if we met the target size, if not, compress more aggressively
      const resultInfo = await FileSystem.getInfoAsync(result.uri);
      const targetSizeBytes = ImageProcessingService.TARGET_SIZE_KB * 1024;

      if (!resultInfo.exists || typeof resultInfo.size !== "number") {
        return result.uri;
      }

      if (resultInfo.size > targetSizeBytes) {
        // Calculate aggressive compression
        const aggressiveQuality = this._calculateQuality(
          resultInfo.size,
          targetSizeBytes,
        );

        const aggressiveResult = await ImageManipulator.manipulateAsync(
          fileUri,
          await this._getResizeInstructions(fileUri, fileName, mimeType),
          {
            base64: false,
            compress: aggressiveQuality,
            format: ImageManipulator.SaveFormat.JPEG,
          },
        );

        const aggressiveInfo = await FileSystem.getInfoAsync(
          aggressiveResult.uri,
        );
        if (
          aggressiveInfo.exists &&
          typeof aggressiveInfo.size === "number" &&
          aggressiveInfo.size < resultInfo.size
        ) {
          return aggressiveResult.uri;
        }
      }

      return result.uri;
    } catch (error) {
      if (error instanceof AppException) {
        throw error;
      }
      throw new AppException("unknown", "Image processing failed");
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
