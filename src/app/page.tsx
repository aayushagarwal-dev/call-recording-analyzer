import Link from "next/link";

import { syncRecordingFolderAction, uploadRecordingAction } from "@/app/actions";
import { SubmitButton } from "@/components/submit-button";
import { listCalls } from "@/lib/call-store";
import { formatBytes, formatDate } from "@/lib/format";

export default async function HomePage() {
  const calls = await listCalls();

  return (
    <main className="shell">
      <section className="hero">
        <div>
          <p className="eyebrow">Internal MVP</p>
          <h1>Call Recording Organizer</h1>
          <p className="lede">
            A simple starting point for storing call recordings in the repo, tracking metadata in a
            git-friendly JSON database, and reviewing each call in one place.
          </p>
        </div>

        <div className="hero-card">
          <p>
            <strong>Recording folder</strong>
          </p>
          <code>storage/call-recordings</code>
          <p>
            <strong>Database file</strong>
          </p>
          <code>data/calls.json</code>
        </div>
      </section>

      <section className="panel">
        <div className="section-header">
          <div>
            <h2>Bring recordings in</h2>
            <p>Upload directly in the app or place files in the folder and sync them.</p>
          </div>
        </div>

        <div className="actions-grid">
          <form action={uploadRecordingAction} className="card-form">
            <label className="field-label" htmlFor="file">
              Upload a call recording
            </label>
            <input id="file" name="file" type="file" accept=".mp3,.wav,.m4a,audio/*" required />
            <p className="muted">Accepted formats: .mp3, .wav, .m4a</p>
            <SubmitButton label="Upload recording" pendingLabel="Uploading..." />
          </form>

          <form action={syncRecordingFolderAction} className="card-form">
            <p className="field-label">Sync the recordings folder</p>
            <p className="muted">
              If you manually place files in <code>storage/call-recordings</code>, use this to add
              them to the JSON database.
            </p>
            <SubmitButton label="Sync recording folder" pendingLabel="Syncing..." />
          </form>
        </div>
      </section>

      <section className="panel">
        <div className="section-header">
          <div>
            <h2>Call records</h2>
            <p>{calls.length} call record{calls.length === 1 ? "" : "s"} tracked in the database.</p>
          </div>
        </div>

        {calls.length === 0 ? (
          <div className="empty-state">
            <p>No calls have been registered yet.</p>
            <p className="muted">Upload one or drop a file into the recordings folder and sync it.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="calls-table">
              <thead>
                <tr>
                  <th>File</th>
                  <th>Source</th>
                  <th>Status</th>
                  <th>Size</th>
                  <th>Updated</th>
                  <th>Summary</th>
                </tr>
              </thead>
              <tbody>
                {calls.map((call) => (
                  <tr key={call.id}>
                    <td>
                      <Link href={`/calls/${call.id}`} className="table-link">
                        {call.fileName}
                      </Link>
                    </td>
                    <td>{call.sourceType}</td>
                    <td>
                      <span className={`status-pill status-${call.status.toLowerCase()}`}>
                        {call.status}
                      </span>
                    </td>
                    <td>{formatBytes(call.fileSizeBytes)}</td>
                    <td>{formatDate(call.updatedAt)}</td>
                    <td>{call.summaryLabel ?? "Not added yet"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

