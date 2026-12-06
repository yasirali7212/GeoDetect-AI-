# GeoDetect AI — System Architecture

## Overview

GeoDetect AI separates the user interface (Netlify static React SPA) from GPU inference (Modal serverless T4 container):

1. **Frontend (`frontend/`)**: React 18, TypeScript, Vite, Tailwind CSS, Recharts, Lucide icons.
   - Validates image formats (`PNG`, `JPEG`, `WEBP`, `TIFF`, `BMP`) and max file size (`15 MB`) locally.
   - Sends multipart/form-data requests to `VITE_API_BASE_URL/predict`.
   - Renders side-by-side / split-slider / overlay views, class distribution chart, pixel table, and PNG downloads.
   - Persists completed analysis runs locally in browser `localStorage`.

2. **Modal GPU Backend (`backend/modal/`)**:
   - `app.py` defines the `geodetect-ai` Modal App with `GeoDetectService` (`gpu="T4"`, `memory=4096`, `min_containers=0`, `scaledown_window=60`).
   - `@modal.enter()` loads `geodetect_loveda_unet_best.pth` once per container startup.
   - `@modal.asgi_app(label="geodetect-ai-api")` exposes FastAPI `GET /health` and `POST /predict` with explicit CORS allowlist (`GEODETECT_ALLOWED_ORIGINS`).

3. **Segmentation Model (`backend/modal/model/architecture.py`)**:
   - `ResNet18UNet`: ResNet-18 encoder (`stem`, `layer1`–`layer4`), `ConvBlock(512, 256)` bottleneck, 4 bilinear-upsample skip `DecoderBlock` stages (`128`, `96`, `64`, `48`), and `1×1` classification head (`7` classes).
