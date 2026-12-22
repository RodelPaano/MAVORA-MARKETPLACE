// Import required types and services
import { AppConstants } from "@/core/constants/app-constants";
import { imageProcessingService } from "@/core/services/image/image-processing-service";
import { mapError } from "@/core/errors/app-error";
import { logger } from "@/core/logger";
import * as supabaseService from "@/core/services/supabase-service";
import { Platform } from "react-native";

/**
 * Image Upload Service
 * Handles image picking, compression, uploading to Supabase Storage,
 * and providing public URLs for uploaded images.
 *
 * Mirrors the functionality from the Flutter ImageUploadService class.
 */
export class ImageUploadService {
  private static instance: ImageUploadService;

  // Private constructor to enforce singleton pattern
  private constructor() {}

  /** Get the singleton instance */
  public static getInstance(): ImageUploadService {
    if (!ImageUploadService.instance) {
      ImageUploadService.instance = new ImageUploadService();
    }
    return ImageUploadService.instance;
  }

  // ─────────────────────────────────────────
  // CONSTANTS
  // ─────────────────────────────────────

  private static readonly MAX_BYTES = 5 * 1024 * 1024; // 5MB
  private static readonly MAX_PRODUCT_IMAGE_BYTES = 1024 * 1024; // 1MB after compression

  // ─────────────────────────────────────────
  // PICK IMAGE
  // ─────────────────────────────────────

  /**
   * Pick an image from gallery or camera
   * @param source - Image source (gallery or camera)
   * @returns Promise resolving to picked image file or null if cancelled
   */
  public async pickImage(
    source: "gallery" | "camera" = "gallery",
  ): Promise<File | null> {
    logger.debug("Image picked from source", { source });
    // Note: In Expo, we'd typically use expo-image-picker.
    // This is a placeholder until native image-picker setup is added.
    return null;
  }

  // ─────────────────────────────────────────
  // HELPERS (internal)
  // ─────────────────────────────────────

  /**
   * Get file extension for saved file
   * @param fileName - Original file name
   * @returns File extension including dot (e.g., '.jpg')
   */
  private _fileExtension(fileName: string): string {
    // In web, we might want to preserve original extension
    // For now, default to .webp for better compression
    const ext = fileName.toLowerCase().split(".").pop();
    if (!ext) return ".webp";

    switch (ext) {
      case "jpg":
      case "jpeg":
        return ".jpg";
      case "png":
        return ".png";
      case "webp":
        return ".webp";
      default:
        return ".jpg"; // Default fallback
    }
  }

  /**
   * Determine content type for upload
   * @param fileName - Original file name
   * @returns MIME type string
   */
  private _contentType(fileName: string): string {
    const ext = fileName.toLowerCase().split(".").pop();
    if (!ext) return "image/jpeg";

    switch (ext) {
      case "jpg":
      case "jpeg":
        return "image/jpeg";
      case "png":
        return "image/png";
      case "webp":
        return "image/webp";
      default:
        return "image/jpeg";
    }
  }

  // ─────────────────────────────────────────
  // COMPRESS IMAGE
  // ─────────────────────────────────────

  /**
   * Compress and optimize image for upload
   * @param imageFile - Image file to compress
   * @returns Promise resolving to compressed image bytes
   */
  private async _compressImage(imageFile: File): Promise<Uint8Array> {
    try {
      // Read image file as ArrayBuffer
      const arrayBuffer = await imageFile.arrayBuffer();

      // Use expo-image-manipulator to compress and resize
      // Note: This is a simplified version - actual implementation would need
      // to convert ArrayBuffer to format usable by expo-image-manipulator

      // For now, return the original bytes as placeholder
      // In production, this would use ImageManipulator to:
      // 1. Resize if dimensions > 1920px
      // 2. Compress to appropriate quality
      // 3. Convert to desired format (WebP/JPEG)

      return new Uint8Array(arrayBuffer);
    } catch (error) {
      logger.error("Error compressing image:", { error });
      throw error;
    }
  }

