export const PROCESSING_STATUSES = [
  "UPLOADED",
  "TRANSCRIBING",
  "ANALYZING",
  "READY",
  "FAILED",
] as const;

export type ProcessingStatus = (typeof PROCESSING_STATUSES)[number];
export type CallSourceType = "folder" | "upload";

export interface CallRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  sourceType: CallSourceType;
  fileName: string;
  storagePath: string;
  mimeType: string;
  fileSizeBytes: number;
  callDate: string | null;
  detectedLanguage: string | null;
  status: ProcessingStatus;
  summaryLabel: string | null;
  transcript: string;
  summary: string;
  notes: string;
  actionItems: string[];
}

export interface CallsDb {
  version: 1;
  calls: CallRecord[];
}

export interface UpdateCallInput {
  id: string;
  callDate: string | null;
  detectedLanguage: string | null;
  status: ProcessingStatus;
  summaryLabel: string | null;
  transcript: string;
  summary: string;
  notes: string;
  actionItems: string[];
}

