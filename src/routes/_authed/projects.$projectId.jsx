import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2, MapPin, Plus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import StatusPill from "@/components/StatusPill";
import TopBar from "@/components/TopBar";
import EquipmentList from "@/components/project/EquipmentList";
import ProjectExpenditure from "@/components/project/ProjectExpenditure";
import ProjectStats from "@/components/project/ProjectStats";
import { formatZAR } from "@/lib/format";

export const Route = createFileRoute("/_authed/projects/$projectId")({
  head: () => ({ meta: [{ title: "Project dashboard | Kimopax" }] }),
  component: ProjectDetail,
});

const CLOSED = ["completed", "cancelled"];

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

  const live = bookings.filter((booking) => booking.status !== "cancelled");
  const active = live.filter((booking) => !CLOSED.includes(booking.status));
  const finished = live.filter((booking) => booking.status === "completed");
  const estimatedTotal = live.reduce((sum, booking) => sum + (Number(booking.total) || 0), 0);
  const onHireNow = active.reduce((sum, booking) => sum + (Number(booking.total) || 0), 0);

  return (
    <div className="pb-10 md:mx-auto md:max-w-6xl">
      <div className="rounded-b-[26px] bg-navy px-5 pb-6 pt-6 md:px-8">
        <TopBar light title="Project dashboard" subtitle={project.name} onBack={() => navigate({ to: "/projects" })} />
        <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-[20px] font-semibold text-white md:text-[26px]">{project.name}</h1>
            <p className="mt-1 flex items-center gap-1 text-[10.5px] text-white/50">
              <MapPin className="h-3 w-3" /> {project.address || project.province}
            </p>
          </div>
          <StatusPill status={project.status} />
        </div>
      </div>

      <div className="px-5 pt-4 md:px-8">
        <ProjectStats
          project={project}
          activeCount={active.length}
          estimatedTotal={estimatedTotal}
          bookingCount={live.length}
        />

        <div className="mt-4 grid gap-4 md:grid-cols-[1.5fr_1fr] md:items-start">
          <div>
            {project.description && (
              <p className="rounded-2xl bg-sand px-4 py-3 text-[10.5px] leading-relaxed text-ink/55">
                {project.description}
              </p>
            )}

            <EquipmentList
              title="Active equipment"
              bookings={active}
              emptyText="No machinery active on this project right now. Choose a machine and link it to this project at checkout."
              action={
                <Link
                  to="/machinery"
                  className="flex items-center gap-1 rounded-full bg-mist px-2.5 py-1 text-[9.5px] font-medium text-navy"
                >
                  <Plus className="h-3 w-3" /> Add
                </Link>
              }
            />

            {finished.length > 0 && (
              <EquipmentList
                title="Completed hire"
                bookings={finished}
                emptyText="No completed hire on this project yet."
              />
            )}
          </div>

          <div>
            <ProjectExpenditure bookings={live} />
            <div className="mt-3 rounded-[22px] bg-mist/60 px-4 py-3">
              <p className="text-[9px] uppercase tracking-wider text-ink/40">Committed on active hire</p>
              <p className="mt-1 text-[15px] font-semibold text-navy">{formatZAR(onHireNow)}</p>
              <p className="text-[9.5px] text-ink/45">
                {active.length} active booking{active.length === 1 ? "" : "s"} still running or awaiting supplier
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}