"""Image validation, preprocessing, colorization, and PNG encoding helpers."""

from __future__ import annotations

import base64
import io
from typing import Sequence

import numpy as np
import torch
from PIL import Image, ImageOps, UnidentifiedImageError

MAX_UPLOAD_BYTES = 15 * 1024 * 1024  # 15 MB
MAX_IMAGE_DIMENSION = 8192
ALLOWED_FORMATS = {"PNG", "JPEG", "JPG", "WEBP", "TIFF", "BMP"}


class ImageValidationError(ValueError):
    """Raised when an uploaded file is missing, invalid, or exceeds limits."""

    def __init__(self, message: str, status_code: int = 400) -> None:
        super().__init__(message)
        self.status_code = status_code


def decode_and_validate_image(file_bytes: bytes) -> Image.Image:
    """Validate uploaded bytes and return an EXIF-oriented RGB PIL Image."""
    if not file_bytes:
        raise ImageValidationError("Uploaded file is empty.", status_code=400)

    if len(file_bytes) > MAX_UPLOAD_BYTES:
        mb_limit = MAX_UPLOAD_BYTES // (1024 * 1024)
        raise ImageValidationError(
            f"Image exceeds maximum allowed upload size of {mb_limit} MB.",
            status_code=413,
        )

    try:
        with Image.open(io.BytesIO(file_bytes)) as img:
            img_format = (img.format or "").upper()
            if img_format and img_format not in ALLOWED_FORMATS:
                raise ImageValidationError(
                    f"Unsupported image format '{img_format}'. Allowed formats: PNG, JPEG, WEBP, TIFF, BMP.",
                    status_code=415,
                )
            img.load()
            oriented = ImageOps.exif_transpose(img)
            rgb_image = oriented.convert("RGB")
    except ImageValidationError:
        raise
    except (UnidentifiedImageError, OSError, SyntaxError) as exc:
        raise ImageValidationError(
            "Unable to decode image file. Upload a valid PNG, JPEG, WEBP, TIFF, or BMP image.",
            status_code=400,
        ) from exc

    width, height = rgb_image.size
    if width < 16 or height < 16:
        raise ImageValidationError(
            "Image dimensions must be at least 16 x 16 pixels.",
            status_code=400,
        )
    if width > MAX_IMAGE_DIMENSION or height > MAX_IMAGE_DIMENSION:
        raise ImageValidationError(
            f"Image dimensions ({width} x {height}) exceed maximum {MAX_IMAGE_DIMENSION} x {MAX_IMAGE_DIMENSION} limit.",
            status_code=413,
        )

    return rgb_image


def preprocess_image(
    rgb_image: Image.Image,
    image_size: int,
    mean: Sequence[float],
    std: Sequence[float],
) -> torch.Tensor:
    """Resize to model input resolution and apply ImageNet RGB normalization."""
    resized = rgb_image.resize((image_size, image_size), Image.Resampling.BILINEAR)
    arr = np.asarray(resized, dtype=np.float32) / 255.0
    mean_arr = np.asarray(mean, dtype=np.float32).reshape(1, 1, 3)
    std_arr = np.asarray(std, dtype=np.float32).reshape(1, 1, 3)
    normalized = (arr - mean_arr) / std_arr
    chw = np.transpose(normalized, (2, 0, 1))
    return torch.from_numpy(np.ascontiguousarray(chw)).unsqueeze(0)


def colorize_class_mask(
    class_mask: np.ndarray,
    class_rgb: Sequence[tuple[int, int, int]],
) -> Image.Image:
    """Convert a (H, W) integer class mask into an RGB segmentation map."""
    palette = np.asarray(class_rgb, dtype=np.uint8)
    clipped = np.clip(class_mask, 0, len(palette) - 1)
    colored = palette[clipped]
    return Image.fromarray(colored, mode="RGB")


def create_overlay_image(
    original_rgb: Image.Image,
    colored_mask: Image.Image,
    alpha: float = 0.48,
) -> Image.Image:
    """Blend the original RGB image with the colored segmentation map."""
    clamped_alpha = float(max(0.0, min(1.0, alpha)))
    return Image.blend(original_rgb, colored_mask, alpha=clamped_alpha)


def encode_png_data_uri(image: Image.Image) -> str:
    """Encode a PIL Image as a base64 PNG data URI."""
    buffer = io.BytesIO()
    image.save(buffer, format="PNG", optimize=True)
    encoded = base64.b64encode(buffer.getvalue()).decode("ascii")
    return f"data:image/png;base64,{encoded}"
