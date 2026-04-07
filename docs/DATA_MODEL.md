# Data Model

## Goals

The MVP data model should support:

- Uploading and storing audio metadata
- Tracking processing status and failures
- Rendering a dashboard summary
- Rendering a detailed transcript and AI review page
- Supporting future retries and provider changes

## Main Entities

### `Call`

Represents the uploaded recording and top-level processing metadata.

Recommended fields:

- `id`
- `createdAt`
- `updatedAt`
- `callDate`
- `originalFilename`
- `storedFilename`
- `storagePath`
- `mimeType`
- `fileSizeBytes`
- `durationSeconds`
- `detectedLanguage`
- `status`
- `summaryLabel`
- `transcriptionProvider`
- `analysisProvider`
- `errorMessage`

### `Transcript`

Represents the normalized transcript for a call.

Recommended fields:

- `id`
- `callId`
- `fullText`
- `sourceLanguage`
- `translatedText` optional
- `confidence` optional
- `createdAt`
- `updatedAt`

### `TranscriptSegment`

Optional but recommended if synced transcript playback is planned.

Recommended fields:

- `id`
- `transcriptId`
- `speaker` optional
- `startMs`
- `endMs`
- `text`
- `sequence`

### `Analysis`

Structured AI review output for a call.

Recommended fields:

- `id`
- `callId`
- `summary`
- `repSentiment`
- `customerSentiment`
- `strengthsJson`
- `improvementsJson`
- `rawResponseJson` optional
- `createdAt`
- `updatedAt`

### `ActionItem`

Represents follow-up tasks extracted from the call.

Recommended fields:

- `id`
- `callId`
- `text`
- `owner` optional
- `dueDate` optional
- `createdAt`

## Suggested Prisma Draft

```prisma
enum ProcessingStatus {
  UPLOADED
  TRANSCRIBING
  ANALYZING
  READY
  FAILED
}

model Call {
  id                    String            @id @default(cuid())
  createdAt             DateTime          @default(now())
  updatedAt             DateTime          @updatedAt
  callDate              DateTime?
  originalFilename      String
  storedFilename        String
  storagePath           String
  mimeType              String
  fileSizeBytes         Int
  durationSeconds       Int?
  detectedLanguage      String?
  status                ProcessingStatus  @default(UPLOADED)
  summaryLabel          String?
  transcriptionProvider String?
  analysisProvider      String?
  errorMessage          String?

  transcript            Transcript?
  analysis              Analysis?
  actionItems           ActionItem[]
}

model Transcript {
  id             String              @id @default(cuid())
  createdAt      DateTime            @default(now())
  updatedAt      DateTime            @updatedAt
  callId         String              @unique
  fullText       String
  sourceLanguage String?
  translatedText String?
  confidence     Float?

  call           Call                @relation(fields: [callId], references: [id], onDelete: Cascade)
  segments       TranscriptSegment[]
}

model TranscriptSegment {
  id           String     @id @default(cuid())
  transcriptId String
  speaker      String?
  startMs      Int
  endMs        Int
  text         String
  sequence     Int

  transcript   Transcript @relation(fields: [transcriptId], references: [id], onDelete: Cascade)

  @@index([transcriptId, sequence])
}

model Analysis {
  id               String   @id @default(cuid())
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt
  callId           String   @unique
  summary          String
  repSentiment     String
  customerSentiment String
  strengthsJson    String
  improvementsJson String
  rawResponseJson  String?

  call             Call     @relation(fields: [callId], references: [id], onDelete: Cascade)
}

model ActionItem {
  id        String   @id @default(cuid())
  createdAt DateTime @default(now())
  callId    String
  text      String
  owner     String?
  dueDate   DateTime?

  call      Call     @relation(fields: [callId], references: [id], onDelete: Cascade)

  @@index([callId])
}
```

## Data Modeling Notes

- `summaryLabel` stays on `Call` because the dashboard needs it frequently.
- `strengthsJson` and `improvementsJson` can start as JSON strings in SQLite-backed Prisma models for MVP simplicity.
- If transcript segment support is deferred, the system can still store `fullText` only and add segments later.
- Keep provider names and raw response payloads to support debugging and future migrations.

## Non-MVP Data Concerns

- User and team ownership
- Row-level permissions
- Audit history for reprocessing
- Provider cost tracking
- CRM synchronization metadata
