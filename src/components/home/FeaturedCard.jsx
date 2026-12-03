import { ArrowRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { IMG } from "@/lib/media";

export default function FeaturedCard({ onOpen }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="relative mt-5 block w-full overflow-hidden rounded-[26px] bg-navy text-left shadow-card transition-transform duration-300 active:scale-[0.99] md:mt-0 md:h-full"
    >
      <div className="absolute inset-y-0 right-0 w-[60%]">
        <Image
          src={IMG.excavator}
          alt="Hydraulic excavator on a construction site"
          className="h-full w-full"
          fittingType="fill"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/70 to-navy/10" />
      </div>
      <div className="relative px-6 py-6 md:px-8 md:py-8">
        <p className="text-[9px] font-medium uppercase tracking-[0.22em] text-brand">Marketplace</p>
        <h2 className="mt-2 max-w-[190px] text-[21px] font-semibold leading-[1.2] text-white md:max-w-[280px] md:text-[28px]">
          Find Machinery Near You
        </h2>
        <p className="mt-2 max-w-[180px] text-[11.5px] font-light leading-relaxed text-white/60">
          The right equipment, wherever your project is.
        </p>
        <span className="mt-6 flex h-10 w-10 items-center justify-center rounded-full bg-white text-navy transition-transform">
          <ArrowRight className="h-4 w-4" strokeWidth={2.4} />
        </span>
      </div>
    </button>
  );
}