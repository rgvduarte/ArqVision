import { Icons } from "@/components/ui/Icon";
import { PROJECTS } from "@/lib/mock-data";

const rooms = [
  { name: "Living Room", pct: 92 },
  { name: "Master Suite", pct: 74 },
  { name: "Kitchen", pct: 61 },
  { name: "Bedroom 1", pct: 38 },
  { name: "Bathroom", pct: 22 },
];

export default function AnalyticsPage() {
  const totalViews = PROJECTS.reduce((a, p) => a + p.analytics.views, 0);
  const vr = PROJECTS.reduce((a, p) => a + p.analytics.vrSessions, 0);

  const cards = [
    { label: "Total views", value: totalViews.toLocaleString(), icon: Icons.chart },
    { label: "Avg. session", value: "6m 24s", icon: Icons.info },
    { label: "VR sessions", value: vr.toString(), icon: Icons.vr },
    { label: "Shared links", value: "142", icon: Icons.arrow },
  ];

  return (
    <div className="px-5 py-6 sm:px-8 sm:py-8">
      <p className="label">Insights</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Analytics</h1>

      <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="glass rounded-2xl p-5">
            <c.icon size={20} className="text-accent-soft" />
            <p className="mt-3 text-2xl font-semibold tracking-tight">{c.value}</p>
            <p className="mt-0.5 text-xs text-white/45">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="glass rounded-2xl p-6">
          <h2 className="font-semibold">Most visited rooms</h2>
          <div className="mt-5 space-y-4">
            {rooms.map((r) => (
              <div key={r.name}>
                <div className="flex justify-between text-sm">
                  <span className="text-white/70">{r.name}</span>
                  <span className="text-white/40">{r.pct}%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-gradient-to-r from-accent-deep to-accent" style={{ width: `${r.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass rounded-2xl p-6">
          <h2 className="font-semibold">Engagement by project</h2>
          <div className="mt-5 space-y-3">
            {PROJECTS.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3">
                <div>
                  <p className="text-sm font-medium">{p.name}</p>
                  <p className="text-xs text-white/40">{p.analytics.avgSessionMin}m avg session</p>
                </div>
                <span className="font-mono text-sm text-accent-soft">{p.analytics.views.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
