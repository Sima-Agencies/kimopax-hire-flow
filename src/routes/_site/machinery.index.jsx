import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { List, Loader2, Map as MapIcon, Search, SlidersHorizontal, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import TopBar from "@/components/TopBar";
import { formatZAR } from "@/lib/format";
import { matchesQuery, withDistance } from "@/lib/geo";
import { useSiteLocation } from "@/hooks/useSiteLocation";

const SupplierMap = lazy(() => import("@/components/machinery/SupplierMap"));

export const Route = createFileRoute("/_site/machinery/")({
  head: () => ({
    meta: [
      { title: "Machinery hire across South Africa | Kimopax" },
      { name: "description", content: "Search excavators, drilling rigs, TLBs, cranes and compaction equipment available from suppliers near your project." },
    ],
  }),
  component: MachineryPage,
});

const SORTS = [
  { value: "nearest", label: "Nearest first" },
  { value: "cheapest", label: "Lowest rate" },
  { value: "rating", label: "Top rated" },
];

function MachineryPage() {
  const navigate = useNavigate();
  const { location } = useSiteLocation();
  const [machines, setMachines] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [view, setView] = useState("list");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [category, setCategory] = useState("");
  const [maxRate, setMaxRate] = useState(2500);
  const [sort, setSort] = useState("nearest");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [machinePage, categoryPage] = await Promise.all([
          base44.entities.Machinery.list({ sort: "-rating", limit: 100 }),
          base44.entities.MachineryCategory.list({ sort: "order", limit: 20 }),
        ]);
        if (!active) return;
        setMachines(machinePage?.items || []);
        setCategories(categoryPage?.items || []);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const results = useMemo(() => {
    const withDistances = machines.map((machine) => withDistance(machine, location));
    const filtered = withDistances.filter((machine) => {
      if (category && machine.category !== category) return false;
      if (Number(machine.hourly_rate) > maxRate) return false;
      return matchesQuery(machine, query);
    });
    if (sort === "cheapest") return [...filtered].sort((a, b) => a.hourly_rate - b.hourly_rate);
    if (sort === "rating") return [...filtered].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    return [...filtered].sort((a, b) => a.distance_km - b.distance_km);
  }, [machines, location, category, maxRate, query, sort]);

  const browsing = !query && !category && maxRate >= 2500;
  const filtersActive = Boolean(category) || maxRate < 2500 || sort !== "nearest";

  return (
    <div className="pb-4">
      <div className="rounded-b-[30px] bg-navy px-5 pb-6 pt-6 md:px-8 md:pb-8">
        <TopBar light title="Marketplace" subtitle="Nationwide machinery hire" onBack={() => navigate({ to: "/" })} />
        <h1 className="mt-4 text-[22px] font-semibold leading-tight text-white">Find the Right Machinery</h1>
        <p className="mt-1 text-[11px] font-light text-white/50">
          Vetted suppliers, transparent rates, delivery to your site.
        </p>

        <div className="mt-4 flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Excavator near me, TLB available tomorrow"
              className="h-12 w-full rounded-full bg-white pl-11 pr-4 text-[12px] text-navy outline-none placeholder:text-ink/35"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            aria-label="Filters"
            className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-colors ${
              filtersActive ? "bg-white text-navy" : "bg-brand text-white"
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            {filtersActive && <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-brick" />}
          </button>
        </div>
      </div>

      <div className="px-5 md:px-8">
        {browsing && categories.length > 0 && (
          <CategoryGrid categories={categories} onSelect={setCategory} />
        )}

        <div className="mt-6 flex items-center justify-between">
          <div>
            <p className="text-[13px] font-semibold text-navy">
              {loading ? "Loading machinery" : `${results.length} machine${results.length === 1 ? "" : "s"}`}
            </p>
            <p className="text-[10px] text-ink/40">Delivered near {location.label.split(",")[0]}</p>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-sand p-1">
            <button
              type="button"
              onClick={() => setView("list")}
              className={`flex h-7 w-7 items-center justify-center rounded-full ${view === "list" ? "bg-white text-navy shadow-soft" : "text-ink/40"}`}
              aria-label="List view"
            >
              <List className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setView("map")}
              className={`flex h-7 w-7 items-center justify-center rounded-full ${view === "map" ? "bg-white text-navy shadow-soft" : "text-ink/40"}`}
              aria-label="Map view"
            >
              <MapIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {loading && (
          <div className="mt-10 flex flex-col items-center gap-2 text-ink/40">
            <Loader2 className="h-5 w-5 animate-spin" />
            <p className="text-[11px]">Loading the catalogue</p>
          </div>
        )}

        {!loading && results.length === 0 && (
          <div className="mt-8 rounded-3xl bg-sand px-5 py-8 text-center">
            <p className="text-[13px] font-semibold text-navy">No machinery matches that search</p>
            <p className="mt-1 text-[11px] text-ink/50">Try a broader term, or request a quotation from the Kimopax team.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("");
                setMaxRate(2500);
              }}
              className="mt-4 rounded-full bg-navy px-4 py-2 text-[11px] font-medium text-white"
            >
              Reset filters
            </button>
          </div>
        )}

        {!loading && view === "map" && results.length > 0 && (
          <div className="mt-3">
            <ClientOnly fallback={<div className="h-[320px] rounded-[24px] bg-sand" />}>
              <Suspense fallback={<div className="h-[320px] rounded-[24px] bg-sand" />}>
                <SupplierMap
                  center={location}
                  markers={results.map((machine) => ({
                    id: machine.id,
                    lat: machine.lat,
                    lng: machine.lng,
                    label: `${machine.name} — ${formatZAR(machine.hourly_rate)}/hr`,
                  }))}
                />
              </Suspense>
            </ClientOnly>
            <p className="mt-2 text-[9.5px] leading-relaxed text-ink/40">
              Depot locations. Road distance and delivery estimates are provisional until the supplier confirms routing.
            </p>
          </div>
        )}

        <div className="mt-3 space-y-2.5 md:grid md:grid-cols-2 md:gap-4 md:space-y-0 xl:grid-cols-3">
          {(view === "list" ? results : results).map((machine) => (
            <Link
              key={machine.id}
              to="/machinery/$machineryId"
              params={{ machineryId: machine.id }}
              className="flex min-w-0 gap-3 rounded-[20px] border border-black/[0.04] bg-white p-2.5 shadow-soft transition-transform active:scale-[0.99] md:p-3"
            >
              <Image
                src={machine.image_url}
                alt={machine.name}
                className="h-[78px] w-[88px] shrink-0 rounded-2xl"
                fittingType="fill"
              />
              <div className="min-w-0 flex-1 py-0.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-[12.5px] font-semibold text-navy">{machine.name}</p>
                  <span className="shrink-0 rounded-full bg-mist px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-wide text-navy">
                    {machine.province?.slice(0, 3)}
                  </span>
                </div>
                <p className="truncate text-[10px] text-ink/45">
                  {machine.supplier_name} · {machine.depot_label}
                </p>
                <div className="mt-1.5 flex items-center justify-between">
                  <p className="text-[12px] font-semibold text-brand">
                    {formatZAR(machine.hourly_rate)}
                    <span className="text-[9px] font-normal text-ink/40">/hr</span>
                  </p>
                  <p className="text-[9.5px] text-ink/45">
                    {machine.distance_km} km · {machine.eta_minutes} min
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <FilterSheet
        open={filtersOpen}
        onOpenChange={setFiltersOpen}
        categories={categories}
        category={category}
        setCategory={setCategory}
        maxRate={maxRate}
        setMaxRate={setMaxRate}
        sort={sort}
        setSort={setSort}
        onReset={() => {
          setCategory("");
          setMaxRate(2500);
          setSort("nearest");
        }}
      />
    </div>
  );
}

function CategoryGrid({ categories, onSelect }) {
  const primary = categories[0];
  const rest = categories.slice(1, 5);
  return (
    <div className="mt-5 md:grid md:grid-cols-2 md:gap-x-4">
      <div className="flex items-center justify-between md:col-span-2">
        <p className="text-[13px] font-semibold text-navy">Browse by category</p>
        <span className="text-[10px] text-ink/40">{categories.length} categories</span>
      </div>

      {primary && (
        <button
          type="button"
          onClick={() => onSelect(primary.name)}
          className="relative mt-3 block h-[150px] w-full overflow-hidden rounded-[22px] text-left md:h-[234px]"
        >
          <Image src={primary.image_url} alt={primary.name} className="h-full w-full" fittingType="fill" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4">
            <div>
              <p className="text-[14px] font-semibold text-white">{primary.name}</p>
              <p className="text-[10px] text-white/60">{primary.blurb}</p>
            </div>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-navy">
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </span>
          </div>
        </button>
      )}

      <div className="mt-2.5 grid grid-cols-2 gap-2.5 md:mt-3">
        {rest.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.name)}
            className="relative block h-[112px] overflow-hidden rounded-[20px] text-left"
          >
            <Image src={item.image_url} alt={item.name} className="h-full w-full" fittingType="fill" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/25 to-transparent" />
            <p className="absolute inset-x-0 bottom-0 p-3 text-[11px] font-semibold leading-tight text-white">
              {item.name}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}

function FilterSheet({
  open,
  onOpenChange,
  categories,
  category,
  setCategory,
  maxRate,
  setMaxRate,
  sort,
  setSort,
  onReset,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[420px] rounded-[26px] border-0 p-5">
        <DialogHeader className="text-left">
          <DialogTitle className="text-[16px] font-semibold text-navy">Filter machinery</DialogTitle>
        </DialogHeader>

        <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/40">Category</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategory("")}
            className={`rounded-full px-3 py-1.5 text-[10.5px] font-medium ${!category ? "bg-navy text-white" : "bg-sand text-ink/60"}`}
          >
            All
          </button>
          {categories.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCategory(item.name)}
              className={`rounded-full px-3 py-1.5 text-[10.5px] font-medium ${
                category === item.name ? "bg-navy text-white" : "bg-sand text-ink/60"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/40">Maximum hourly rate</p>
            <p className="text-[11px] font-semibold text-navy">{formatZAR(maxRate)}</p>
          </div>
          <input
            type="range"
            min={150}
            max={2500}
            step={50}
            value={maxRate}
            onChange={(event) => setMaxRate(Number(event.target.value))}
            className="mt-2 w-full accent-[#249BC5]"
          />
        </div>

        <div className="mt-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/40">Sort by</p>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {SORTS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setSort(option.value)}
                className={`rounded-xl px-2 py-2 text-[10px] font-medium ${
                  sort === option.value ? "bg-navy text-white" : "bg-sand text-ink/60"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onReset}
            className="flex-1 rounded-full border border-black/10 py-2.5 text-[11px] font-medium text-ink/60"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="flex-1 rounded-full bg-navy py-2.5 text-[11px] font-semibold text-white"
          >
            Show results
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}