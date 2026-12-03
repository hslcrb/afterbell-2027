import Dashboard from "@/components/dashboard";
import { benefits } from "@/lib/benefits";

export const dynamic = "force-dynamic";

export default function Home() {
  return <Dashboard initialBenefits={benefits} initialNow={new Date().toISOString()} />;
}
