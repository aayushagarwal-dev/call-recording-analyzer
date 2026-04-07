import Link from "next/link";
import { notFound } from "next/navigation";

import { updateCallAction } from "@/app/actions";
import { SubmitButton } from "@/components/submit-button";
import { getCallById } from "@/lib/call-store";
import { formatBytes, formatDate, toDateTimeLocalValue } from "@/lib/format";
import { PROCESSING_STATUSES } from "@/lib/types";

interface CallDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function CallDetailPage({ params }: CallDetailPageProps) {
  const { id } = await params;
  const call = await getCallById(id);

  if (!call) {
    notFound();
  }

  return (
    <main className="shell">
      <section className="detail-header">
        <div>
          <Link href="/" className="back-link">
            Back to dashboard
          </Link>
          <h1>{call.fileName}</h1>
          <p className="lede">Review the audio file and keep lightweight metadata in the repo.</p>
        </div>

        <div className="hero-card">
          <p>
            <strong>Stored at</strong>
          </p>
          <code>{call.storagePath}</code>
          <p className="muted">
            Source: {call.sourceType} | Size: {formatBytes(call.fileSizeBytes)}
          </p>
        </div>
      </section>

      <section className="panel">
        <div className="section-header">
          <div>
            <h2>Playback</h2>
            <p>Audio is served directly from the repository storage folder.</p>
          </div>
        </div>

        <audio controls className="audio-player" src={`/api/calls/${call.id}/audio`}>
          Your browser does not support audio playback.
        </audio>
      </section>

      <section className="panel">
        <div className="meta-grid">
          <div className="meta-card">
            <span className="meta-label">Status</span>
            <strong>{call.status}</strong>
          </div>
          <div className="meta-card">
            <span className="meta-label">Updated</span>
            <strong>{formatDate(call.updatedAt)}</strong>
          </div>
          <div className="meta-card">
            <span className="meta-label">Call date</span>
            <strong>{formatDate(call.callDate)}</strong>
          </div>
          <div className="meta-card">
            <span className="meta-label">Detected language</span>
            <strong>{call.detectedLanguage ?? "Not set"}</strong>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-header">
          <div>
            <h2>Edit stored metadata</h2>
            <p>
              This writes directly to <code>data/calls.json</code>, which makes the metadata easy to
              review and sync over git.
            </p>
          </div>
        </div>

        <form action={updateCallAction} className="editor-form">
          <input type="hidden" name="id" value={call.id} />

          <label className="field">
            <span className="field-label">Call date</span>
            <input name="callDate" type="datetime-local" defaultValue={toDateTimeLocalValue(call.callDate)} />
          </label>

          <label className="field">
            <span className="field-label">Detected language</span>
            <input
              name="detectedLanguage"
              type="text"
              defaultValue={call.detectedLanguage ?? ""}
              placeholder="e.g. Hindi, Marathi, English"
            />
          </label>

          <label className="field">
            <span className="field-label">Status</span>
            <select name="status" defaultValue={call.status}>
              {PROCESSING_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span className="field-label">Summary label</span>
            <input
              name="summaryLabel"
              type="text"
              defaultValue={call.summaryLabel ?? ""}
              placeholder="Short dashboard summary"
            />
          </label>

          <label className="field field-wide">
            <span className="field-label">Summary</span>
            <textarea
              name="summary"
              rows={4}
              defaultValue={call.summary}
              placeholder="2-3 sentence summary of the call"
            />
          </label>

          <label className="field field-wide">
            <span className="field-label">Transcript</span>
            <textarea
              name="transcript"
              rows={10}
              defaultValue={call.transcript}
              placeholder="Paste or store transcript text here"
            />
          </label>

          <label className="field field-wide">
            <span className="field-label">Action items</span>
            <textarea
              name="actionItems"
              rows={5}
              defaultValue={call.actionItems.join("\n")}
              placeholder="One action item per line"
            />
          </label>

          <label className="field field-wide">
            <span className="field-label">Notes</span>
            <textarea
              name="notes"
              rows={6}
              defaultValue={call.notes}
              placeholder="Any manual observations or coaching notes"
            />
          </label>

          <div className="form-actions">
            <SubmitButton label="Save metadata" pendingLabel="Saving..." />
          </div>
        </form>
      </section>
    </main>
  );
}

