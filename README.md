# Call Recording Organizer

Call Recording Organizer is an internal web application for sales teams to upload recorded calls, generate transcripts, and receive AI-driven call analysis. The MVP is focused on low-friction upload, multilingual transcription support, and clear coaching feedback for sales reps and managers.

## Status

This repository is currently in the planning and documentation stage. The product scope is defined in [PRD.md](./PRD.md), and the supporting technical documentation below translates that scope into an implementation-ready baseline.

## MVP Scope

- Upload recorded calls in `.mp3`, `.wav`, or `.m4a` format
- Store files locally for the initial release
- Transcribe calls in Hindi, Marathi, and English
- Display uploaded calls in a dashboard
- Show a call detail page with audio playback, transcript, summary, sentiment, feedback, and action items

## Proposed Stack

- Next.js for frontend and backend routes
- Prisma with SQLite for MVP data storage
- Local filesystem storage for uploaded audio
- External speech-to-text provider for transcription
- Gemini-based analysis service for summaries and coaching insights

## Documentation Map

- [PRD.md](./PRD.md): Product requirements and scope
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md): System design, processing flow, and major components
- [docs/SETUP.md](./docs/SETUP.md): Local development setup and environment planning
- [docs/API_SPEC.md](./docs/API_SPEC.md): MVP API contracts
- [docs/DATA_MODEL.md](./docs/DATA_MODEL.md): Database schema planning and entity definitions
- [docs/IMPLEMENTATION_PLAN.md](./docs/IMPLEMENTATION_PLAN.md): Delivery phases and acceptance criteria

## Recommended Repository Structure

This is the target structure once implementation begins:

```text
.
|-- PRD.md
|-- README.md
|-- docs/
|-- prisma/
|   `-- schema.prisma
|-- public/
|-- src/
|   |-- app/
|   |-- components/
|   |-- lib/
|   |-- server/
|   `-- types/
|-- storage/
|   `-- calls/
`-- .env.local
```

## MVP Assumptions

- The application is internal-only for the first release.
- Authentication and role-based access are out of scope for MVP.
- Files are stored locally before any move to cloud storage.
- Processing can begin synchronously at first, but the design should allow background jobs later.
- English is supported alongside Hindi and Marathi, even though the PRD emphasizes regional language support.

## Immediate Next Steps

1. Scaffold the Next.js application and Prisma project.
2. Implement upload and file validation.
3. Create the `Call` persistence model and processing status flow.
4. Integrate transcription and analysis providers behind server-side adapters.
5. Build dashboard and call detail pages.
