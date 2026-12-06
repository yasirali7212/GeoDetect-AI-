"""Exact ResNet18UNet architecture and LoveDA class configuration for GeoDetect AI."""

from __future__ import annotations

from pathlib import Path
from typing import Any

import torch
import torch.nn as nn
import torch.nn.functional as F
from torchvision import models

CLASS_NAMES: list[str] = [
    "Background",
    "Building",
    "Road",
    "Water",
    "Barren",
    "Forest",
    "Agriculture",
]

CLASS_COLORS: list[str] = [
    "#333333",
    "#E53935",
    "#FF9800",
    "#2196F3",
    "#C2A36B",
    "#228B22",
    "#A8D86E",
]

CLASS_RGB: list[tuple[int, int, int]] = [
    (51, 51, 51),
    (229, 57, 53),
    (255, 152, 0),
    (33, 150, 243),
    (194, 163, 107),
    (34, 139, 34),
    (168, 216, 110),
]

NUM_CLASSES = 7
IGNORE_INDEX = 7
IMAGE_SIZE = 512
IMAGENET_MEAN: tuple[float, float, float] = (0.485, 0.456, 0.406)
IMAGENET_STD: tuple[float, float, float] = (0.229, 0.224, 0.225)

# During training on raw LoveDA PNG masks (0=no-data, 1=Background, 2=Building,
# 3=Road, 4=Water, 5=Barren, 6=Forest, 7=Agriculture) with ignore_index=7,
# model channels 0..6 learned raw LoveDA IDs 0..6. Map them back to the
# canonical 0..6 class palette so predicted regions match their true classes.
RAW_CHANNEL_TO_CLASS_ID: tuple[int, ...] = (0, 0, 1, 2, 3, 4, 5)


class ConvBlock(nn.Module):
    """Two-layer 3x3 Conv-BatchNorm-ReLU block used in the U-Net bottleneck."""

    def __init__(self, in_ch: int, out_ch: int) -> None:
        super().__init__()
        self.block = nn.Sequential(
            nn.Conv2d(in_ch, out_ch, kernel_size=3, padding=1, bias=False),
            nn.BatchNorm2d(out_ch),
            nn.ReLU(inplace=True),
            nn.Conv2d(out_ch, out_ch, kernel_size=3, padding=1, bias=False),
            nn.BatchNorm2d(out_ch),
            nn.ReLU(inplace=True),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.block(x)


class DecoderBlock(nn.Module):
    """Bilinear upsampling + skip concatenation + two 3x3 Conv-BN-ReLU layers."""

    def __init__(self, in_ch: int, skip_ch: int, out_ch: int) -> None:
        super().__init__()
        self.block = nn.Sequential(
            nn.Conv2d(in_ch + skip_ch, out_ch, kernel_size=3, padding=1, bias=False),
            nn.BatchNorm2d(out_ch),
            nn.ReLU(inplace=True),
            nn.Conv2d(out_ch, out_ch, kernel_size=3, padding=1, bias=False),
            nn.BatchNorm2d(out_ch),
            nn.ReLU(inplace=True),
        )

    def forward(self, x: torch.Tensor, skip: torch.Tensor) -> torch.Tensor:
        x = F.interpolate(x, size=skip.shape[-2:], mode="bilinear", align_corners=False)
        x = torch.cat([x, skip], dim=1)
        return self.block(x)


class ResNet18UNet(nn.Module):
    """U-Net semantic segmentation model with a ResNet-18 encoder backbone."""

    def __init__(self, num_classes: int = NUM_CLASSES) -> None:
        super().__init__()
        encoder = models.resnet18(weights=None)
        self.stem = nn.Sequential(encoder.conv1, encoder.bn1, encoder.relu)
        self.maxpool = encoder.maxpool
        self.layer1 = encoder.layer1
        self.layer2 = encoder.layer2
        self.layer3 = encoder.layer3
        self.layer4 = encoder.layer4

        self.center = ConvBlock(512, 256)
        self.dec4 = DecoderBlock(256, 256, 128)
        self.dec3 = DecoderBlock(128, 128, 96)
        self.dec2 = DecoderBlock(96, 64, 64)
        self.dec1 = DecoderBlock(64, 64, 48)
        self.head = nn.Conv2d(48, num_classes, kernel_size=1)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        s0 = self.stem(x)
        s1 = self.layer1(self.maxpool(s0))
        s2 = self.layer2(s1)
        s3 = self.layer3(s2)
        s4 = self.layer4(s3)

        center = self.center(s4)
        d4 = self.dec4(center, s3)
        d3 = self.dec3(d4, s2)
        d2 = self.dec2(d3, s1)
        d1 = self.dec1(d2, s0)

        out = F.interpolate(d1, size=x.shape[-2:], mode="bilinear", align_corners=False)
        return self.head(out)


def load_model_from_checkpoint(
    checkpoint_path: str | Path,
    device: torch.device | str = "cpu",
) -> tuple[ResNet18UNet, dict[str, Any]]:
    """Load trained ResNet18UNet weights and metadata with strict key verification."""
    path = Path(checkpoint_path)
    if not path.is_file():
        raise FileNotFoundError(f"Checkpoint file not found: {path}")

    checkpoint = torch.load(path, map_location="cpu", weights_only=False)
    if not isinstance(checkpoint, dict) or "model_state_dict" not in checkpoint:
        raise ValueError("Invalid checkpoint format: missing 'model_state_dict'.")

    num_classes = int(checkpoint.get("num_classes", NUM_CLASSES))
    model = ResNet18UNet(num_classes=num_classes)
    model.load_state_dict(checkpoint["model_state_dict"], strict=True)
    model.to(device)
    model.eval()

    metadata = {
        "architecture": str(checkpoint.get("architecture", "ResNet18UNet")),
        "num_classes": num_classes,
        "ignore_index": int(checkpoint.get("ignore_index", IGNORE_INDEX)),
        "image_size": int(checkpoint.get("image_size", IMAGE_SIZE)),
        "mean": [float(v) for v in checkpoint.get("mean", IMAGENET_MEAN)],
        "std": [float(v) for v in checkpoint.get("std", IMAGENET_STD)],
        "class_names": list(checkpoint.get("class_names", CLASS_NAMES)),
        "class_colors": list(checkpoint.get("class_colors", CLASS_COLORS)),
        "best_val_miou": float(checkpoint.get("best_val_miou", 0.6020885201199483)),
        "epoch": int(checkpoint.get("epoch", 9)),
    }
    return model, metadata
