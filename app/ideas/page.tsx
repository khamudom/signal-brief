import IdeasClient from "@/components/IdeasClient";

export default function IdeasPage() {
  return (
    <>
      <h1 style={{ fontSize: 24, fontWeight: 600, marginBottom: 8 }}>
        Interesting Ideas
      </h1>
      <p
        style={{
          fontSize: 14,
          color: "var(--text-secondary)",
          marginBottom: 24,
        }}
      >
        Collect patterns instead of reading everything. Spot what matters for
        Luminora.
      </p>
      <IdeasClient />
    </>
  );
}
