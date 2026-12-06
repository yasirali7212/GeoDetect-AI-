"""Local verification tests for GeoDetect AI model loading, inference, and FastAPI endpoints."""

from __future__ import annotations

import base64
import io
import json
import sys
from pathlib import Path

import numpy as np
from fastapi.testclient import TestClient
from PIL import Image

MODAL_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = MODAL_DIR.parent.parent
sys.path.insert(0, str(MODAL_DIR))

from model.architecture import CLASS_COLORS, CLASS_NAMES, CLASS_RGB, IGNORE_INDEX  # noqa: E402
from model.inference import GeoDetectPredictor  # noqa: E402
from utils.image_ops import ImageValidationError  # noqa: E402


def decode_data_uri(data_uri: str) -> Image.Image:
    assert data_uri.startswith("data:image/png;base64,"), "Expected PNG data URI"
    raw = base64.b64decode(data_uri.split(",", 1)[1])
    return Image.open(io.BytesIO(raw)).convert("RGB")


def run_tests() -> None:
    ckpt_path = PROJECT_ROOT / "geodetect_loveda_unet_best.pth"
    assert ckpt_path.is_file(), f"Missing checkpoint: {ckpt_path}"

    predictor = GeoDetectPredictor(checkpoint_path=ckpt_path, device="cpu")
    health = predictor.health_payload()
    assert health["model_loaded"] is True
    assert health["num_classes"] == 7
    assert health["ignore_index"] == IGNORE_INDEX
    assert health["class_names"] == CLASS_NAMES
    assert health["class_colors"] == CLASS_COLORS
    print("[PASS] Checkpoint loaded and health payload verified")

    allowed_rgb = set(CLASS_RGB)
    examples_dir = PROJECT_ROOT / "frontend" / "public" / "examples"
    examples_dir.mkdir(parents=True, exist_ok=True)
    example_summaries: list[dict] = []

    for sample_name in ("loveda_urban_sample.png", "loveda_rural_sample.png"):
        sample_path = PROJECT_ROOT / "samples" / sample_name
        assert sample_path.is_file(), f"Missing sample image: {sample_path}"
        sample_bytes = sample_path.read_bytes()
        result = predictor.predict_bytes(sample_bytes)

        assert result["success"] is True
        dims = result["original_dimensions"]
        assert dims["width"] == 1024 and dims["height"] == 1024
        assert dims["valid_pixels"] == dims["total_pixels"]

        pct_sum = sum(result["class_percentages"].values())
        assert 99.5 <= pct_sum <= 100.5, f"Unexpected percentage sum: {pct_sum}"
        assert len(result["class_names"]) == 7
        assert len(result["class_colors"]) == 7

        seg_img = decode_data_uri(result["segmentation_image"])
        ov_img = decode_data_uri(result["overlay_image"])
        assert seg_img.size == (dims["width"], dims["height"])
        assert ov_img.size == (dims["width"], dims["height"])

        seg_arr = np.asarray(seg_img).reshape(-1, 3)
        unique_colors = {tuple(int(c) for c in row) for row in np.unique(seg_arr, axis=0)}
        assert unique_colors.issubset(allowed_rgb), f"Unexpected colors: {unique_colors - allowed_rgb}"

        stem = sample_name.replace(".png", "")
        Image.open(io.BytesIO(sample_bytes)).convert("RGB").save(examples_dir / f"{stem}_original.png")
        seg_img.save(examples_dir / f"{stem}_segmentation.png")
        ov_img.save(examples_dir / f"{stem}_overlay.png")

        example_summaries.append(
            {
                "id": stem,
                "label": "Urban District (LoveDA Val #3514)" if "urban" in stem else "Rural Watershed (LoveDA Val #2522)",
                "original_url": f"/examples/{stem}_original.png",
                "segmentation_url": f"/examples/{stem}_segmentation.png",
                "overlay_url": f"/examples/{stem}_overlay.png",
                "dimensions": dims,
                "inference_time_ms": result["inference_time_ms"],
                "class_breakdown": result["class_breakdown"],
            }
        )
        print(
            f"[PASS] Inference on {sample_name}: pct_sum={pct_sum:.2f}%, "
            f"colors={len(unique_colors)}, time={result['inference_time_ms']}ms"
        )

    (examples_dir / "examples_meta.json").write_text(
        json.dumps(example_summaries, indent=2),
        encoding="utf-8",
    )

    # Validation checks
    for bad_name, bad_bytes, expected_code in [
        ("empty", b"", 400),
        ("text", b"not an image file", 400),
        ("oversized", b"x" * (15 * 1024 * 1024 + 10), 413),
    ]:
        try:
            predictor.predict_bytes(bad_bytes)
            raise AssertionError(f"Expected ImageValidationError for {bad_name}")
        except ImageValidationError as exc:
            assert exc.status_code == expected_code, f"{bad_name}: got {exc.status_code}"
    print("[PASS] Invalid image and size limit validation checks")

    # FastAPI endpoint & CORS tests
    import app as modal_app  # noqa: E402

    fastapi_app = modal_app.create_fastapi_app(predictor=predictor)
    client = TestClient(fastapi_app)

    r_health = client.get("/health", headers={"Origin": "https://geodetect-ai.netlify.app"})
    assert r_health.status_code == 200
    assert r_health.headers.get("access-control-allow-origin") == "https://geodetect-ai.netlify.app"

    r_evil = client.get("/health", headers={"Origin": "https://evil.example.com"})
    assert r_evil.status_code == 200
    assert "access-control-allow-origin" not in r_evil.headers

    sample_bytes = (PROJECT_ROOT / "samples" / "loveda_urban_sample.png").read_bytes()
    r_pred = client.post(
        "/predict",
        files={"file": ("loveda_urban_sample.png", sample_bytes, "image/png")},
    )
    assert r_pred.status_code == 200
    payload = r_pred.json()
    assert payload["success"] is True
    assert abs(sum(payload["class_percentages"].values()) - 100.0) < 0.5

    r_bad = client.post(
        "/predict",
        files={"file": ("bad.txt", b"hello world", "text/plain")},
    )
    assert r_bad.status_code == 400
    print("[PASS] FastAPI /health, /predict, error handling, and strict CORS checks")


if __name__ == "__main__":
    run_tests()
