import { AuthGuard } from "@/components/AuthGuard";
import { EnhancedDashboardV2 } from "@/components/EnhancedDashboardV2";
import { FinTechLandingPage } from "@/components/ui/fin-tech-landing-page";

export const dynamic = 'force-dynamic';

export default function Home() {
  return (
    <AuthGuard fallback={<FinTechLandingPage />}>
      <EnhancedDashboardV2 />
    </AuthGuard>
  );
}
