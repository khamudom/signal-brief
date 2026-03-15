import { fetchAllSignals } from "@/lib/feeds";
import SavedClient from "@/components/SavedClient";

export default async function SavedPage() {
  const signals = await fetchAllSignals();

  return (
    <>
      <h1 style={{ fontSize: 24, fontWeight: 600, marginBottom: 24 }}>
        Saved Signals
      </h1>
      <SavedClient signals={signals} />
    </>
  );
}
