# GeoDetect AI — Model Information

## Architecture

- **Name:** `ResNet18UNet`
- **Encoder:** `torchvision.models.resnet18` (`stem`, `layer1`, `layer2`, `layer3`, `layer4`)
- **Bottleneck:** `ConvBlock(512, 256)` (two 3×3 Conv-BN-ReLU layers)
- **Decoder:** Four `DecoderBlock` stages with bilinear upsampling and skip connections (`256+256→128`, `128+128→96`, `96+64→64`, `64+64→48`)
- **Output Head:** `Conv2d(48, 7, kernel_size=1)` followed by bilinear upsampling back to the original image dimensions

## Training & Validation Metrics

- **Dataset:** LoveDA (`https://www.kaggle.com/datasets/mohammedjaveed/loveda-dataset`)
- **Checkpoint:** `geodetect_loveda_unet_best.pth`
- **Best Epoch:** `9` (out of `20` epochs logged in `training_history.csv`)
- **Best Validation mIoU:** `60.21%` (`0.6020885201199483`)
- **Validation Pixel Accuracy:** `76.28%` (`0.7628405578599061`)

> **Important:** These figures are offline validation results on the LoveDA validation set and do not guarantee equivalent accuracy on unseen imagery.

## Preprocessing

1. Convert uploaded image to RGB (`PIL.Image.convert("RGB")`).
2. Resize to `512 × 512` using bilinear interpolation.
3. Scale pixel values to `[0.0, 1.0]`.
4. Normalize per channel with ImageNet mean `[0.485, 0.456, 0.406]` and standard deviation `[0.229, 0.224, 0.225]`.

## Limitations & Intended Use

- Designed for nadir RGB aerial and satellite scenes similar to LoveDA urban/rural imagery (`0.3 m` spatial resolution).
- Non-nadir drone views, SAR/IR bands, heavy cloud/haze, or night scenes are out of distribution.
- During checkpoint training with `ignore_index=7`, raw LoveDA class `7` (Agriculture) was excluded from the loss, so agricultural fields are typically assigned to Background or Forest by this checkpoint.
