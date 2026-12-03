import FeaturedCard from "@/components/home/FeaturedCard";
import OverviewCard from "@/components/home/OverviewCard";
import QuickAccess from "@/components/home/QuickAccess";

export default function HomeIntro({ onOpen, overview }) {
  return (
    <div className="md:mt-6 md:grid md:grid-cols-2 md:items-stretch md:gap-6 lg:grid-cols-[1.15fr_1fr]">
      <FeaturedCard onOpen={onOpen} />
      <div className="min-w-0 md:flex md:flex-col">
        <OverviewCard items={overview} />
        <QuickAccess />
      </div>
    </div>
  );
}