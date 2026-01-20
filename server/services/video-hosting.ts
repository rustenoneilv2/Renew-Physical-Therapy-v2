import { v2 as cloudinary, UploadApiResponse } from "cloudinary";

export interface VideoProvider {
  name: string;
  upload(file: Buffer, filename: string, resourceType: "video" | "image"): Promise<UploadResult>;
  getSignedUploadParams(resourceType: "video" | "image"): Promise<SignedUploadParams>;
  delete(publicId: string, resourceType: "video" | "image"): Promise<void>;
  getPlaybackUrl(publicId: string): string;
  getThumbnailUrl(publicId: string): string;
}

export interface UploadResult {
  publicId: string;
  url: string;
  secureUrl: string;
  format: string;
  duration?: number;
  width?: number;
  height?: number;
}

export interface SignedUploadParams {
  timestamp: number;
  signature: string;
  apiKey: string;
  cloudName: string;
  folder: string;
}

class CloudinaryProvider implements VideoProvider {
  name = "cloudinary";
  private configured = false;

  constructor() {
    this.configure();
  }

  private configure() {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (cloudName && apiKey && apiSecret) {
      cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
        secure: true,
      });
      this.configured = true;
      console.log("Cloudinary configured successfully");
    } else {
      console.log("Cloudinary not configured - missing environment variables");
    }
  }

  isConfigured(): boolean {
    return this.configured;
  }

  async upload(file: Buffer, filename: string, resourceType: "video" | "image"): Promise<UploadResult> {
    if (!this.configured) {
      throw new Error("Cloudinary not configured");
    }

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: resourceType,
          folder: resourceType === "video" ? "renewpt/videos" : "renewpt/thumbnails",
          public_id: filename.replace(/\.[^/.]+$/, ""),
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else if (result) {
            resolve({
              publicId: result.public_id,
              url: result.url,
              secureUrl: result.secure_url,
              format: result.format,
              duration: result.duration,
              width: result.width,
              height: result.height,
            });
          }
        }
      );
      uploadStream.end(file);
    });
  }

  async getSignedUploadParams(resourceType: "video" | "image"): Promise<SignedUploadParams> {
    if (!this.configured) {
      throw new Error("Cloudinary not configured");
    }

    const timestamp = Math.round(Date.now() / 1000);
    const folder = resourceType === "video" ? "renewpt/videos" : "renewpt/thumbnails";
    
    const signature = cloudinary.utils.api_sign_request(
      {
        timestamp,
        folder,
      },
      process.env.CLOUDINARY_API_SECRET!
    );

    return {
      timestamp,
      signature,
      apiKey: process.env.CLOUDINARY_API_KEY!,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
      folder,
    };
  }

  async delete(publicId: string, resourceType: "video" | "image"): Promise<void> {
    if (!this.configured) {
      throw new Error("Cloudinary not configured");
    }

    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  }

  getPlaybackUrl(publicId: string): string {
    return cloudinary.url(publicId, {
      resource_type: "video",
      secure: true,
    });
  }

  getThumbnailUrl(publicId: string): string {
    return cloudinary.url(publicId, {
      resource_type: "image",
      secure: true,
      transformation: [
        { width: 400, height: 300, crop: "fill", gravity: "center" },
      ],
    });
  }
}

class VideoHostingService {
  private provider: CloudinaryProvider;

  constructor() {
    this.provider = new CloudinaryProvider();
  }

  getProvider(): CloudinaryProvider {
    return this.provider;
  }

  isConfigured(): boolean {
    return this.provider.isConfigured();
  }

  async uploadVideo(file: Buffer, filename: string): Promise<UploadResult> {
    return this.provider.upload(file, filename, "video");
  }

  async uploadThumbnail(file: Buffer, filename: string): Promise<UploadResult> {
    return this.provider.upload(file, filename, "image");
  }

  async getSignedVideoUploadParams(): Promise<SignedUploadParams> {
    return this.provider.getSignedUploadParams("video");
  }

  async getSignedThumbnailUploadParams(): Promise<SignedUploadParams> {
    return this.provider.getSignedUploadParams("image");
  }

  async deleteVideo(publicId: string): Promise<void> {
    return this.provider.delete(publicId, "video");
  }

  async deleteThumbnail(publicId: string): Promise<void> {
    return this.provider.delete(publicId, "image");
  }

  getPlaybackUrl(publicId: string): string {
    return this.provider.getPlaybackUrl(publicId);
  }

  getThumbnailUrl(publicId: string): string {
    return this.provider.getThumbnailUrl(publicId);
  }
}

export const videoHostingService = new VideoHostingService();
