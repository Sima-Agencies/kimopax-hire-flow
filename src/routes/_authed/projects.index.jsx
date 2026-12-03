import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronRight, FolderPlus, Loader2, MapPin } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import StatusPill from "@/components/StatusPill";
import TopBar from "@/components/TopBar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { LOCATION_PRESETS } from "@/hooks/useSiteLocation";

export const Route = createFileRoute("/_authed/projects/")({
  head: () => ({ meta: [{ title: "My projects | Kimopax" }] }),
  component: ProjectsPage,
});

function ProjectsPage() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", address: "", description: "", preset: LOCATION_PRESETS[0].label });

  const load = async () => {
    const page = await base44.entities.Project.list({ sort: "-created_date", limit: 50 });
    setProjects(page?.items || []);
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const page = await base44.entities.Project.list({ sort: "-created_date", limit: 50 });
        if (active) setProjects(page?.items || []);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const create = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      const preset = LOCATION_PRESETS.find((item) => item.label === form.preset) || LOCATION_PRESETS[0];
      await base44.entities.Project.create({
        name: form.name,
        address: form.address || preset.label,
        province: preset.province,
        lat: preset.lat,
        lng: preset.lng,
        description: form.description,
        status: "planning",
        is_demo: false,
      });
      await load();
      setOpen(false);
      setForm({ name: "", address: "", description: "", preset: LOCATION_PRESETS[0].label });
      toast("Project created");
    } catch {
      toast("The project could not be created");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pb-6">
      <div className="rounded-b-[26px] bg-navy px-5 pb-5 pt-6">
        <TopBar
          light
          title="Projects"
          subtitle="Sites and rental spend"
          onBack={() => navigate({ to: "/profile" })}
          right={
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="New project"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white"
            >
              <FolderPlus className="h-4 w-4" />
            </button>
          }
        />
      </div>

      <div className="px-5 pt-5">
        {loading && (
          <div className="flex justify-center py-10 text-ink/40">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        )}

        {!loading && projects.length === 0 && (
          <div className="rounded-[22px] bg-sand px-5 py-10 text-center">
            <p className="text-[13px] font-semibold text-navy">No projects yet</p>
            <p className="mt-1 text-[10.5px] text-ink/50">
              Group your machinery bookings and site details per project.
            </p>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="mt-4 rounded-full bg-navy px-4 py-2 text-[11px] font-medium text-white"
            >
              Create a project
            </button>
          </div>
        )}

        <div className="space-y-2.5 md:grid md:grid-cols-2 md:gap-4 md:space-y-0">
          {projects.map((project) => (
            <Link
              key={project.id}
              to="/projects/$projectId"
              params={{ projectId: project.id }}
              className="flex items-center gap-3 rounded-[20px] border border-black/[0.04] bg-white p-3.5 shadow-soft"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-mist text-navy">
                <MapPin className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-[12px] font-semibold text-navy">{project.name}</p>
                  <StatusPill status={project.status} />
                </div>
                <p className="truncate text-[9.5px] text-ink/45">
                  {project.address || project.province || "Location not set"}
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-ink/25" />
            </Link>
          ))}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[420px] rounded-[26px] border-0 p-5">
          <DialogHeader className="text-left">
            <DialogTitle className="text-[16px] font-semibold text-navy">New project</DialogTitle>
          </DialogHeader>
          <div className="space-y-2.5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/40">Project name</p>
              <input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Polokwane residential development"
                className="mt-1.5 h-11 w-full rounded-xl border border-black/10 px-3 text-[12px] text-navy outline-none"
              />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/40">Nearest town</p>
              <select
                value={form.preset}
                onChange={(event) => setForm({ ...form, preset: event.target.value })}
                className="mt-1.5 h-11 w-full rounded-xl border border-black/10 bg-white px-3 text-[12px] text-navy"
              >
                {LOCATION_PRESETS.map((preset) => (
                  <option key={preset.label} value={preset.label}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/40">Site address</p>
              <input
                value={form.address}
                onChange={(event) => setForm({ ...form, address: event.target.value })}
                placeholder="Farm or street address"
                className="mt-1.5 h-11 w-full rounded-xl border border-black/10 px-3 text-[12px] text-navy outline-none"
              />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/40">Notes</p>
              <textarea
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                rows={2}
                className="mt-1.5 w-full rounded-xl border border-black/10 px-3 py-2.5 text-[12px] text-navy outline-none"
              />
            </div>
            <button
              type="button"
              onClick={create}
              disabled={saving || !form.name.trim()}
              className="w-full rounded-full bg-navy py-3 text-[12px] font-semibold text-white disabled:opacity-50"
            >
              {saving ? "Creating" : "Create project"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}