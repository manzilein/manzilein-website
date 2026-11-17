import { v2 as cloudinary } from "cloudinary";
import type { UploadApiResponse } from 'cloudinary';
import fs from 'fs/promises';

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Missing Cloudinary environment variables");
}

cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
});

export async function uploadFileToCloudinary(
    filePath: string,
    folder: string,
    publicId?: string,
): Promise<UploadApiResponse> {
    try {
        const result = await cloudinary.uploader.upload(filePath, {
            folder,
            resource_type: 'image',
            ...(publicId ? { public_id: publicId } : {}),
        });
        return result;
    } finally {
        // Clean up the temp file — never leave orphans on disk
        await fs.unlink(filePath).catch(() => {
            /* file may already be gone; ignore */
        });
    }
}

// src/services/cloudinary.ts — append this
export async function deleteFromCloudinary(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId);
}