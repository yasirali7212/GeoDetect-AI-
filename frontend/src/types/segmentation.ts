export interface ClassDefinition {
  id: number;
  name: string;
  color: string;
}

export interface ClassBreakdownItem {
  id: number;
  name: string;
  color: string;
  pixel_count: number;
  percentage: number;
}

export interface ImageDimensions {
  width: number;
  height: number;
  total_pixels: number;
  valid_pixels: number;
}

export interface ValidationMetrics {
  best_val_miou: number;
  validation_pixel_accuracy: number;
  best_epoch: number;
}

export interface HealthResponse {
  status: string;
  model_loaded: boolean;
  device: string;
  architecture: string;
  dataset: string;
  input_size: [number, number];
  num_classes: number;
  ignore_index: number;
  class_names: string[];
  class_colors: string[];
  classes: ClassDefinition[];
  validation_metrics: ValidationMetrics;
}

export interface PredictionResponse {
  success: boolean;
  original_dimensions: ImageDimensions;
  original_image: string;
  segmentation_image: string;
  overlay_image: string;
  class_names: string[];
  class_colors: string[];
  class_pixel_counts: Record<string, number>;
  class_percentages: Record<string, number>;
  class_breakdown: ClassBreakdownItem[];
  inference_time_ms: number;
  inference_time_s: number;
  model_info: {
    architecture: string;
    dataset: string;
    input_size: number;
    ignore_index: number;
    device: string;
  };
}

export interface AnalysisRecord {
  id: string;
  fileName: string;
  fileSizeBytes: number;
  analyzedAt: string;
  overlayAlpha: number;
  result: PredictionResponse;
}

export interface ExampleShowcase {
  id: string;
  label: string;
  original_url: string;
  segmentation_url: string;
  overlay_url: string;
  dimensions: ImageDimensions;
  inference_time_ms: number;
  class_breakdown: ClassBreakdownItem[];
}
