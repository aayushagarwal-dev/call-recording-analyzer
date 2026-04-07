import Link from "next/link";

export default function NotFound() {
  return (
    <main className="shell">
      <section className="panel">
        <h1>Call not found</h1>
        <p className="lede">The record may not exist in the JSON database yet.</p>
        <Link href="/" className="back-link">
          Return to dashboard
        </Link>
      </section>
    </main>
  );
}
