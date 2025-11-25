export interface Vertex {
  x: number;
  y: number;
}

export interface BoundingPoly {
  vertices: Vertex[];
}

export interface Field {
  valueType: string;
  boundingPoly: BoundingPoly;
  inferText: string;
  inferConfidence: number;
  type: string;
  lineBreak: boolean;
}

export interface ConvertedImageInfo {
  width: number;
  height: number;
  pageIndex: number;
  longImage: boolean;
}

export interface ValidationResult {
  result: string;
}

export interface ImageData {
  uid: string;
  name: string;
  inferResult: string;
  message: string;
  validationResult: ValidationResult;
  convertedImageInfo: ConvertedImageInfo;
  fields: Field[];
}

export interface JsonData {
  version: string;
  requestId: string;
  timestamp: number;
  images: ImageData[];
}

export interface OcrRequestParams {
  imagePath: string;
  fileName?: string;
}
