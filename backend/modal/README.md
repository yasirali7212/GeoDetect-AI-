# GeoDetect AI — Modal Backend

Serverless GPU inference service for LoveDA satellite land-use semantic segmentation using `ResNet18UNet`.

## Files

- `app.py` — Modal app (`geodetect-ai`), T4 GPU scale-to-zero container configuration, FastAPI `/health` and `/predict` endpoints, and CORS configuration.
- `model/architecture.py` — Exact `ResNet18UNet` architecture matching `geodetect_loveda_unet_best.pth`.
- `model/inference.py` — Checkpoint loading, 512 × 512 preprocessing, logit upsampling, class mapping, visualization, and pixel percentage calculation.
- `utils/image_ops.py` — Upload size/format validation, RGB conversion, palette coloring, overlay blending, and PNG base64 encoding.
- `requirements.txt` — Python dependencies.

## Local Test (CPU / Local FastAPI)

From `backend/modal`:

```bash
uvicorn app:create_local_app --factory --host 127.0.0.1 --port 8000
```

## Modal Authentication & Deployment

1. Check Modal CLI and activate your profile:

```bash
python -m modal --version
python -m modal profile activate yasiralikhanjee
```

2. Authenticate with your rotated Modal token (never paste tokens into files):

```bash
python -m modal token new --profile yasiralikhanjee
```

3. Deploy to Modal:

```bash
python -m modal deploy backend/modal/app.py
```

## CORS Configuration

By default, CORS allows:

- `https://geodetectaisystem.netlify.app`
- `https://geodetect-ai.netlify.app`
- `http://localhost:5173`
- `http://127.0.0.1:5173`

To customize allowed origins for another domain without editing code, set `GEODETECT_ALLOWED_ORIGINS` (comma-separated) in a Modal Secret attached to `GeoDetectService`. Wildcard `*` is intentionally disallowed.
