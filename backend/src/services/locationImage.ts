import fs from "fs/promises";
import { uploadFileToCloudinary, deleteFromCloudinary } from "./cloudinary.js";

/**
 * Uploads the file multer saved on disk (req.file.path) to Cloudinary using your
 * existing service and returns the secure URL. uploadFileToCloudinary already deletes
 * the temp file after uploading. Only this URL is stored in the database.
 */
export const uploadLocationImage = async (
    file: Express.Multer.File,
    folder: "states" | "cities" | "tourist-spots",
): Promise<string> => {
    const result = await uploadFileToCloudinary(file.path, `locations/${folder}`);
    return result.secure_url;
};

/** Removes multer's temp file if the request ended before it was uploaded (safe to call twice). */
export const cleanupTemp = async (file?: Express.Multer.File): Promise<void> => {
    if (file?.path) await fs.unlink(file.path).catch(() => {});
};

// https://res.cloudinary.com/<cloud>/image/upload/v123/locations/states/abc.jpg -> locations/states/abc
const getPublicId = (url: string): string | null => {
    const match = url.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-zA-Z0-9]+)?$/);
    return match ? decodeURIComponent(match[1]!) : null;
};

/** Best-effort delete of an old / orphaned image. Never throws. */
export const removeCloudinaryImage = async (url?: string | null): Promise<void> => {
    if (!url || !url.includes("res.cloudinary.com")) return;
    const publicId = getPublicId(url);
    if (!publicId) return;
    await deleteFromCloudinary(publicId).catch((e) =>
        console.error("[cloudinary] failed to delete", publicId, e),
    );
};