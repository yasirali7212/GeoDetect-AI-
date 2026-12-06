import type { ClassDefinition } from "@/types/segmentation";

export const LOVEDA_CLASSES: ClassDefinition[] = [
  { id: 0, name: "Background", color: "#333333" },
  { id: 1, name: "Building", color: "#E53935" },
  { id: 2, name: "Road", color: "#FF9800" },
  { id: 3, name: "Water", color: "#2196F3" },
  { id: 4, name: "Barren", color: "#C2A36B" },
  { id: 5, name: "Forest", color: "#228B22" },
  { id: 6, name: "Agriculture", color: "#A8D86E" },
];

export const MODEL_SPECS = {
  architecture: "ResNet18UNet",
  dataset: "LoveDA",
  datasetUrl: "https://www.kaggle.com/datasets/mohammedjaveed/loveda-dataset",
  inputSize: "512 × 512 RGB",
  numClasses: 7,
  ignoreIndex: 7,
  normalizationMean: [0.485, 0.456, 0.406],
  normalizationStd: [0.229, 0.224, 0.225],
  checkpointName: "geodetect_loveda_unet_best.pth",
  bestValMiouPct: 60.21,
  valPixelAccuracyPct: 76.28,
  bestEpoch: 9,
} as const;

// Exact recorded values from training_history.csv
export const TRAINING_HISTORY = [
  { epoch: 1, trainLoss: 0.5118, valMiou: 59.01, valAcc: 75.74 },
  { epoch: 2, trainLoss: 0.5112, valMiou: 59.45, valAcc: 76.06 },
  { epoch: 3, trainLoss: 0.5130, valMiou: 58.88, valAcc: 75.56 },
  { epoch: 4, trainLoss: 0.5080, valMiou: 59.31, valAcc: 75.59 },
  { epoch: 5, trainLoss: 0.5081, valMiou: 59.59, valAcc: 75.66 },
  { epoch: 6, trainLoss: 0.5075, valMiou: 58.56, valAcc: 75.63 },
  { epoch: 7, trainLoss: 0.5064, valMiou: 58.36, valAcc: 75.03 },
  { epoch: 8, trainLoss: 0.5100, valMiou: 58.25, valAcc: 75.12 },
  { epoch: 9, trainLoss: 0.5118, valMiou: 60.21, valAcc: 76.28 },
  { epoch: 10, trainLoss: 0.5193, valMiou: 58.36, valAcc: 74.57 },
  { epoch: 11, trainLoss: 0.5229, valMiou: 56.22, valAcc: 73.23 },
  { epoch: 12, trainLoss: 0.5252, valMiou: 58.03, valAcc: 74.08 },
  { epoch: 13, trainLoss: 0.5303, valMiou: 58.50, valAcc: 75.41 },
  { epoch: 14, trainLoss: 0.5312, valMiou: 57.00, valAcc: 73.53 },
  { epoch: 15, trainLoss: 0.5342, valMiou: 55.61, valAcc: 73.56 },
  { epoch: 16, trainLoss: 0.5370, valMiou: 58.46, valAcc: 75.97 },
  { epoch: 17, trainLoss: 0.5432, valMiou: 56.15, valAcc: 73.49 },
  { epoch: 18, trainLoss: 0.5381, valMiou: 56.65, valAcc: 74.91 },
  { epoch: 19, trainLoss: 0.5452, valMiou: 57.44, valAcc: 72.33 },
  { epoch: 20, trainLoss: 0.5368, valMiou: 58.72, valAcc: 76.50 },
];

export const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024;
export const ACCEPTED_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/tiff",
  "image/bmp",
];
