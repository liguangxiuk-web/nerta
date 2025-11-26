export interface ProcessedImage {
  original: string; // base64
  processed: string; // base64
  timestamp: number;
}

export enum AppState {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface ProcessingOptions {
  prompt: string;
  removeText: boolean;
  removeLogos: boolean;
}