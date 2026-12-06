# GeoDetect AI — API Documentation

Base URL: `https://yasiralikhanjee--geodetect-ai-api.us-east.modal.run` (configured via `VITE_API_BASE_URL`).

## `GET /health`

Returns API readiness, model load state, device, and LoveDA class schema.

### Example Request

```bash
curl -sS https://yasiralikhanjee--geodetect-ai-api.us-east.modal.run/health
```

### Example Response (`200 OK`)

```json
{
  "status": "ok",
  "model_loaded": true,
  "device": "cuda",
  "architecture": "ResNet18UNet",
  "dataset": "LoveDA",
  "input_size": [512, 512],
  "num_classes": 7,
  "ignore_index": 7,
  "class_names": ["Background", "Building", "Road", "Water", "Barren", "Forest", "Agriculture"],
  "class_colors": ["#333333", "#E53935", "#FF9800", "#2196F3", "#C2A36B", "#228B22", "#A8D86E"],
  "validation_metrics": {
    "best_val_miou": 0.6021,
    "validation_pixel_accuracy": 0.7628,
    "best_epoch": 9
  }
}
```

## `POST /predict`

Accepts an RGB-convertible satellite or aerial image (`multipart/form-data`) and returns segmentation visualizations and class-wise pixel percentages.

### Parameters

- `file` (form-data, required): Image file (`PNG`, `JPEG`, `WEBP`, `TIFF`, `BMP`, max `15 MB`, min `16×16`, max `8192×8192`).
- `overlay_alpha` (query, optional, default `0.48`): Float between `0.0` and `1.0`.

### Example Request

```bash
curl -sS -X POST "https://yasiralikhanjee--geodetect-ai-api.us-east.modal.run/predict?overlay_alpha=0.48" \
  -F "file=@samples/loveda_urban_sample.png"
```

### Example Response (`200 OK`)

```json
{
  "success": true,
  "original_dimensions": {
    "width": 1024,
    "height": 1024,
    "total_pixels": 1048576,
    "valid_pixels": 1048576
  },
  "original_image": "data:image/png;base64,...",
  "segmentation_image": "data:image/png;base64,...",
  "overlay_image": "data:image/png;base64,...",
  "class_names": ["Background", "Building", "Road", "Water", "Barren", "Forest", "Agriculture"],
  "class_colors": ["#333333", "#E53935", "#FF9800", "#2196F3", "#C2A36B", "#228B22", "#A8D86E"],
  "class_pixel_counts": {
    "Background": 638820,
    "Building": 6772,
    "Road": 52469,
    "Water": 83940,
    "Barren": 95808,
    "Forest": 170767,
    "Agriculture": 0
  },
  "class_percentages": {
    "Background": 60.92,
    "Building": 0.65,
    "Road": 5.0,
    "Water": 8.01,
    "Barren": 9.14,
    "Forest": 16.29,
    "Agriculture": 0.0
  },
  "inference_time_ms": 42.15,
  "inference_time_s": 0.0422
}
```

### Error Responses

- `400 Bad Request` — Empty or unreadable image file, or image smaller than `16×16`.
- `413 Payload Too Large` — File exceeds `15 MB` or dimensions exceed `8192×8192`.
- `415 Unsupported Media Type` — Unsupported image format.
- `503 Service Unavailable` — Model failed to initialize.
