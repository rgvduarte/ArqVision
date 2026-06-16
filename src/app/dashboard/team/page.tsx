import { Icons } from "@/components/ui/Icon";

const members = [
  { name: "Rafael Duarte", email: "rgvduarte@gmail.com", role: "Owner", hue: 222 },
  { name: "Mara Lind", email: "mara@ateliernord.com", role: "Admin", hue: 158 },
  { name: "Tomas Reis", email: "tomas@formstudio.io", role: "Editor", hue: 28 },
  { name: "Client — Skyline", email: "review@skyline.dev", role: "Viewer", hue: 268 },
];

const roleCls: Record<string, string> = {
  Owner: "text-accent-soft border-accent/30 bg-accent/10",
  Admin: "text-signal-green border-signal-green/30 bg-signal-green/10",
  Editor: "text-signal-amber border-signal-amber/30 bg-signal-amber/10",
  Viewer: "text-white/60 border-white/15 bg-white/5",
};

export default function TeamPage() {
  return (
    <div className="px-5 py-6 sm:px-8 sm:py-8">
      <div className="flex items-end justify-between">
        <div>
          <p className="label">Workspace</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Team</h1>
        </div>
        <button className="btn-primary px-5 py-2.5">
          <Icons.users size={18} /> Invite
        </button>
      </div>

      <div className="mt-7 glass overflow-hidden rounded-2xl">
        {members.map((m, i) => (
          <div
            key={m.email}
            className={`flex items-center justify-between gap-4 px-5 py-4 ${i > 0 ? "border-t border-white/5" : ""}`}
          >
            <div className="flex items-center gap-3">
              <span
                className="grid h-10 w-10 place-items-center rounded-full text-sm font-semibold text-white"
                style={{ background: `linear-gradient(135deg, hsl(${m.hue} 60% 45%), hsl(${m.hue + 40} 55% 30%))` }}
              >
                {m.name.split(" ").map((n) => n[0]).join("")}
              </span>
              <div>
                <p className="text-sm font-medium">{m.name}</p>
                <p className="text-xs text-white/40">{m.email}</p>
              </div>
            </div>
            <span className={`rounded-full border px-3 py-1 text-xs font-medium ${roleCls[m.role]}`}>{m.role}</span>
          </div>
        ))}
      </div>

      <p className="mt-4 text-sm text-white/40">
        Roles: <span className="text-white/60">Owner</span> · <span className="text-white/60">Admin</span> ·{" "}
        <span className="text-white/60">Editor</span> · <span className="text-white/60">Viewer</span> — each with granular
        project permissions.
      </p>
    </div>
  );
}
