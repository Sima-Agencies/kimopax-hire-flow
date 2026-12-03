import { LocateFixed, MapPin } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { LOCATION_PRESETS } from "@/hooks/useSiteLocation";

export default function LocationPicker({ open, onOpenChange, current, onSelect }) {
  const useCurrentPosition = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        onSelect({
          label: "My current location",
          province: current?.province || "Gauteng",
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        onOpenChange(false);
      },
      () => onOpenChange(false),
      { timeout: 8000 }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[420px] rounded-[26px] border-0 p-5">
        <DialogHeader className="text-left">
          <DialogTitle className="text-[16px] font-semibold text-navy">Delivery location</DialogTitle>
          <p className="text-[11px] font-light text-ink/50">
            Delivery costs and travel times are calculated from this site.
          </p>
        </DialogHeader>

        <button
          type="button"
          onClick={useCurrentPosition}
          className="mt-2 flex w-full items-center gap-3 rounded-2xl bg-navy px-4 py-3 text-left text-white"
        >
          <LocateFixed className="h-4 w-4" />
          <span className="text-[12px] font-medium">Use my current location</span>
        </button>

        <div className="mt-3 max-h-[300px] space-y-1 overflow-y-auto pr-1">
          {LOCATION_PRESETS.map((preset) => {
            const active = preset.label === current?.label;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  onSelect(preset);
                  onOpenChange(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                  active ? "bg-mist text-navy" : "text-ink/70 hover:bg-sand"
                }`}
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-brand" />
                <span className="text-[12px] font-medium">{preset.label}</span>
              </button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}