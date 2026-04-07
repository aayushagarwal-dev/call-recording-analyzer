# Setup

## Goal

This document defines the local development setup for the MVP. The repository does not yet contain the application code, so these steps are the intended baseline for scaffolding and environment configuration.

## Prerequisites

- Node.js 20 or later
- npm, pnpm, or yarn
- Git
- SQLite support through Prisma
- API access for:
  - a speech-to-text provider
  - a Gemini-compatible analysis provider

## Planned Project Bootstrap

Recommended initial setup:

1. Create a Next.js app using TypeScript and the App Router.
2. Initialize Prisma with SQLite.
3. Add a local storage directory for uploaded recordings.
4. Add provider adapters for transcription and analysis behind server-only modules.

## Suggested Dependencies

Core dependencies:

- `next`
- `react`
- `react-dom`
- `prisma`
- `@prisma/client`
- `zod`

Implementation dependencies to choose from during scaffolding:

- Official SDK for the selected transcription provider
- Official SDK for the selected Gemini provider
- Optional uploader and table utilities if the UI needs them

## Environment Variables

Create `.env.local` with values similar to the following:

```bash
DATABASE_URL="file:./dev.db"
FILE_STORAGE_ROOT="./storage/calls"
TRANSCRIPTION_PROVIDER="deepgram"
TRANSCRIPTION_API_KEY="replace-me"
ANALYSIS_PROVIDER="gemini"
ANALYSIS_API_KEY="replace-me"
MAX_UPLOAD_SIZE_MB="50"
```

## Storage Conventions

- Store uploaded audio files under `storage/calls/`
- Generate unique filenames on write to avoid collisions
- Keep original filenames in the database for display
- Never trust the browser-provided MIME type alone; validate server-side

## Recommended Local Commands

These are the main commands the project should eventually support:

```bash
npm install
npm run dev
npx prisma migrate dev
npx prisma studio
```

## Configuration Notes

- Use server-side modules for provider calls so secrets never reach the browser.
- Keep provider-specific response parsing isolated in adapter files.
- Use explicit validation for upload payloads and API responses.
- Prefer a single environment variable for the storage root so local and hosted environments can differ cleanly.

## MVP Development Order

1. App scaffold and Prisma setup
2. Upload endpoint and local storage write path
3. Call list and detail page shells
4. Transcription integration
5. Analysis integration
6. Error handling, retries, and basic QA
