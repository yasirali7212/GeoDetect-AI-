"""Inference pipeline for GeoDetect AI ResNet18UNet segmentation."""

from __future__ import annotations

import time
from pathlib import Path
from typing import Any

import numpy as np
import torch
import torch.nn.functional as F

from .architecture import (
    CLASS_COLORS,
    CLASS_NAMES,
    CLASS_RGB,
    IGNORE_INDEX,
    IMAGE_SIZE,
    RAW_CHANNEL_TO_CLASS_ID,
    load_model_from_checkpoint,
)
from utils.image_ops import (
    colorize_class_mask,
    create_overlay_image,
    decode_and_validate_image,
    encode_png_data_uri,
    preprocess_image,
)

# Validated validation-set pixel accuracy reported from training metrics.json.
VALIDATION_PIXEL_ACCURACY = 0.7628405578599061


class GeoDetectPredictor:
    """Loads the trained ResNet18UNet checkpoint once and runs image inference."""

    def __init__(
        self,
        checkpoint_path: str | Path,
        device: str | torch.device | None = None,
    ) -> None:
        if device is None:
            resolved_device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        else:
            resolved_device = torch.device(device)

        self.device = resolved_device
        self.model, self.metadata = load_model_from_checkpoint(
            checkpoint_path=checkpoint_path,
            device=self.device,
        )
        self._channel_lut = np.asarray(RAW_CHANNEL_TO_CLASS_ID, dtype=np.int64)

    def health_payload(self) -> dict[str, Any]:
        """Return structured model health and class schema metadata."""
        return {
            "status": "ok",
            "model_loaded": True,
            "device": str(self.device),
            "architecture": self.metadata["architecture"],
            "dataset": "LoveDA",
            "input_size": [self.metadata["image_size"], self.metadata["image_size"]],
            "num_classes": self.metadata["num_classes"],
            "ignore_index": self.metadata["ignore_index"],
            "class_names": CLASS_NAMES,
            "class_colors": CLASS_COLORS,
            "classes": [
                {"id": idx, "name": name, "color": color}
                for idx, (name, color) in enumerate(zip(CLASS_NAMES, CLASS_COLORS))
            ],
            "validation_metrics": {
                "best_val_miou": round(self.metadata["best_val_miou"], 4),
                "validation_pixel_accuracy": round(VALIDATION_PIXEL_ACCURACY, 4),
                "best_epoch": self.metadata["epoch"],
            },
        }

    def predict_bytes(
        self,
        image_bytes: bytes,
        overlay_alpha: float = 0.48,
    ) -> dict[str, Any]:
        """Run end-to-end validation, inference, visualization, and area calculation."""
        rgb_image = decode_and_validate_image(image_bytes)
        orig_width, orig_height = rgb_image.size

        input_tensor = preprocess_image(
            rgb_image=rgb_image,
            image_size=self.metadata.get("image_size", IMAGE_SIZE),
            mean=self.metadata["mean"],
            std=self.metadata["std"],
        ).to(self.device)

        if self.device.type == "cuda":
            torch.cuda.synchronize(self.device)
        start = time.perf_counter()

        with torch.inference_mode():
            logits = self.model(input_tensor)
            logits_restored = F.interpolate(
                logits,
                size=(orig_height, orig_width),
                mode="bilinear",
                align_corners=False,
            )
            raw_pred = logits_restored.argmax(dim=1).squeeze(0).cpu().numpy()

        if self.device.type == "cuda":
            torch.cuda.synchronize(self.device)
        inference_seconds = time.perf_counter() - start

        # Remap raw LoveDA channels and explicitly exclude ignore_index=7 if present.
        class_mask = self._channel_lut[np.clip(raw_pred, 0, len(self._channel_lut) - 1)]
        valid_mask = class_mask != IGNORE_INDEX
        valid_pixels = class_mask[valid_mask]
        total_valid_pixels = int(valid_pixels.size)

        if total_valid_pixels == 0:
            raise RuntimeError("No valid predicted pixels produced after filtering ignore_index.")

        counts_arr = np.bincount(valid_pixels, minlength=len(CLASS_NAMES))[: len(CLASS_NAMES)]
        class_pixel_counts: dict[str, int] = {}
        class_percentages: dict[str, float] = {}
        class_breakdown: list[dict[str, Any]] = []

        for idx, (name, color) in enumerate(zip(CLASS_NAMES, CLASS_COLORS)):
            count = int(counts_arr[idx])
            pct = round((count / total_valid_pixels) * 100.0, 2)
            class_pixel_counts[name] = count
            class_percentages[name] = pct
            class_breakdown.append(
                {
                    "id": idx,
                    "name": name,
                    "color": color,
                    "pixel_count": count,
                    "percentage": pct,
                }
            )

        colored_mask = colorize_class_mask(class_mask, CLASS_RGB)
        overlay_image = create_overlay_image(rgb_image, colored_mask, alpha=overlay_alpha)

        return {
            "success": True,
            "original_dimensions": {
                "width": orig_width,
                "height": orig_height,
                "total_pixels": orig_width * orig_height,
                "valid_pixels": total_valid_pixels,
            },
            "original_image": encode_png_data_uri(rgb_image),
            "segmentation_image": encode_png_data_uri(colored_mask),
            "overlay_image": encode_png_data_uri(overlay_image),
            "class_names": CLASS_NAMES,
            "class_colors": CLASS_COLORS,
            "class_pixel_counts": class_pixel_counts,
            "class_percentages": class_percentages,
            "class_breakdown": class_breakdown,
            "inference_time_ms": round(inference_seconds * 1000.0, 2),
            "inference_time_s": round(inference_seconds, 4),
            "model_info": {
                "architecture": self.metadata["architecture"],
                "dataset": "LoveDA",
                "input_size": self.metadata.get("image_size", IMAGE_SIZE),
                "ignore_index": IGNORE_INDEX,
                "device": str(self.device),
            },
        }
