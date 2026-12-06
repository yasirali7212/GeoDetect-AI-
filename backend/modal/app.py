"""Modal GPU deployment and FastAPI service for GeoDetect AI semantic segmentation."""

from __future__ import annotations

import logging
import os
import sys
from pathlib import Path
from typing import Any

import modal
from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

LOGGER = logging.getLogger("geodetect.api")
logging.basicConfig(level=logging.INFO)

BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BACKEND_DIR.parent.parent
LOCAL_CHECKPOINT_PATH = PROJECT_ROOT / "geodetect_loveda_unet_best.pth"
CONTAINER_APP_DIR = "/app"
CONTAINER_CHECKPOINT_PATH = "/app/weights/geodetect_loveda_unet_best.pth"

DEFAULT_ALLOWED_ORIGINS = [
    "https://geodetectaisystem.netlify.app",
    "https://geodetect-ai.netlify.app",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]


def get_allowed_origins() -> list[str]:
    """Return explicit CORS origins; wildcard '*' is rejected for production safety."""
    raw = os.environ.get("GEODETECT_ALLOWED_ORIGINS", "").strip()
    if not raw:
        return DEFAULT_ALLOWED_ORIGINS
    origins = [origin.strip().rstrip("/") for origin in raw.split(",") if origin.strip()]
    safe_origins = [origin for origin in origins if origin != "*"]
    return safe_origins or DEFAULT_ALLOWED_ORIGINS


def create_fastapi_app(
    predictor: Any | None = None,
    load_error: str | None = None,
) -> FastAPI:
    """Create the FastAPI application with /health and /predict routes."""
    api = FastAPI(
        title="GeoDetect AI Segmentation API",
        description=(
            "Semantic segmentation API powered by ResNet18UNet trained on LoveDA "
            "(7 land-use classes, 512x512 RGB input)."
        ),
        version="1.0.0",
    )

    api.add_middleware(
        CORSMiddleware,
        allow_origins=get_allowed_origins(),
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type", "Accept"],
    )

    @api.get("/health")
    async def health() -> JSONResponse:
        if predictor is None:
            return JSONResponse(
                status_code=503,
                content={
                    "status": "error",
                    "model_loaded": False,
                    "detail": load_error or "Model has not been initialized.",
                },
            )
        return JSONResponse(status_code=200, content=predictor.health_payload())

    @api.post("/predict")
    async def predict(
        file: UploadFile = File(..., description="Satellite or aerial RGB image file"),
        overlay_alpha: float = Query(
            0.48,
            ge=0.0,
            le=1.0,
            description="Blend opacity for the segmentation overlay (0.0 to 1.0).",
        ),
    ) -> dict[str, Any]:
        if predictor is None:
            raise HTTPException(
                status_code=503,
                detail=load_error or "Segmentation model is currently unavailable.",
            )

        from utils.image_ops import ImageValidationError, MAX_UPLOAD_BYTES

        chunks: list[bytes] = []
        total_bytes = 0
        chunk_size = 1024 * 1024
        while True:
            chunk = await file.read(chunk_size)
            if not chunk:
                break
            total_bytes += len(chunk)
            if total_bytes > MAX_UPLOAD_BYTES:
                mb_limit = MAX_UPLOAD_BYTES // (1024 * 1024)
                raise HTTPException(
                    status_code=413,
                    detail=f"Image exceeds maximum allowed upload size of {mb_limit} MB.",
                )
            chunks.append(chunk)

        image_bytes = b"".join(chunks)

        try:
            return predictor.predict_bytes(
                image_bytes=image_bytes,
                overlay_alpha=overlay_alpha,
            )
        except ImageValidationError as exc:
            raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc
        except Exception as exc:  # pragma: no cover - defensive runtime guard
            LOGGER.exception("Unexpected inference failure")
            raise HTTPException(
                status_code=500,
                detail="Inference failed while processing the uploaded image.",
            ) from exc

    return api


image = (
    modal.Image.debian_slim(python_version="3.11")
    .pip_install(
        "torch>=2.2.0,<2.7.0",
        "torchvision>=0.17.0,<0.22.0",
        "fastapi>=0.115.0,<1.0.0",
        "python-multipart>=0.0.9,<1.0.0",
        "pillow>=10.3.0,<13.0.0",
        "numpy>=1.26.0,<3.0.0",
        "pydantic>=2.6.0,<3.0.0",
    )
    .env({"PYTHONPATH": CONTAINER_APP_DIR})
    .add_local_dir(BACKEND_DIR / "model", remote_path=f"{CONTAINER_APP_DIR}/model")
    .add_local_dir(BACKEND_DIR / "utils", remote_path=f"{CONTAINER_APP_DIR}/utils")
    .add_local_file(LOCAL_CHECKPOINT_PATH, remote_path=CONTAINER_CHECKPOINT_PATH)
)

app = modal.App("geodetect-ai")


@app.cls(
    image=image,
    gpu="T4",
    memory=4096,
    min_containers=0,
    max_containers=2,
    scaledown_window=60,
    timeout=180,
    startup_timeout=180,
)
class GeoDetectService:
    """Scale-to-zero GPU container serving GeoDetect AI inference."""

    predictor: Any = None
    load_error: str | None = None

    @modal.enter()
    def load_model(self) -> None:
        """Load the trained checkpoint once per container lifecycle."""
        if CONTAINER_APP_DIR not in sys.path:
            sys.path.insert(0, CONTAINER_APP_DIR)

        try:
            from model.inference import GeoDetectPredictor

            self.predictor = GeoDetectPredictor(checkpoint_path=CONTAINER_CHECKPOINT_PATH)
            self.load_error = None
            LOGGER.info("Loaded ResNet18UNet checkpoint on device=%s", self.predictor.device)
        except Exception as exc:
            LOGGER.exception("Failed to load ResNet18UNet checkpoint")
            self.predictor = None
            self.load_error = f"Model initialization failed: {exc}"

    @modal.asgi_app(label="geodetect-ai-api")
    def web_app(self) -> FastAPI:
        """Expose /health and /predict via FastAPI ASGI."""
        if CONTAINER_APP_DIR not in sys.path:
            sys.path.insert(0, CONTAINER_APP_DIR)
        return create_fastapi_app(predictor=self.predictor, load_error=self.load_error)


def create_local_app() -> FastAPI:
    """Build a local FastAPI app for development/testing without Modal."""
    if str(BACKEND_DIR) not in sys.path:
        sys.path.insert(0, str(BACKEND_DIR))

    from model.inference import GeoDetectPredictor

    try:
        predictor = GeoDetectPredictor(checkpoint_path=LOCAL_CHECKPOINT_PATH)
        return create_fastapi_app(predictor=predictor)
    except Exception as exc:
        LOGGER.exception("Local model load failed")
        return create_fastapi_app(predictor=None, load_error=str(exc))
