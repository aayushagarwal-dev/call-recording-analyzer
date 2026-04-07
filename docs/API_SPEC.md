# API Specification

## API Style

- Internal JSON API served by Next.js route handlers
- Multipart upload only for audio ingestion
- No public authentication layer in MVP
- Error responses should be consistent across routes

## Base Conventions

Success response shape:

```json
{
  "success": true,
  "data": {}
}
```

Error response shape:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Unsupported file type"
  }
}
```

## `POST /api/calls/upload`

Uploads a single audio file and creates the initial `Call` record.

### Request

- Content type: `multipart/form-data`
- Fields:
  - `file`: required audio file
  - `callDate`: optional ISO timestamp

### Response

```json
{
  "success": true,
  "data": {
    "id": "clx123",
    "status": "UPLOADED",
    "filename": "demo-call.mp3"
  }
}
```

### Validation Rules

- Allowed extensions: `.mp3`, `.wav`, `.m4a`
- Reject empty files
- Enforce size limit from configuration

## `GET /api/calls`

Returns the dashboard list of uploaded and processed calls.

### Query Parameters

- `status`: optional processing status filter
- `search`: optional filename search
- `page`: optional page number
- `pageSize`: optional page size

### Response

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "clx123",
        "callDate": "2026-04-07T10:00:00.000Z",
        "filename": "demo-call.mp3",
        "durationSeconds": 742,
        "detectedLanguage": "hi",
        "summaryLabel": "Strong discovery, weak closing",
        "status": "READY"
      }
    ],
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "total": 1
    }
  }
}
```

## `GET /api/calls/:id`

Returns the full detail payload for a single call.

### Response

```json
{
  "success": true,
  "data": {
    "id": "clx123",
    "filename": "demo-call.mp3",
    "audioUrl": "/api/calls/clx123/audio",
    "callDate": "2026-04-07T10:00:00.000Z",
    "durationSeconds": 742,
    "detectedLanguage": "hi",
    "status": "READY",
    "transcript": {
      "fullText": "Full transcript text here",
      "segments": [
        {
          "speaker": "Rep",
          "startMs": 0,
          "endMs": 4200,
          "text": "Namaste sir..."
        }
      ]
    },
    "analysis": {
      "summary": "The rep completed discovery but did not ask for the next commitment.",
      "repSentiment": "positive",
      "customerSentiment": "neutral",
      "strengths": [
        "Strong rapport-building"
      ],
      "improvements": [
        "Stronger objection handling"
      ],
      "actionItems": [
        "Send pricing sheet by end of day"
      ]
    }
  }
}
```

## `GET /api/calls/:id/audio`

Streams the stored audio file for the HTML5 player.

### Notes

- Must support range requests for scrubbing
- Must validate the requested call exists before reading the file

## `POST /api/calls/:id/reprocess`

Re-runs transcription and analysis for a specific call. This is useful for failures and provider changes.

### Response

```json
{
  "success": true,
  "data": {
    "id": "clx123",
    "status": "TRANSCRIBING"
  }
}
```

## `GET /api/health`

Simple health route for development and deployment verification.

### Response

```json
{
  "success": true,
  "data": {
    "status": "ok"
  }
}
```

## Error Codes

- `VALIDATION_ERROR`
- `NOT_FOUND`
- `UNSUPPORTED_FILE_TYPE`
- `UPLOAD_TOO_LARGE`
- `TRANSCRIPTION_FAILED`
- `ANALYSIS_FAILED`
- `INTERNAL_ERROR`

## Open MVP Decisions

- Whether processing should begin inline after upload or be delegated to a queue-friendly background path
- Whether transcript segments should be returned on every detail request or lazily loaded
- Whether reprocessing should replace prior analysis or preserve version history
