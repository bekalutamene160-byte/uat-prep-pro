// Small SVG charts drawn from the student's real answers. No chart library needed.

type Day = { date: string; count: number; correct: number };
type Subject = { id: string; name: string; accuracy: number | null; answered: number; total: number };

const card = "rounded-3xl border border-slate-800 bg-slate-900/60 p-6";
const Empty = () => <p className="py-10 text-center text-sm text-slate-500">Answer some questions to fill this chart.</p>;

export function Donut({ correct, wrong, total }: { correct: number; wrong: number; total: number }) {
  const parts = [["Correct", correct, "#10b981"], ["Wrong", wrong, "#f43f5e"], ["Not answered", Math.max(0, total - correct - wrong), "#334155"]] as const;
  const sum = parts.reduce((n, p) => n + p[1], 0) || 1;
  const share = (value: number) => (value / sum) * 100;
  return (
    <div className={card}>
      <h2 className="font-black text-white">Question bank coverage</h2>
      <div className="mt-4 flex items-center gap-6">
        <svg viewBox="0 0 42 42" className="h-36 w-36 shrink-0 -rotate-90" role="img" aria-label={`${correct} correct, ${wrong} wrong of ${total}`}>
          {parts.map(([name, value, color], i) => {
            const before = parts.slice(0, i).reduce((n, p) => n + share(p[1]), 0);
            return <circle key={name} cx="21" cy="21" r="15.915" fill="none" stroke={color} strokeWidth="6" strokeDasharray={`${share(value)} ${100 - share(value)}`} strokeDashoffset={-before} />;
          })}
        </svg>
        <ul className="space-y-2 text-sm text-slate-300">
          {parts.map(([name, value, color]) => <li key={name} className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ background: color }} />{name}: <b className="text-white">{value}</b></li>)}
        </ul>
      </div>
    </div>
  );
}

export function Radar({ subjects }: { subjects: Subject[] }) {
  const n = subjects.length;
  const point = (i: number, value: number) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [150 + Math.cos(angle) * value, 120 + Math.sin(angle) * value];
  };
  const shape = (value: (s: Subject) => number) => subjects.map((s, i) => point(i, value(s)).join(",")).join(" ");
  return (
    <div className={card}>
      <h2 className="font-black text-white">Skill map (accuracy by subject)</h2>
      {n < 3 || subjects.every((s) => !s.answered) ? <Empty /> : (
        <svg viewBox="0 0 300 240" className="mx-auto mt-2 w-full max-w-sm" role="img" aria-label={subjects.map((s) => `${s.name} ${s.accuracy ?? 0}%`).join(", ")}>
          {[22, 44, 66, 88].map((r) => <polygon key={r} points={shape(() => r)} fill="none" stroke="#1e293b" />)}
          {subjects.map((s, i) => <line key={s.id} x1="150" y1="120" x2={point(i, 88)[0]} y2={point(i, 88)[1]} stroke="#1e293b" />)}
          <polygon points={shape((s) => ((s.accuracy ?? 0) / 100) * 88)} fill="rgba(168,85,247,.35)" stroke="#a855f7" strokeWidth="2" />
          {subjects.map((s, i) => {
            const [x, y] = point(i, 104);
            return <text key={s.id} x={x} y={y} textAnchor="middle" fill="#cbd5e1" fontSize="10">{s.name.split(" ")[0]} {s.accuracy ?? 0}%</text>;
          })}
        </svg>
      )}
    </div>
  );
}

export function Activity({ days }: { days: Day[] }) {
  const peak = Math.max(1, ...days.map((d) => d.count));
  const active = days.map((d, i) => ({ ...d, i })).filter((d) => d.count);
  const at = (d: { i: number; count: number; correct: number }) => [d.i * 30 + 15, 140 - (d.correct / d.count) * 120] as const;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className={card}>
        <h2 className="font-black text-white">Last 14 days</h2>
        <p className="text-xs text-slate-500">Green is correct, red is wrong (latest attempt of each question).</p>
        {!active.length ? <Empty /> : (
          <svg viewBox="0 0 420 160" className="mt-4 w-full" role="img" aria-label="Questions answered per day">
            {days.map((d, i) => {
              const right = (d.correct / peak) * 130;
              const wrong = ((d.count - d.correct) / peak) * 130;
              return (
                <g key={d.date}>
                  <title>{`${d.date}: ${d.correct} correct, ${d.count - d.correct} wrong`}</title>
                  <rect x={i * 30 + 5} y={140 - right} width="20" height={right} fill="#10b981" />
                  <rect x={i * 30 + 5} y={140 - right - wrong} width="20" height={wrong} fill="#f43f5e" />
                  <text x={i * 30 + 15} y="155" textAnchor="middle" fontSize="9" fill="#64748b">{d.date.slice(8)}</text>
                </g>
              );
            })}
          </svg>
        )}
      </div>
      <div className={card}>
        <h2 className="font-black text-white">Accuracy trend</h2>
        <p className="text-xs text-slate-500">Percent correct on the days you practised.</p>
        {!active.length ? <Empty /> : (
          <svg viewBox="0 0 420 160" className="mt-4 w-full" role="img" aria-label="Daily accuracy">
            {[0, 50, 100].map((v) => <g key={v}><line x1="0" x2="420" y1={140 - v * 1.2} y2={140 - v * 1.2} stroke="#1e293b" /><text x="0" y={136 - v * 1.2} fontSize="9" fill="#64748b">{v}%</text></g>)}
            <polyline points={active.map((d) => at(d).join(",")).join(" ")} fill="none" stroke="#a855f7" strokeWidth="3" />
            {active.map((d) => <circle key={d.date} cx={at(d)[0]} cy={at(d)[1]} r="4" fill="#c084fc"><title>{`${d.date}: ${Math.round((d.correct / d.count) * 100)}%`}</title></circle>)}
          </svg>
        )}
      </div>
    </div>
  );
}
