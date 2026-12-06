# GeoDetect AI — Trained Model Artifact

## Checkpoint

- **File:** `../geodetect_loveda_unet_best.pth`
- **Architecture:** `ResNet18UNet`
- **Dataset:** LoveDA (`https://www.kaggle.com/datasets/mohammedjaveed/loveda-dataset`)
- **Input:** `512 × 512` RGB image
- **Normalization:** ImageNet mean `[0.485, 0.456, 0.406]`, std `[0.229, 0.224, 0.225]`
- **Classes:** 7 (`Background`, `Building`, `Road`, `Water`, `Barren`, `Forest`, `Agriculture`)
- **Ignore Index:** `7`

## Validation Results

- **Best Validation mIoU:** `60.21%`
- **Validation Pixel Accuracy:** `76.28%`
- **Best Epoch:** `9`

These metrics reflect performance on the LoveDA validation set and do not guarantee accuracy on every uploaded satellite or aerial image.

## Class Palette

| ID | Class | Color |
|---|---|---|
| 0 | Background | `#333333` |
| 1 | Building | `#E53935` |
| 2 | Road | `#FF9800` |
| 3 | Water | `#2196F3` |
| 4 | Barren | `#C2A36B` |
| 5 | Forest | `#228B22` |
| 6 | Agriculture | `#A8D86E` |

## Channel Alignment Note

When `geodetect_loveda_unet_best.pth` was trained on LoveDA raw PNG masks (`0=no-data`, `1=Background`, `2=Building`, `3=Road`, `4=Water`, `5=Barren`, `6=Forest`, `7=Agriculture`) with `ignore_index=7`, output channels `0..6` learned raw mask IDs `0..6`. At inference time, `backend/modal/model/inference.py` maps raw output channels back to the canonical class IDs (`0,1->0 Background`, `2->1 Building`, `3->2 Road`, `4->3 Water`, `5->4 Barren`, `6->5 Forest`) so colors and labels align accurately with real terrain features.
