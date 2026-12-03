import AssistantPanel from "@/components/AssistantPanel";
import BottomNav from "@/components/BottomNav";

export default function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-sand">
      <div className="relative mx-auto min-h-screen w-full max-w-[480px] bg-white pb-28 shadow-[0_0_120px_-50px_rgba(7,29,48,0.55)]">
        {children}
        <AssistantPanel />
        <BottomNav />
      </div>
    </div>
  );
}