# Implementation Plan

## Objective

Translate the PRD into a small, delivery-focused sequence that produces a usable MVP without overbuilding.

## Phase 1: Project Scaffold

### Deliverables

- Next.js application scaffolded
- Prisma configured with SQLite
- Base layout and routing in place
- Shared types and config utilities created

### Acceptance Criteria

- App runs locally
- Database connection is working
- Basic home page and dashboard shell render successfully

## Phase 2: Upload And Storage

### Deliverables

- Audio upload UI
- Server-side file validation
- Local disk storage write flow
- `Call` record creation and processing status tracking

### Acceptance Criteria

- User can upload `.mp3`, `.wav`, and `.m4a`
- Invalid file types are rejected with a clear error
- Successful upload creates a database record and stores the file
- Dashboard shows uploaded calls in a list

## Phase 3: Transcription Integration

### Deliverables

- Transcription provider adapter
- Transcript normalization layer
- Language detection persistence
- Failure handling for transcription errors

### Acceptance Criteria

- Uploaded audio can be transcribed through the selected provider
- Transcript text is saved to the database
- Detected language appears on the dashboard and detail page
- Failed transcription surfaces a visible status and error path

## Phase 4: AI Review And Insights

### Deliverables

- Analysis prompt and adapter
- Structured parsing for summary, sentiment, feedback, and action items
- Persistence layer for analysis results

### Acceptance Criteria

- Completed transcripts trigger AI analysis
- Detail view shows summary, sentiment, strengths, improvements, and action items
- Dashboard shows a short summary label or score

## Phase 5: Dashboard And Detail Experience

### Deliverables

- Responsive dashboard view
- Call detail page
- Audio playback
- Transcript rendering
- Review panel UI

### Acceptance Criteria

- Manager or rep can browse all calls from a single page
- User can open a call and review transcript plus AI output
- Audio playback works from the stored file
- Empty, loading, and failed states are handled cleanly

## Phase 6: Hardening And MVP Readiness

### Deliverables

- Basic health route
- Logging and error boundaries
- Retry or reprocess endpoint
- Minimal manual QA checklist

### Acceptance Criteria

- Common failures are visible and recoverable
- The app can be demoed end-to-end on local infrastructure
- Documentation reflects the implemented behavior

## Suggested Priorities

- Prioritize the happy path first: upload, transcribe, analyze, display.
- Keep provider integrations behind stable interfaces.
- Avoid auth, CRM sync, and VoIP integration until the MVP loop is validated.

## Risks

- Long-running request timeouts if processing happens inline
- Variable transcript quality across mixed-language calls
- LLM output inconsistency without a structured response schema
- Growing local disk usage without retention rules

## Risk Mitigation

- Normalize processing status early
- Store raw provider output for debugging
- Use strict response parsing for analysis output
- Keep storage paths configurable from day one

## Definition Of MVP Done

The MVP is complete when a sales rep can upload a call, wait for processing, open the call detail page, listen to the audio, read the transcript, and review useful AI-generated coaching insights without manual intervention.
