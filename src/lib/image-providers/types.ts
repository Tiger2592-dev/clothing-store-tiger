export interface InputImage {
  /** base64 without the data: prefix */
  data: string;
  mimeType: string;
  label: string;
}

export interface GenerateRequest {
  prompt: string;
  /** First image is the mannequin, the rest are product photos. */
  images: InputImage[];
}

export interface GenerateResult {
  data: Buffer;
  mimeType: string;
}

export interface ImageProvider {
  id: string;
  model: string;
  generate(req: GenerateRequest): Promise<GenerateResult>;
}
