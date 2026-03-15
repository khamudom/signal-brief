import { fetchAllSignals } from "@/lib/feeds";
import { notFound } from "next/navigation";
import Link from "next/link";
import SignalDetailClient from "@/components/SignalDetailClient";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function SignalDetailPage({ params }: PageProps) {
  const { id } = await params;
  const signals = await fetchAllSignals();
  const signal = signals.find((s) => s.id === id);

  if (!signal) {
    notFound();
  }

  return (
    <>
      <Link
        href="/"
        style={{
          display: "inline-block",
          marginBottom: 16,
          fontSize: 14,
          color: "var(--accent)",
        }}
      >
        ← Back to Dashboard
      </Link>
      <SignalDetailClient signal={signal} />
    </>
  );
}
