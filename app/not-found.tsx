import Link from "next/link";

export default function NotFound() {
  return (
    <div style={{ padding: 24, textAlign: "center" }}>
      <h1 style={{ fontSize: 20, marginBottom: 8 }}>Signal not found</h1>
      <p style={{ color: "var(--text-secondary)", marginBottom: 16 }}>
        This signal may have been removed or the link is invalid.
      </p>
      <Link href="/" style={{ color: "var(--accent)", fontWeight: 500 }}>
        Back to Dashboard
      </Link>
    </div>
  );
}
