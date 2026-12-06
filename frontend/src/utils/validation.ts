import { ACCEPTED_MIME_TYPES, MAX_FILE_SIZE_BYTES } from "./constants";

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

const ALLOWED_EXTENSIONS = /\.(png|jpe?g|webp|tiff?|bmp)$/i;

export function validateImageFile(file: File): FileValidationResult {
  if (!file) {
    return { valid: false, error: "Select an image file to analyze." };
  }

  const hasValidMime = file.type ? ACCEPTED_MIME_TYPES.includes(file.type) : false;
  const hasValidExt = ALLOWED_EXTENSIONS.test(file.name);
  if (!hasValidMime && !hasValidExt) {
    return {
      valid: false,
      error: "Unsupported file format. Upload a PNG, JPEG, WEBP, TIFF, or BMP satellite image.",
    };
  }

  if (file.size === 0) {
    return { valid: false, error: "The selected file is empty." };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: "Image exceeds the 15 MB upload limit. Resize or compress the file and try again.",
    };
  }

  return { valid: true };
}
