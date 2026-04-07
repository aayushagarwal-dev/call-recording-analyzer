# Architecture

## Overview

The MVP is a single Next.js application that serves both the web UI and server-side API routes. Audio files are uploaded through the web app, stored on the local filesystem, and tracked in SQLite through Prisma. After upload, the server sends the audio to a transcription provider, then sends the transcript to an LLM analysis provider to generate summaries, sentiment, coaching feedback, and action items.

## Core Components

### 1. Web Client

- Upload flow for audio files
- Dashboard listing all calls
- Call detail page with player, transcript, and AI review

### 2. Application Server

- Validates uploads and metadata
- Persists records to the database
- Orchestrates transcription and analysis calls
- Exposes API endpoints to the frontend

### 3. Local File Storage

- Stores source audio under a controlled local directory such as `storage/calls/`
- Keeps the original uploaded asset available for playback
- Can later be replaced by S3, GCS, or another object store without changing the domain model

### 4. Database

- SQLite for fast MVP iteration
- Prisma as the ORM and schema source of truth
- Stores call metadata, transcript content, analysis output, and action items

### 5. Transcription Adapter

- Accepts a local file path or upload buffer
- Sends audio to the selected speech-to-text provider
- Normalizes provider output into transcript text and optional timestamped segments

### 6. Analysis Adapter

- Accepts transcript text and selected metadata
- Sends a structured prompt to Gemini
- Normalizes response into summary, sentiment, feedback, and action items

## High-Level Flow

1. User uploads an audio file from the dashboard.
2. Server validates file type and size.
3. File is stored on disk and a `Call` record is created with status `UPLOADED`.
4. Server begins transcription and updates status to `TRANSCRIBING`.
5. Transcript is saved and language metadata is attached.
6. Server sends transcript to the analysis provider and updates status to `ANALYZING`.
7. Analysis output is stored and the call status becomes `READY`.
8. The dashboard and detail view render the completed results.

## Processing States

Use a small, explicit lifecycle so the UI and retry logic stay simple:

- `UPLOADED`: File accepted and stored, processing not started
- `TRANSCRIBING`: Audio has been sent for transcription
- `ANALYZING`: Transcript is complete and AI review is running
- `READY`: Transcript and review data are complete
- `FAILED`: One or more processing steps failed

## Suggested Module Boundaries

```text
src/
|-- app/
|   |-- page.tsx
|   |-- calls/[id]/page.tsx
|   `-- api/
|       |-- calls/route.ts
|       |-- calls/upload/route.ts
|       `-- calls/[id]/route.ts
|-- components/
|   |-- call-table.tsx
|   |-- upload-dropzone.tsx
|   |-- audio-player.tsx
|   `-- ai-review-panel.tsx
|-- lib/
|   |-- db.ts
|   |-- storage.ts
|   |-- transcript-normalizer.ts
|   `-- analysis-normalizer.ts
`-- server/
    |-- transcription/
    `-- analysis/
```

## Design Decisions For MVP

- Keep the application as a single deployable service.
- Start with local disk storage to minimize infrastructure cost.
- Normalize external provider responses so vendor changes do not leak into UI code.
- Store both raw transcript text and structured analysis so the detail page can render quickly.
- Keep authentication out of MVP, but avoid assumptions that every user is the same person.

## Security And Privacy Notes

- Store API keys only in server-side environment variables.
- Reject unsupported file types and enforce upload size limits.
- Avoid exposing raw provider credentials or internal file paths to the client.
- Treat call recordings and transcripts as sensitive internal data.
- Add deletion and retention rules before production rollout.

## Future Extension Points

- Background job queue for long-running processing
- Cloud object storage for audio files
- Authentication and role-based visibility
- CRM export and VoIP ingestion
- Team- or rep-level analytics dashboards
