import { createHash, randomUUID } from "node:crypto";
import { access, mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";

import { dbFilePath, recordingsDir, supportedAudioExtensions } from "@/lib/config";
import type { CallRecord, CallsDb, ProcessingStatus, UpdateCallInput } from "@/lib/types";

const EMPTY_DB: CallsDb = {
  version: 1,
  calls: [],
};

function nowIso(): string {
  return new Date().toISOString();
}

function repoRelativePath(absolutePath: string): string {
  return path.relative(/* turbopackIgnore: true */ process.cwd(), absolutePath).replaceAll("\\", "/");
}

function sanitizeFileName(fileName: string): string {
  const extension = path.extname(fileName).toLowerCase();
  const baseName = path
    .basename(fileName, extension)
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[.-]+|[.-]+$/g, "")
    .toLowerCase();

  return `${baseName || "recording"}${extension}`;
}

function isSupportedAudioFile(fileName: string): boolean {
  return supportedAudioExtensions.has(path.extname(fileName).toLowerCase());
}

function inferMimeType(fileName: string): string {
  switch (path.extname(fileName).toLowerCase()) {
    case ".mp3":
      return "audio/mpeg";
    case ".wav":
      return "audio/wav";
    case ".m4a":
      return "audio/mp4";
    default:
      return "application/octet-stream";
  }
}

function normalizeOptionalText(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function normalizeStatus(value: string): ProcessingStatus {
  switch (value) {
    case "UPLOADED":
    case "TRANSCRIBING":
    case "ANALYZING":
    case "READY":
    case "FAILED":
      return value;
    default:
      return "UPLOADED";
  }
}

async function ensureProjectState(): Promise<void> {
  await mkdir(recordingsDir, { recursive: true });
  await mkdir(path.dirname(dbFilePath), { recursive: true });

  try {
    await access(dbFilePath);
  } catch {
    await writeFile(dbFilePath, `${JSON.stringify(EMPTY_DB, null, 2)}\n`, "utf8");
  }
}

async function readDb(): Promise<CallsDb> {
  await ensureProjectState();
  const raw = await readFile(dbFilePath, "utf8");

  try {
    const parsed = JSON.parse(raw) as Partial<CallsDb>;
    if (parsed.version !== 1 || !Array.isArray(parsed.calls)) {
      return { ...EMPTY_DB };
    }

    return {
      version: 1,
      calls: parsed.calls as CallRecord[],
    };
  } catch {
    return { ...EMPTY_DB };
  }
}

async function writeDb(db: CallsDb): Promise<void> {
  await ensureProjectState();
  await writeFile(dbFilePath, `${JSON.stringify(db, null, 2)}\n`, "utf8");
}

function createEmptyRecord(input: {
  id: string;
  fileName: string;
  storagePath: string;
  mimeType: string;
  fileSizeBytes: number;
  sourceType: CallRecord["sourceType"];
}): CallRecord {
  const timestamp = nowIso();

  return {
    id: input.id,
    createdAt: timestamp,
    updatedAt: timestamp,
    sourceType: input.sourceType,
    fileName: input.fileName,
    storagePath: input.storagePath,
    mimeType: input.mimeType,
    fileSizeBytes: input.fileSizeBytes,
    callDate: null,
    detectedLanguage: null,
    status: "UPLOADED",
    summaryLabel: null,
    transcript: "",
    summary: "",
    notes: "",
    actionItems: [],
  };
}

export async function listCalls(): Promise<CallRecord[]> {
  const db = await readDb();
  return [...db.calls].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
}

export async function getCallById(id: string): Promise<CallRecord | null> {
  const db = await readDb();
  return db.calls.find((call) => call.id === id) ?? null;
}

export async function syncRecordingFolder(): Promise<{ added: number; skipped: number; total: number }> {
  await ensureProjectState();

  const entries = await readdir(recordingsDir, { withFileTypes: true });
  const audioEntries = entries
    .filter((entry) => entry.isFile() && isSupportedAudioFile(entry.name))
    .sort((left, right) => left.name.localeCompare(right.name));

  const db = await readDb();
  const existingPaths = new Set(db.calls.map((call) => call.storagePath));

  let added = 0;
  let skipped = 0;

  for (const entry of audioEntries) {
    const absolutePath = path.join(recordingsDir, entry.name);
    const storagePath = repoRelativePath(absolutePath);

    if (existingPaths.has(storagePath)) {
      skipped += 1;
      continue;
    }

    const fileStats = await stat(absolutePath);
    const id = createHash("sha1").update(storagePath).digest("hex").slice(0, 16);

    db.calls.push(
      createEmptyRecord({
        id,
        fileName: entry.name,
        storagePath,
        mimeType: inferMimeType(entry.name),
        fileSizeBytes: fileStats.size,
        sourceType: "folder",
      }),
    );

    existingPaths.add(storagePath);
    added += 1;
  }

  if (added > 0) {
    await writeDb(db);
  }

  return {
    added,
    skipped,
    total: audioEntries.length,
  };
}

export async function saveUploadedRecording(file: File): Promise<CallRecord> {
  await ensureProjectState();

  if (!file.name || !isSupportedAudioFile(file.name)) {
    throw new Error("Only .mp3, .wav, and .m4a files are supported.");
  }

  const safeFileName = sanitizeFileName(file.name);
  const storedFileName = `${Date.now()}-${safeFileName}`;
  const absolutePath = path.join(recordingsDir, storedFileName);
  const storagePath = repoRelativePath(absolutePath);
  const buffer = Buffer.from(await file.arrayBuffer());

  await writeFile(absolutePath, buffer);

  const db = await readDb();
  const record = createEmptyRecord({
    id: randomUUID(),
    fileName: file.name,
    storagePath,
    mimeType: file.type || inferMimeType(file.name),
    fileSizeBytes: buffer.byteLength,
    sourceType: "upload",
  });

  db.calls.push(record);
  await writeDb(db);

  return record;
}

export async function updateCall(input: UpdateCallInput): Promise<CallRecord> {
  const db = await readDb();
  const existingRecord = db.calls.find((call) => call.id === input.id);

  if (!existingRecord) {
    throw new Error("Call not found.");
  }

  existingRecord.callDate = normalizeOptionalText(input.callDate);
  existingRecord.detectedLanguage = normalizeOptionalText(input.detectedLanguage);
  existingRecord.status = normalizeStatus(input.status);
  existingRecord.summaryLabel = normalizeOptionalText(input.summaryLabel);
  existingRecord.transcript = input.transcript.trim();
  existingRecord.summary = input.summary.trim();
  existingRecord.notes = input.notes.trim();
  existingRecord.actionItems = input.actionItems.map((item) => item.trim()).filter(Boolean);
  existingRecord.updatedAt = nowIso();

  await writeDb(db);
  return existingRecord;
}
