import { fetchAllSignals } from "@/lib/feeds";
import DashboardClient from "@/components/DashboardClient";

export default async function DashboardPage() {
  const signals = await fetchAllSignals();

  return (
    <>
      <h1 style={{ fontSize: 24, fontWeight: 600, marginBottom: 24 }}>
        Signal Brief
      </h1>
      <DashboardClient signals={signals} />
    </>
  );
}