  // ─────────────────────────────────────────
  // CORE UPLOAD (private)
  // ─────────────────────────────────────

  /**
   * Internal upload method that handles compression and storage upload
   * @param file - File to upload
   * @param bucket - Supabase storage bucket
   * @param storagePath - Path within bucket
   * @param upsert - Whether to overwrite existing file
   * @returns Promise resolving to storage path
   */
  private async _upload({
    file,
    bucket,
    storagePath,
    upsert = false,
  }: {
    file: File;
    bucket: string;
    storagePath: string;
    upsert?: boolean;
  }): Promise<string> {
    try {
      // Compress image
      const bytes = await this._compressImage(file);

      // Check file size
      if (bytes.length > ImageUploadService.MAX_BYTES) {
        throw new Error("File too large. Maximum size is 5MB.");
      }

      // Upload to Supabase Storage
      const { error } = await supabaseService
        .storageBucket(bucket)
        .upload(storagePath, bytes, {
          contentType: this._contentType(file.name),
          upsert: upsert,
        });

      if (error) {
        throw mapError(error);
      }

      return storagePath;
    } catch (error) {
      logger.error("Error uploading image:", { error });
      throw error;
    }
  }

  private async _uploadUri({
    uri,
    bucket,
    storagePath,
    contentType,
  }: {
    uri: string;
    bucket: string;
    storagePath: string;
    contentType: string;
  }): Promise<string> {
    try {
      const response = await fetch(uri);
      if (!response.ok) {
        throw new Error("Unable to read the selected image.");
      }

      const bytes = new Uint8Array(await response.arrayBuffer());
      if (bytes.length > ImageUploadService.MAX_BYTES) {
        throw new Error("File too large. Maximum size is 5MB.");
      }

      const { error } = await supabaseService
        .storageBucket(bucket)
        .upload(storagePath, bytes, { contentType, upsert: false });
      if (error) throw mapError(error);
      return storagePath;
    } catch (error) {
      logger.error("Error uploading image from URI:", { error });
      throw error;
    }
  }

  private _uriImageType(fileName?: string | null, mimeType?: string | null) {
    const extension = fileName?.toLowerCase().split(".").pop();
    if (extension === "png" || mimeType === "image/png") {
      return { extension: ".png", contentType: "image/png" };
    }
    if (extension === "webp" || mimeType === "image/webp") {
      return { extension: ".webp", contentType: "image/webp" };
    }
    if (
      extension === "jpg" ||
      extension === "jpeg" ||
      mimeType === "image/jpeg" ||
      !extension && !mimeType
    ) {
      return { extension: ".jpg", contentType: "image/jpeg" };
    }
    return { extension: ".jpg", contentType: "image/jpeg" };
  }

  // ─────────────────────────────────────────
  // PUBLIC UPLOAD METHODS
  // ─────────────────────────────────────

  /**
   * Upload product image to storage
   * @param file - Image file to upload
   * @param businessId - Business ID
   * @param branchId - Branch ID
   * @param productId - Product ID
   * @returns Promise resolving to storage path
   */
  public async uploadProductImage(
    uri: string,
    businessId: string,
    branchId: string,
    productId: string,
    fileName?: string | null,
    mimeType?: string | null,
  ): Promise<string> {
    try {
      // Product images are always resized and compressed before upload.
      // Never upload the original picked file.
      const uploadUri = await imageProcessingService.optimizeImage(
        uri,
        fileName,
        mimeType,
      );
      const contentType = "image/jpeg";
      const extension = ".jpg";

      const response = await fetch(uploadUri);
      if (!response.ok) {
        throw new Error("Unable to read the compressed product image.");
      }
      const bytes = new Uint8Array(await response.arrayBuffer());
      if (!bytes.length) {
        throw new Error("The compressed product image is empty.");
      }
      if (bytes.length > ImageUploadService.MAX_PRODUCT_IMAGE_BYTES) {
        throw new Error("Compressed image is still above 1 MB. Choose a smaller image.");
      }

      const path = `${businessId}/${branchId}/${productId}/${crypto.randomUUID()}${extension}`;
      if (Platform.OS === "web" && uploadUri.startsWith("blob:")) {
        URL.revokeObjectURL(uploadUri);
      }
      const { error } = await supabaseService
        .storageBucket(AppConstants.productImagesBucket)
        .upload(path, bytes, { contentType, upsert: false });
      if (error) throw mapError(error);
      return path;
    } catch (error) {
      logger.error("Error uploading product image:", { error, productId });
      throw error;
    }
  }

