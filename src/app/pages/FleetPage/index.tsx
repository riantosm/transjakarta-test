import { useFleetUrlSync } from "@/hooks/use-fleet-url-sync";
import { FleetDashboard } from "@/layouts/fleet/FleetDashboard";

/** Halaman dashboard armada: hanya menyambungkan sinkron URL dengan komponen dashboard. */
export function FleetPage() {
  useFleetUrlSync();
  return <FleetDashboard />;
}
