import AssistantPanel from "@/components/AssistantPanel";
import BottomNav from "@/components/BottomNav";
import DesktopNav from "@/components/DesktopNav";

export default function AppShell({ children }) {
  return (
    <div className="min-h-screen w-full bg-white">
      <div className="relative min-h-screen w-full bg-white pb-28 md:pb-12">
        <DesktopNav />
        <main>{children}</main>
        <AssistantPanel />
        <BottomNav />
      </div>
    </div>
  );
}