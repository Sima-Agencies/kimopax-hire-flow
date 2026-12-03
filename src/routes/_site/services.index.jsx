import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import TopBar from "@/components/TopBar";

export const Route = createFileRoute("/_site/services/")({
  head: () => ({
    meta: [
      { title: "Water, geotechnical and environmental services | Kimopax" },
      { name: "description", content: "Request borehole drilling, groundwater studies, geotechnical investigation, environmental compliance and civil engineering support." },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const page = await base44.entities.ServiceCategory.list({ sort: "order", limit: 20 });
        if (active) setServices(page?.items || []);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="pb-6">
      <div className="rounded-b-[30px] bg-navy px-5 pb-6 pt-6 md:px-8 md:pb-8">
        <TopBar light title="Kimopax services" subtitle="Specialist project support" onBack={() => navigate({ to: "/" })} />
        <h1 className="mt-4 text-[22px] font-semibold leading-tight text-white">Engineering & environmental solutions</h1>
        <p className="mt-1 text-[11px] font-light text-white/50">
          Scoped quotations from the Kimopax technical team.
        </p>
      </div>

      <div className="px-5 pt-5 md:px-8 md:pt-6">
        {loading && (
          <div className="flex justify-center py-10 text-ink/40">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        )}

        <div className="space-y-3 md:grid md:grid-cols-2 md:gap-5 md:space-y-0">
          {services.map((service) => (
            <Link
              key={service.id}
              to="/services/$slug"
              params={{ slug: service.slug }}
              className="group relative block h-[150px] overflow-hidden rounded-[22px] md:h-[220px]"
            >
              <Image
                src={service.image_url}
                alt={service.name}
                className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                fittingType="fill"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/70 to-transparent" />
              <div className="absolute inset-0 flex flex-col justify-end p-4">
                <p className="text-[14px] font-semibold text-white">{service.name}</p>
                <p className="mt-0.5 max-w-[85%] text-[10px] font-light leading-relaxed text-white/60">
                  {service.summary}
                </p>
                <span className="mt-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-navy">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-5 rounded-[22px] bg-sand px-4 py-4">
          <p className="text-[11.5px] font-semibold text-navy">Not sure which service you need?</p>
          <p className="mt-1 text-[10px] leading-relaxed text-ink/50">
            Describe the site to the project assistant and it will point you to the right investigation or quotation.
          </p>
        </div>
      </div>
    </div>
  );
}