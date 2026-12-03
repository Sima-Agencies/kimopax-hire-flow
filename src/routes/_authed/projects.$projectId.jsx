import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2, MapPin, Plus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import StatusPill from "@/components/StatusPill";
import TopBar from "@/components/TopBar";
import { formatDate, formatZAR } from "@/lib/format";

export const Route = createFileRoute("/_authed/projects/$projectId")({
  head: () => ({ meta: [{ title: "Project | Kimopax" }] }),
  component: ProjectDetail,
});

function ProjectDetail() {
  const { projectId } = Route.useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const record = await base44.entities.Project.get(projectId);
        const linked = await base44.entities.Booking.filter({ project_id: projectId });
        if (!active) return;
        setProject(record);
        setBookings(linked || []);
      } catch {
        if (active) setProject(null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [projectId]);

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center text-ink/40">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="px-5 pt-20 text-center">
        <p className="text-[14px] font-semibold text-navy">Project not found</p>
        <Link to="/projects" className="mt-3 inline-block rounded-full bg-navy px-4 py-2 text-[11px] text-white">
          All projects
        </Link>
      </div>
    );
  }

  const spend = bookings.reduce((sum, booking) => sum + (Number(booking.total) || 0), 0);
  const upcoming = bookings
    .filter((booking) => !["completed", "cancelled"].includes(booking.status))
    .reduce((sum, booking) => sum + (Number(booking.total) || 0), 0);

  return (
    <div className="pb-6 md:mx-auto md:max-w-4xl">
      <div className="rounded-b-[26px] bg-navy px-5 pb-6 pt-6">
        <TopBar light title="Project" subtitle={project.name} onBack={() => navigate({ to: "/projects" })} />
        <h1 className="mt-4 text-[20px] font-semibold text-white">{project.name}</h1>
        <p className="mt-1 flex items-center gap-1 text-[10.5px] text-white/50">
          <MapPin className="h-3 w-3" /> {project.address || project.province}
        </p>
        <div className="mt-4 flex gap-2">
          <div className="flex-1 rounded-2xl bg-white/10 px-3 py-2.5">
            <p className="text-[8.5px] uppercase tracking-wider text-white/40">Spend to date</p>
            <p className="text-[14px] font-semibold text-white">{formatZAR(spend)}</p>
          </div>
          <div className="flex-1 rounded-2xl bg-white/10 px-3 py-2.5">
            <p className="text-[8.5px] uppercase tracking-wider text-white/40">Committed</p>
            <p className="text-[14px] font-semibold text-white">{formatZAR(upcoming)}</p>
          </div>
        </div>
      </div>

      <div className="px-5 pt-4">
        {project.description && (
          <p className="rounded-2xl bg-sand px-4 py-3 text-[10.5px] leading-relaxed text-ink/55">
            {project.description}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between">
          <p className="text-[12.5px] font-semibold text-navy">Machinery on this project</p>
          <Link
            to="/machinery"
            className="flex items-center gap-1 rounded-full bg-mist px-2.5 py-1 text-[9.5px] font-medium text-navy"
          >
            <Plus className="h-3 w-3" /> Add
          </Link>
        </div>

        {bookings.length === 0 ? (
          <p className="mt-2 rounded-2xl bg-sand px-4 py-5 text-center text-[10.5px] text-ink/45">
            No machinery booked for this project yet. Choose a machine and link it to this project at checkout.
          </p>
        ) : (
          <div className="mt-2 space-y-2">
            {bookings.map((booking) => (
              <Link
                key={booking.id}
                to="/bookings/$bookingId"
                params={{ bookingId: booking.id }}
                className="flex items-center gap-3 rounded-[18px] border border-black/5 p-2.5"
              >
                <Image
                  src={booking.machinery_image}
                  alt={booking.machinery_name}
                  className="h-[54px] w-[64px] rounded-xl"
                  fittingType="fill"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[11.5px] font-semibold text-navy">{booking.machinery_name}</p>
                    <StatusPill status={booking.status} />
                  </div>
                  <p className="truncate text-[9.5px] text-ink/45">
                    {formatDate(booking.start_date)} · {booking.hours}h · {formatZAR(booking.total)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}