  /**
   * Upload business logo to storage
   * @param file - Image file to upload
   * @param businessOrProfileId - Business or profile ID
   * @returns Promise resolving to storage path
   */
  public async uploadBusinessLogo(
    file: File,
    businessOrProfileId: string,
  ): Promise<string> {
    const ext = this._fileExtension(file.name);
    const path = `${businessOrProfileId}/${crypto.randomUUID()}${ext}`;

    return await this._upload({
      file,
      bucket: AppConstants.businessLogosBucket,
      storagePath: path,
    });
  }

  /**
   * Upload a store logo from a picked image URI, compressed and size checked.
   * @param uri - Local image URI from the image picker
   * @param businessId - Business ID
   * @returns Promise resolving to storage path
   */
  public async uploadStoreLogo(
    uri: string,
    businessId: string,
    fileName?: string | null,
    mimeType?: string | null,
  ): Promise<string> {
    try {
      let uploadUri = uri;
      let contentType = "image/jpeg";
      let extension = ".jpg";

      try {
        uploadUri = await imageProcessingService.optimizeImage(uri, fileName, mimeType);
      } catch (optimizeError) {
        // The picker can return a URI that the optimizer cannot read (for
        // example a web blob URI). Upload the picked bytes directly instead of
        // failing.
        const imageType = this._uriImageType(
          fileName,
          mimeType ?? "image/jpeg",
        );
        contentType = imageType.contentType;
        extension = imageType.extension;
      }

      const response = await fetch(uploadUri);
      if (!response.ok) {
        throw new Error("Unable to read the optimized store logo.");
      }
      if (Platform.OS === "web") {
        const responseType = response.headers.get("content-type")?.split(";")[0]?.trim();
        if (responseType?.startsWith("image/")) {
          contentType = responseType;
          if (responseType === "image/png") extension = ".png";
          else if (responseType === "image/webp") extension = ".webp";
          else extension = ".jpg";
        }
      }

      const bytes = new Uint8Array(await response.arrayBuffer());
      if (bytes.length > ImageUploadService.MAX_BYTES) {
        throw new Error("Optimized logo exceeds the 5 MB upload limit.");
      }

      const path = `${businessId}/store-logo-${crypto.randomUUID()}${extension}`;
      const { error } = await supabaseService
        .storageBucket(AppConstants.businessLogosBucket)
        .upload(path, bytes, { contentType, upsert: false });
      if (error) throw mapError(error);
      return path;
    } catch (error) {
      logger.error("Error uploading store logo:", { error, businessId });
      throw error;
    }
  }

  /**
   * Upload payment receipt to storage
   * @param file - Image file to upload
   * @param businessId - Business ID
   * @returns Promise resolving to storage path
   */
  public async uploadPaymentReceipt(
    file: File,
    businessId: string,
  ): Promise<string> {
    const ext = this._fileExtension(file.name);
    const path = `${businessId}/${crypto.randomUUID()}${ext}`;

    return await this._upload({
      file,
      bucket: AppConstants.paymentReceiptsBucket,
      storagePath: path,
    });
  }

  public async uploadCustomerPaymentReceipt(
    uri: string,
    customerId: string,
    fileName?: string | null,
    mimeType?: string | null,
  ): Promise<string> {
    const imageType = this._uriImageType(fileName, mimeType);
    const path = `${customerId}/${crypto.randomUUID()}${imageType.extension}`;
    return this._uploadUri({
      uri,
      bucket: AppConstants.paymentReceiptsBucket,
      storagePath: path,
      contentType: imageType.contentType,
    });
  }

