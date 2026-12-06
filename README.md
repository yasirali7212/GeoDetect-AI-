# GeoDetect AI

End-to-end satellite and aerial land-use semantic segmentation platform powered by a trained `ResNet18UNet` model on Modal GPU and a React + TypeScript + Tailwind frontend prepared for Netlify.

## Project Structure

```text
GeoDetect_AI/
├── frontend/                  # React + TypeScript + Vite + Tailwind CSS + Recharts + Lucide
│   ├── public/examples/       # Real checkpoint outputs on LoveDA validation samples
│   ├── src/
│   │   ├── components/        # common, layout, upload, segmentation, charts, ui
│   │   ├── hooks/             # API health polling & localStorage analysis history
│   │   ├── pages/             # Landing, Dashboard, Analyze, Results, Model Info
│   │   ├── services/          # Centralized Modal API client (VITE_API_BASE_URL)
│   │   ├── styles/            # Tailwind and Graphite Dark design tokens
│   │   ├── types/             # TypeScript API and UI models
│   │   └── utils/             # Validation, formatting, LoveDA constants
│   └── .env.example
├── backend/
│   └── modal/
│       ├── app.py             # Modal GPU service (scale-to-zero) + FastAPI /health & /predict
│       ├── model/             # Exact ResNet18UNet architecture & inference pipeline
│       ├── utils/             # Image validation, preprocessing, palette rendering
│       ├── requirements.txt
│       └── test_local.py      # Local checkpoint + FastAPI verification suite
├── model/
│   ├── class_config.json      # 7-class palette, ImageNet stats, validation metrics
│   └── README.md
├── docs/
│   ├── architecture.md
│   ├── api-documentation.md
│   ├── model-information.md
│   └── deployment-guide.md
├── samples/                   # Two LoveDA validation PNGs for testing
├── geodetect_loveda_unet_best.pth
├── class_names.json
├── metrics.json
├── training_history.csv
└── netlify.toml
```

## Model Summary

- **Architecture:** `ResNet18UNet`
- **Dataset:** LoveDA (`512 × 512` RGB, 7 classes, `ignore_index: 7`)
- **Validation Metrics (LoveDA Val split, best epoch 9):**
  - Best validation mIoU: `60.21%`
  - Validation pixel accuracy: `76.28%`

## Quick Start (Local Development)

### 1. Test and run the backend locally

```bash
python backend/modal/test_local.py
cd backend/modal
uvicorn app:create_local_app --factory --host 127.0.0.1 --port 8000
```

### 2. Run the frontend locally

```bash
cd frontend
cp .env.example .env
# Set VITE_API_BASE_URL in frontend/.env (http://127.0.0.1:8000 for local or your Modal URL)
npm install
npm run dev
```

## Cloud Deployment

See [docs/deployment-guide.md](docs/deployment-guide.md) for Modal GPU deployment and Netlify setup.
