# GeoDetect AI — Deployment Guide

## 1. Modal Backend Deployment (GPU Inference)

### Prerequisites

- Python 3.11+ with `modal` installed (`modal==1.7.0` verified).
- A rotated Modal token authenticated locally (never commit tokens to Git or source files).

### Step-by-Step Commands

1. Activate your Modal profile:

```bash
python -m modal profile activate yasiralikhanjee
```

2. Authenticate in your browser (or via `modal token set`):

```bash
python -m modal token new --profile yasiralikhanjee
```

3. Verify existing Modal deployments so you do not create duplicate apps:

```bash
python -m modal app list
```

4. Deploy the service:

```bash
python -m modal deploy backend/modal/app.py
```

5. Test the deployed endpoints:

```bash
curl -sS https://yasiralikhanjee--geodetect-ai-api.us-east.modal.run/health
curl -sS -X POST "https://yasiralikhanjee--geodetect-ai-api.us-east.modal.run/predict" -F "file=@samples/loveda_urban_sample.png"
```

### Configuring Allowed CORS Origins

`backend/modal/app.py` restricts CORS origins to `https://geodetectaisystem.netlify.app`, `https://geodetect-ai.netlify.app`, `http://localhost:5173`, and `http://127.0.0.1:5173` by default. To change allowed domains without editing code, create a Modal Secret named `geodetect-cors` containing `GEODETECT_ALLOWED_ORIGINS=https://your-site.netlify.app` and pass `secrets=[modal.Secret.from_name("geodetect-cors")]` to `@app.cls(...)`.

## 2. Netlify Frontend Deployment

### Build Settings (configured in `netlify.toml`)

- **Base directory:** `frontend`
- **Build command:** `npm run build`
- **Publish directory:** `dist` (resolved relative to base `frontend`, i.e., `frontend/dist`)

### Environment Variable

In **Netlify Site Settings → Environment variables**, set:

- `VITE_API_BASE_URL` = `https://yasiralikhanjee--geodetect-ai-api.us-east.modal.run` (no trailing slash). This is also pre-configured in `netlify.toml`.

Never place Modal tokens or secrets in `VITE_*` variables.