  public async uploadBusinessPaymentQr(
    uri: string,
    businessId: string,
    fileName?: string | null,
    mimeType?: string | null,
  ): Promise<string> {
    const imageType = this._uriImageType(fileName, mimeType);
    const path = `${businessId}/payment-qr/${crypto.randomUUID()}${imageType.extension}`;
    return this._uploadUri({
      uri,
      bucket: AppConstants.businessLogosBucket,
      storagePath: path,
      contentType: imageType.contentType,
    });
  }

  /**
   * Upload order receipt to storage
   * @param file - Image file to upload
   * @param orderId - Order ID
   * @returns Promise resolving to storage path
   */
  public async uploadOrderReceipt(
    file: File,
    orderId: string,
  ): Promise<string> {
    const ext = this._fileExtension(file.name);
    const path = `orders/${orderId}/${crypto.randomUUID()}${ext}`;

    return await this._upload({
      file,
      bucket: AppConstants.paymentReceiptsBucket,
      storagePath: path,
    });
  }

  /**
   * Upload avatar image to storage
   * @param file - Image file to upload
   * @param profileId - Profile ID
   * @returns Promise resolving to storage path
   */
  public async uploadAvatarImage(
    file: File,
    profileId: string,
  ): Promise<string> {
    const ext = this._fileExtension(file.name);
    const path = `${profileId}/${crypto.randomUUID()}${ext}`;

    return await this._upload({
      file,
      bucket: AppConstants.avatarsBucket,
      storagePath: path,
      upsert: true, // Replace existing avatar
    });
  }

  // ─────────────────────────────────────────
  // DELETE METHODS
  // ─────────────────────────────────────

  /**
   * Delete image from storage
   * @param bucket - Storage bucket
   * @param path - Path within bucket
   */
  public async deleteImage({
    bucket,
    path,
  }: {
    bucket: string;
    path: string;
  }): Promise<void> {
    try {
      const { error } = await supabaseService
        .storageBucket(bucket)
        .remove([path]);
      if (error) throw mapError(error);
    } catch (error) {
      logger.error("Error deleting image:", { error });
      throw error;
    }
  }

  /**
   * Delete product image from storage
   * @param path - Storage path of image to delete
   */
  public async deleteProductImage(path: string): Promise<void> {
    await this.deleteImage({
      bucket: AppConstants.productImagesBucket,
      path,
    });
  }

  /**
   * Delete avatar image from storage
   * @param path - Storage path of avatar to delete (can be null/empty)
   */
  public async deleteAvatarImage(path: string | null): Promise<void> {
    if (!path || path.trim() === "") return;

    await this.deleteImage({
      bucket: AppConstants.avatarsBucket,
      path,
    });
  }

  // ─────────────────────────────────────────
  // PUBLIC URL HELPERS
  // ─────────────────────────────────────

  /**
   * Get public URL for an image/storage file
   * @param bucket - Storage bucket
   * @param path - Path within bucket
   * @returns Public URL string
   */
  public publicUrl(bucket: string, path: string): string {
    if (path.startsWith("http://") || path.startsWith("https://")) {
      return path;
    }
    return supabaseService.publicImageUrl(bucket, path);
  }

  /**
   * Get public URL for product image
   * @param path - Storage path
   * @returns Public URL string
   */
  public productImageUrl(path: string): string {
    return this.publicUrl(AppConstants.productImagesBucket, path);
  }

  /**
   * Get public URL for avatar image
   * @param path - Storage path
   * @returns Public URL string
   */
  public avatarUrl(path: string): string {
    return this.publicUrl(AppConstants.avatarsBucket, path);
  }

  /**
   * Get public URL for business logo
   * @param path - Storage path
   * @returns Public URL string
   */
  public businessLogoUrl(path: string): string {
    return this.publicUrl(AppConstants.businessLogosBucket, path);
  }
}

// Export a singleton instance for convenience
export const imageUploadService = ImageUploadService.getInstance();
