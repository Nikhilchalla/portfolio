import { useEffect, useRef, useState } from "react";
import { getPageViews } from "@/lib/page-views";
import { Briefcase, ExternalLink, FileText, Folder, FolderOpen, GitMerge, Linkedin, Mail, MapPin, Moon, Siren, Sun } from "lucide-react";

const work = [
  {
    place: "Tech Mahindra",
    role: "Software Engineer, DevOps & Cloud",
    when: "2024 — now",
    where: "Hyderabad",
    now: true,
    detail: "Infrastructure, pipelines, and the parts of a system that have to stay up after the deploy.",
  },
  {
    place: "Mintair",
    role: "Business Developer",
    when: "2024 — 2026",
    where: "Remote",
    now: false,
    detail: "Partnerships and product growth, alongside the unglamorous fixes that actually move a number.",
  },
  {
    place: "Avalanche Team1 India",
    role: "Collaborator",
    when: "2025 — now",
    where: "Hyderabad",
    now: true,
    detail: "BuilderHub meetups, workshops, and the occasional hackathon.",
  },
];

const projects = [
  {
    title: "OpsPulse",
    year: "2026",
    kicker: "Monitoring",
    blurb: "A live service monitor. Health, incidents, and alerts in one workspace, so you see what is down before someone has to say it.",
    stack: ["HTTP checks", "Incidents", "Alerts", "Uptime"],
    github: null as string | null,
    live: "https://opspulse.nikhilchalla.com",
    image: "/projects/opspulse.png",
  },
  {
    title: "Observability stack",
    year: "2026",
    kicker: "Cluster",
    blurb: "Prometheus, Grafana, and Alertmanager so a cluster can say it is unhappy before users do.",
    stack: ["Kubernetes", "Prometheus", "Grafana"],
    github: "https://github.com/Nikhilchalla",
    live: null as string | null,
    image: "/projects/observability.png",
  },
];

const stackRows = [
  { label: "Languages & Scripting", items: ["Python", "Bash Scripting", "JavaScript", "SQL", "Java"] },
  { label: "DevOps & IaC", items: ["Docker", "Kubernetes", "Terraform", "Ansible", "Jenkins", "GitHub Actions", "Git"] },
  { label: "Cloud Platforms", items: ["AWS", "EC2", "S3", "VPC", "IAM", "Lambda", "CloudWatch", "EKS", "GCP", "Azure"] },
  { label: "Development & Databases", items: ["FastAPI", "Node.js", "REST APIs", "PostgreSQL", "MySQL", "MongoDB"] },
  { label: "Tools & Infrastructure", items: ["Grafana", "Prometheus", "Nginx", "Linux", "Git", "Postman"] },
  { label: "AI", items: ["Claude", "Codex", "Grok"] },
];

type Contribution = { date: string; count: number; level: number };
type Merge = { title: string; url: string; date: string };

function streaks(days: Contribution[]) {
  let best = 0;
  let run = 0;
  for (const day of days) {
    if (day.count > 0) {
      run += 1;
      if (run > best) best = run;
    } else run = 0;
  }
  let current = 0;
  for (let i = days.length - 1; i >= 0; i -= 1) {
    if (days[i].count > 0) current += 1;
    else if (i === days.length - 1) continue;
    else break;
  }
  return { current, best };
}

function GithubGraph() {
  const [days, setDays] = useState<Contribution[] | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [merges, setMerges] = useState<Record<string, Merge[]>>({});
  const [tip, setTip] = useState<{ x: number; y: number; day: Contribution; merges: Merge[] } | null>(null);

  useEffect(() => {
    let ignore = false;
    fetch("https://github-contributions-api.jogruber.de/v4/Nikhilchalla?y=last")
      .then((response) => {
        if (!response.ok) throw new Error("contributions");
        return response.json();
      })
      .then((data: { total?: { lastYear?: number }; contributions?: Contribution[] }) => {
        if (ignore) return;
        setDays(data.contributions ?? []);
        setTotal(data.total?.lastYear ?? 0);
      })
      .catch(() => {
        if (!ignore) setDays([]);
      });

    fetch("https://api.github.com/search/issues?q=author:Nikhilchalla+is:pr+is:merged&per_page=100&sort=updated", {
      headers: { Accept: "application/vnd.github+json" },
    })
      .then((response) => (response.ok ? response.json() : null))
      .then(
        (data: { items?: Array<{ title: string; pull_request?: { html_url?: string; merged_at?: string } }> } | null) => {
          if (ignore || !data?.items) return;
          const byDay: Record<string, Merge[]> = {};
          for (const item of data.items) {
            const mergedAt = item.pull_request?.merged_at;
            const url = item.pull_request?.html_url;
            if (!mergedAt || !url) continue;
            const date = mergedAt.slice(0, 10);
            byDay[date] = [...(byDay[date] ?? []), { title: item.title, url, date }];
          }
          setMerges(byDay);
        },
      )
      .catch(() => undefined);

    return () => {
      ignore = true;
    };
  }, []);

  const weeks = (() => {
    if (!days?.length) return [];
    const start = new Date(`${days[0].date}T00:00:00`);
    const padded: Array<Contribution | null> = [...Array(start.getDay()).fill(null), ...days];
    const columns: Array<Array<Contribution | null>> = [];
    for (let index = 0; index < padded.length; index += 7) columns.push(padded.slice(index, index + 7));
    return columns;
  })();

  const stats = days?.length ? streaks(days) : null;
  const mergeCount = Object.values(merges).reduce((sum, list) => sum + list.length, 0);
  const levelClass = ["bg-neutral-200", "bg-sky-300", "bg-sky-500", "bg-sky-700", "bg-sky-900"] as const;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  return (
    <section id="github" className="mt-6 scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-display text-3xl text-fg">GitHub</h2>
        <a href="https://github.com/Nikhilchalla" target="_blank" rel="noreferrer" className="text-sm text-muted hover:text-fg">
          @Nikhilchalla
        </a>
      </div>
      <p className="mt-3 text-sm text-muted">
        {total === null
          ? "Loading contributions…"
          : days?.length
            ? `${total?.toLocaleString()} contributions in the last year`
            : "Contributions could not be loaded."}
        {stats ? ` · ${stats.current} day streak · best ${stats.best}` : ""}
        {mergeCount ? ` · ${mergeCount} merged pull request${mergeCount === 1 ? "" : "s"}` : ""}
      </p>
      <div className="mt-5 max-w-full min-w-0 overflow-x-auto overscroll-x-contain rounded-3xl border border-border bg-surface p-4">
        <div className="flex w-max gap-1 pb-2">
          {weeks.map((week, weekIndex) => {
            const first = week.find((day) => day);
            const showMonth = first ? new Date(`${first.date}T00:00:00`).getDate() <= 7 : false;
            return (
              <div key={weekIndex} className="w-5 text-[10px] text-faint">
                {showMonth && first ? months[new Date(`${first.date}T00:00:00`).getMonth()] : ""}
              </div>
            );
          })}
        </div>
        <div className="flex w-max gap-1">
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="flex flex-col gap-1">
              {week.map((day, dayIndex) => {
                const dayMerges = day ? (merges[day.date] ?? []) : [];
                const merged = dayMerges.length > 0;
                const ink = !day || merged || day.level <= 1 ? "text-black" : "text-white";
                return (
                  <button
                    key={day?.date ?? `empty-${weekIndex}-${dayIndex}`}
                    type="button"
                    disabled={!day}
                    aria-label={day ? `${day.date}, ${day.count} contributions` : undefined}
                    onMouseEnter={(event) => {
                      if (!day) return;
                      const box = event.currentTarget.getBoundingClientRect();
                      setTip({ x: box.left + box.width / 2, y: box.top, day, merges: dayMerges });
                    }}
                    onMouseLeave={() => setTip(null)}
                    onFocus={(event) => {
                      if (!day) return;
                      const box = event.currentTarget.getBoundingClientRect();
                      setTip({ x: box.left + box.width / 2, y: box.top, day, merges: dayMerges });
                    }}
                    onBlur={() => setTip(null)}
                    className={`flex size-5 items-center justify-center rounded-[3px] font-mono text-[8px] leading-none tabular-nums transition duration-150 hover:z-10 hover:scale-125 ${ink} ${
                      !day ? "bg-transparent" : merged ? "bg-amber-500" : levelClass[Math.min(day.level, 4)]
                    }`}
                  >
                    {day && day.count > 0 ? day.count : null}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <p className="mt-3 flex flex-wrap items-center gap-4 text-xs text-faint">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded-[3px] bg-sky-600" />
          Contributions
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-flex size-3 items-center justify-center rounded-[3px] bg-amber-500">
            <GitMerge className="size-2 text-black" />
          </span>
          Merged pull request
        </span>
      </p>
      {tip ? (
        <div
          className="pointer-events-none fixed z-30 w-max max-w-56 -translate-x-1/2 -translate-y-[calc(100%+8px)] animate-[tip-in_160ms_ease-out] rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2 text-xs text-white"
          style={{ left: tip.x, top: tip.y }}
        >
          <p className="font-medium">
            {tip.day.count} contribution{tip.day.count === 1 ? "" : "s"}
          </p>
          <p className="text-neutral-300">{tip.day.date}</p>
          {tip.merges.length ? (
            tip.merges.map((merge) => (
              <p key={merge.url} className="mt-1 text-amber-300">
                Merged · {merge.title}
              </p>
            ))
          ) : (
            <p className="mt-1 text-sky-300">No merged pull request</p>
          )}
        </div>
      ) : null}
    </section>
  );
}

let audioCtx: AudioContext | null = null;

function blip(freq: number, when: number, dur: number, volume = 0.045) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, when);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(volume, when + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(when);
  osc.stop(when + dur + 0.02);
}

function playClick(kind: "open" | "close" | "tap" | "theme" | "alarm") {
  const Ctx = window.AudioContext;
  if (!Ctx) return;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === "suspended") void audioCtx.resume();
  const now = audioCtx.currentTime;
  if (kind === "open") {
    blip(523, now, 0.08);
    blip(784, now + 0.06, 0.1);
  } else if (kind === "close") {
    blip(659, now, 0.07);
    blip(392, now + 0.05, 0.09);
  } else if (kind === "theme") {
    blip(494, now, 0.06, 0.035);
    blip(740, now + 0.05, 0.08, 0.035);
  } else if (kind === "alarm") {
    blip(880, now, 0.08, 0.04);
    blip(440, now + 0.1, 0.1, 0.04);
    blip(220, now + 0.22, 0.16, 0.045);
    blip(660, now + 0.7, 0.12, 0.03);
  } else {
    blip(988, now, 0.045, 0.03);
  }
}

const trips = [
  { id: "my", country: "Malaysia", when: "February 2026", places: "Kuala Lumpur · Langkawi" },
  { id: "jp", country: "Japan", when: "September 2026", places: "Tokyo" },
  { id: "tw", country: "Taiwan", when: "September 2026", places: "Hualien" },
  { id: "vn", country: "Vietnam", when: "October 2026", places: "Hanoi" },
] as const;

function starPoints(cx: number, cy: number, r: number, points = 5) {
  return Array.from({ length: points * 2 }, (_, i) => {
    const radius = i % 2 === 0 ? r : r * 0.4;
    const angle = -Math.PI / 2 + (i * Math.PI) / points;
    return `${cx + Math.cos(angle) * radius},${cy + Math.sin(angle) * radius}`;
  }).join(" ");
}

function TripFlag({ id }: { id: (typeof trips)[number]["id"] }) {
  if (id === "my") {
    return (
      <svg viewBox="0 0 28 14" className="h-full w-full">
        {Array.from({ length: 14 }, (_, i) => (
          <rect key={i} y={i} width="28" height="1" fill={i % 2 ? "#fff" : "#CC0001"} />
        ))}
        <rect width="12" height="7" fill="#010066" />
        <circle cx="5.1" cy="3.5" r="2.05" fill="#FFCC00" />
        <circle cx="5.9" cy="3.5" r="1.55" fill="#010066" />
        <polygon points={starPoints(8.4, 3.5, 1.35)} fill="#FFCC00" />
      </svg>
    );
  }
  if (id === "jp") {
    return (
      <svg viewBox="0 0 30 20" className="h-full w-full">
        <rect width="30" height="20" fill="#fff" />
        <circle cx="15" cy="10" r="5.2" fill="#BC002D" />
      </svg>
    );
  }
  if (id === "tw") {
    return (
      <svg viewBox="0 0 30 20" className="h-full w-full">
        <rect width="30" height="20" fill="#FE0000" />
        <rect width="15" height="10" fill="#000095" />
        <circle cx="7.5" cy="5" r="2.1" fill="#fff" />
        <polygon points={starPoints(7.5, 5, 3.1, 12)} fill="#fff" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 30 20" className="h-full w-full">
      <rect width="30" height="20" fill="#DA251D" />
      <polygon points={starPoints(15, 10, 5)} fill="#FF0" />
    </svg>
  );
}

function TravelLine() {
  const [open, setOpen] = useState<(typeof trips)[number]["id"] | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const trip = trips.find((item) => item.id === open);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef}>
      <p className="flex items-start gap-3 text-muted">
        <span className="relative mt-0.5 inline-block h-4 w-10 shrink-0" aria-hidden>
          <svg viewBox="0 0 24 24" className="absolute h-3.5 w-3.5 text-fg animate-[flight_2.4s_ease-in-out_infinite]">
            <path fill="currentColor" d="M2 13 L22 4 L14 20 L11 13 Z" />
          </svg>
        </span>
        <span>
          New cities and countries, usually before the itinerary is finished.
          <span className="ml-2 inline-flex items-center gap-1.5 align-[-2px]">
            {trips.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-expanded={open === item.id}
                aria-label={`${item.country}, ${item.when}, ${item.places}`}
                onClick={() => {
                  const next = open === item.id ? null : item.id;
                  playClick(next ? "open" : "close");
                  setOpen(next);
                }}
                className="inline-flex h-4 w-6 overflow-hidden rounded-[2px] ring-1 ring-fg/40 transition-transform duration-200 hover:-translate-y-0.5 hover:animate-[flag-wave_500ms_ease-in-out]"
              >
                <TripFlag id={item.id} />
              </button>
            ))}
          </span>
        </span>
      </p>
      {trip ? (
        <article className="mt-3 ml-[3.25rem] max-w-xs origin-top animate-[ticket-in_420ms_ease-out] border border-fg bg-bg px-4 py-3 text-fg shadow-[4px_4px_0_0_var(--fg)]">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-faint">2026</p>
          <p className="mt-1 font-display text-2xl leading-none">{trip.country}</p>
          <p className="mt-2 text-sm">{trip.when}</p>
          <p className="text-sm text-muted">{trip.places}</p>
        </article>
      ) : null}
    </div>
  );
}

function AiMark({ name }: { name: string }) {
  if (name === "Claude") {
    return (
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x="11.2" y="2.2" width="1.6" height="7.2" rx="0.8" fill="#D97757" transform={`rotate(${i * 30} 12 12)`} />
        ))}
      </svg>
    );
  }
  if (name === "Codex") {
    return (
      <svg viewBox="0 0 24 24" className="size-6 text-fg" aria-hidden>
        {Array.from({ length: 6 }, (_, i) => (
          <ellipse key={i} cx="12" cy="7" rx="1.9" ry="4" fill="currentColor" transform={`rotate(${i * 60} 12 12)`} />
        ))}
        <circle cx="12" cy="12" r="2.15" className="fill-bg" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
      <rect width="24" height="24" rx="6" className="fill-fg" />
      <path d="M6.5 16.5 L12.2 6.2 H15.2 L9.5 16.5 Z" className="fill-bg" />
    </svg>
  );
}

function StackFolders() {
  const [open, setOpen] = useState<Record<string, boolean>>({ "Cloud Platforms": true });

  return (
    <div className="mt-6 grid gap-3 sm:grid-cols-2">
      {stackRows.map((row) => {
        const isOpen = Boolean(open[row.label]);
        const Icon = isOpen ? FolderOpen : Folder;
        return (
          <div key={row.label} className="rounded-3xl border border-border bg-surface">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => {
                const opening = !open[row.label];
                playClick(opening ? "open" : "close");
                setOpen((current) => ({ ...current, [row.label]: !current[row.label] }));
              }}
              className="group flex w-full items-center gap-3 px-4 py-4 text-left"
            >
              <Icon className="size-5 shrink-0 fill-yellow-300 text-yellow-500 transition duration-200 group-hover:animate-[folder-wiggle_480ms_ease-in-out]" />
              <span className="text-sm text-fg">{row.label}</span>
              <span className="ml-auto font-mono text-xs text-faint">{row.items.length}</span>
            </button>
            <div className={`grid transition-[grid-template-rows] duration-200 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
              <div className="overflow-hidden">
                <ul className={`flex flex-wrap px-4 pb-4 ${row.label === "AI" ? "items-start gap-4" : "gap-2"}`}>
                  {row.items.map((item) =>
                    row.label === "AI" ? (
                      <li key={item} className="group flex w-11 flex-col items-center">
                        <span className="flex size-11 items-center justify-center rounded-2xl border border-border bg-bg transition duration-200 group-hover:-translate-y-0.5 group-hover:border-fg">
                          <AiMark name={item} />
                        </span>
                        <span className="mt-1 max-h-0 overflow-hidden text-[10px] tracking-wide text-faint opacity-0 transition-all duration-200 group-hover:max-h-4 group-hover:opacity-100">
                          {item}
                        </span>
                      </li>
                    ) : (
                      <li key={item} className="rounded-full border border-border px-3 py-1 text-sm text-muted">
                        {item}
                      </li>
                    ),
                  )}
                </ul>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function GithubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 .5C5.73.5.5 5.73.5 12.02c0 5.1 3.29 9.42 7.86 10.95.58.1.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.53-1.34-1.28-1.7-1.28-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.2 1.77 1.2 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.64 1.59.24 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.43-2.69 5.4-5.25 5.69.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.67.8.56A10.52 10.52 0 0 0 23.5 12.02C23.5 5.73 18.27.5 12 .5Z" />
    </svg>
  );
}

function PageViewsButton() {
  const [views, setViews] = useState<number | null>(null);
  const [shown, setShown] = useState(0);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let ignore = false;
    getPageViews()
      .then((data) => {
        if (!ignore) setViews(data.views);
      })
      .catch(() => {
        if (!ignore) setViews(null);
      });
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (views == null) return;
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 900);
      const eased = 1 - (1 - t) ** 3;
      setShown(Math.round(views * eased));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [views, tick]);

  return (
    <button
      type="button"
      onClick={() => {
        playClick("tap");
        setTick((value) => value + 1);
      }}
      aria-label={views == null ? "Page views, connect Supabase to show the count" : `${views.toLocaleString()} page views`}
      className="inline-flex h-9 max-w-full items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 text-sm text-fg sm:gap-2 sm:px-3"
    >
      <span className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#22c55e] opacity-70" />
        <span className="relative size-2 rounded-full bg-[#22c55e]" />
      </span>
      <span key={tick} className="animate-[views-pop_480ms_ease-out] font-semibold tabular-nums">
        {views == null ? "—" : shown.toLocaleString()}
      </span>
      <span className="text-muted max-[380px]:sr-only">views</span>
    </button>
  );
}

export function Portfolio() {
  const [dark, setDark] = useState(false);
  const [clock, setClock] = useState("--:--");
  const [incident, setIncident] = useState<"break" | "clear" | null>(null);
  const [active, setActive] = useState("top");
  const incidentTimers = useRef<number[]>([]);

  useEffect(() => {
    const ids = ["contact", "work", "projects", "github", "stack"];
    const onScroll = () => {
      const line = 160;
      let current = "top";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function tripIncident() {
    playClick("alarm");
    incidentTimers.current.forEach((id) => window.clearTimeout(id));
    setIncident("break");
    incidentTimers.current = [
      window.setTimeout(() => setIncident("clear"), 900),
      window.setTimeout(() => setIncident(null), 2800),
    ];
  }

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    const tick = () =>
      setClock(
        new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
          timeZone: "Asia/Kolkata",
        }).format(new Date()),
      );
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  function toggleTheme() {
    playClick("theme");
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("portfolio-theme", next ? "dark" : "light");
    setDark(next);
  }

  return (
    <div className={incident === "break" ? "min-h-screen animate-[page-break_900ms_linear]" : "min-h-screen"}>
      <header className="sticky top-0 z-20 border-b border-border bg-bg/90 backdrop-blur-md">
        <div className="mx-auto flex min-h-14 max-w-5xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-5">
          <button
            type="button"
            onClick={tripIncident}
            aria-label="Don't press this"
            className="flex size-9 items-center justify-center rounded-full border border-border text-fg transition hover:border-fg hover:animate-[bag-lift_520ms_ease-out]"
          >
            <Siren className="size-4" />
          </button>
          <nav className="hidden items-center gap-4 text-sm text-muted md:flex lg:gap-6">
            {[
              ["#contact", "Contact"],
              ["#work", "Work"],
              ["#projects", "Projects"],
              ["#github", "GitHub"],
              ["#stack", "Stack"],
            ].map(([href, label]) => (
              <a key={href} className="relative text-muted transition-colors hover:text-fg after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-200 hover:after:scale-x-100" href={href}>{label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <PageViewsButton />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-muted hover:text-fg sm:size-11"
            >
              {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
          </div>
        </div>
      </header>
      {incident ? (
        <p className="pointer-events-none fixed top-16 left-1/2 z-30 w-[min(22rem,calc(100%-2rem))] -translate-x-1/2 rounded-full bg-fg px-4 py-2 text-center text-xs text-bg">
          {incident === "break" ? "SEV-1 · the logo was pressed" : "Rollback complete. Production is boring again."}
        </p>
      ) : null}

      <div className="mx-auto grid max-w-5xl gap-10 px-4 pt-8 pb-[max(6.5rem,calc(env(safe-area-inset-bottom)+5.5rem))] sm:px-5 sm:pt-10 md:pb-10 lg:grid-cols-[minmax(0,1fr)_9rem] lg:pt-14">
        <main id="top" className="min-w-0">
          <section className="rounded-3xl border border-border bg-surface">
            <div className="flex flex-col items-start gap-4 p-4 sm:flex-row sm:items-start sm:gap-5 sm:p-8">
              <div className="group/pin relative w-fit shrink-0 pt-5">
                <span className="absolute left-1/2 top-0 z-20 -translate-x-1/2" aria-hidden>
                  <span className="block origin-bottom group-hover/pin:animate-[pin-press_480ms_ease-out_both]">
                    <svg viewBox="0 0 36 52" className="h-11 w-8">
                      <defs>
                        <radialGradient id="pin-shade" cx="35%" cy="32%" r="70%">
                          <stop offset="0%" stopColor="#ff8a8a" />
                          <stop offset="48%" stopColor="#d62828" />
                          <stop offset="100%" stopColor="#8e1212" />
                        </radialGradient>
                        <filter id="pin-blur" x="-40%" y="-40%" width="180%" height="180%">
                          <feGaussianBlur stdDeviation="1.1" />
                        </filter>
                      </defs>
                      <ellipse cx="20" cy="24" rx="9" ry="2.4" fill="#000" opacity="0.28" filter="url(#pin-blur)" />
                      <path d="M18 20 L21 44 Q18 48 15 44 Z" fill="#c5c5c5" />
                      <path d="M18 22 L19.2 43 L18 43 Z" fill="#fff" opacity="0.7" />
                      <ellipse cx="18" cy="16" rx="13" ry="10" fill="url(#pin-shade)" />
                      <ellipse cx="13.5" cy="11.5" rx="5" ry="2.6" fill="#fff" className="animate-[pin-glint_3.6s_ease-in-out_infinite]" />
                    </svg>
                  </span>
                </span>
                <span className="pointer-events-none absolute top-9 left-1/2 z-10 size-2 -translate-x-1/2 rounded-full bg-black/35 blur-[1px]" aria-hidden />
                <img
                  src="https://github.com/Nikhilchalla.png"
                  alt="Nikhil Challa"
                  width={112}
                  height={112}
                  className="size-24 origin-top rounded-2xl border border-border object-cover animate-[photo-hang_4.8s_ease-in-out_infinite] sm:size-28"
                />
              </div>
              <div className="min-w-0 pt-2">
                <h1 className="font-display text-[1.7rem] leading-none tracking-tight text-fg sm:text-4xl">Nikhil Challa</h1>
                <p className="mt-2 text-sm text-fg">Cloud & DevOps engineer</p>
                <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                  <span className="font-mono tabular-nums">{clock} IST</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5" />
                    Hyderabad, India
                  </span>
                </p>
                <p className="mt-3 max-w-xl text-muted">
                  I get paid to make production boring. If a deploy is exciting, something already went wrong.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <a
                    href="mailto:hi@nikhilchalla.com?subject=Let%27s%20work%20together"
                    onClick={() => playClick("tap")}
                    className="inline-flex h-10 items-center gap-2 rounded-full bg-fg px-4 text-sm font-medium text-bg"
                  >
                    <Briefcase className="size-4" />
                    Hire me
                  </a>
                  <a href="#projects" onClick={() => playClick("tap")} className="group inline-flex items-center gap-2 rounded-full px-1 py-1 text-sm font-medium text-fg transition-all duration-200 hover:bg-fg hover:px-3 hover:text-bg">
                    Projects
                    <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                  </a>
                </div>
              </div>
            </div>
          </section>

          <section id="contact" className="mt-6 scroll-mt-24">
            <h2 className="font-display text-3xl text-fg">Contact</h2>
            <div className="mt-6 flex flex-wrap gap-4">
              {[
                { label: "GitHub", hint: "Wanna explore?", href: "https://github.com/Nikhilchalla", icon: GithubMark, color: "#24292F" },
                { label: "LinkedIn", hint: "Let's connect", href: "https://www.linkedin.com/in/nikhil-challa", icon: Linkedin, color: "#0A66C2" },
                { label: "Email", hint: "hi@nikhilchalla.com", href: "mailto:hi@nikhilchalla.com", icon: Mail, color: "#EA4335" },
                { label: "Resume", hint: "Know me", href: "https://drive.google.com/file/d/18BWVK21qwZEYniq7V18v-g12tBgtgKjr/view?usp=drive_link", icon: FileText, color: "#34A853" },
              ].map((item, index) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    rel={item.href.startsWith("http") ? "noreferrer" : undefined}
                    aria-label={item.label}
                    onClick={() => playClick("tap")}
                    className="group relative flex size-11 items-center justify-center rounded-xl border border-border bg-surface animate-[float-y_3.4s_ease-in-out_infinite] hover:border-transparent"
                    style={{ animationDelay: `${index * 0.35}s` }}
                  >
                    <span
                      className="absolute inset-0 rounded-2xl opacity-0 transition duration-200 group-hover:opacity-100"
                      style={{ background: item.color }}
                    />
                    <Icon
                      className="relative z-10 size-5 transition duration-200 group-hover:scale-110 group-hover:!text-white"
                      style={{ color: item.label === "GitHub" ? "var(--fg)" : item.color }}
                    />
                    <span className="pointer-events-none absolute top-full left-1/2 z-20 mt-2 origin-top whitespace-nowrap rounded-full bg-fg px-2.5 py-1 text-[11px] text-bg opacity-0 transition-opacity duration-150 group-hover:animate-[hint-in_320ms_ease-out_both]">
                      {item.hint}
                    </span>
                  </a>
                );
              })}
            </div>
          </section>

          <section id="work" className="mt-6 scroll-mt-24">
            <h2 className="font-display text-3xl text-fg">Work</h2>
            <div className="relative mt-6">
              <span className="absolute top-5 bottom-5 left-[1.05rem] w-px bg-border" aria-hidden />
              {work.map((job, index) => (
                <article
                  key={job.place}
                  style={{ animationDelay: `${index * 140}ms` }}
                  className="group relative grid animate-[role-in_640ms_ease-out_both] grid-cols-[2.4rem_1fr] gap-x-4 gap-y-1 py-4 sm:grid-cols-[2.4rem_7.5rem_1fr]"
                >
                  <span className="relative z-10 flex size-9 items-center justify-center rounded-xl border border-border bg-surface text-fg transition duration-200 group-hover:border-fg group-hover:animate-[bag-lift_520ms_ease-out]">
                    <Briefcase className="size-4" />
                  </span>
                  <p className="self-center font-mono text-xs text-faint sm:col-start-2 sm:row-start-1">{job.when}</p>
                  <div className="col-start-2 min-w-0 transition duration-200 sm:col-start-3 sm:group-hover:translate-x-1">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="text-fg">{job.place}</h3>
                      {job.now ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                          <span className="relative flex size-1.5">
                            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-70" />
                            <span className="relative size-1.5 rounded-full bg-emerald-500" />
                          </span>
                          Now
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-500/15 px-2 py-0.5 text-xs font-medium text-neutral-500">
                          <span className="size-1.5 rounded-full bg-neutral-400" />
                          Ended
                        </span>
                      )}
                      <span className="text-sm text-faint">{job.where}</span>
                    </div>
                    <p className="mt-1 text-sm text-muted">{job.role}</p>
                    <p className="mt-2 max-w-xl text-sm text-muted">{job.detail}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section id="projects" className="mt-6 scroll-mt-24">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-3xl text-fg">Projects</h2>
              <a href="https://github.com/Nikhilchalla" target="_blank" rel="noreferrer" className="text-sm text-muted hover:text-fg">GitHub</a>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {projects.map((project) => (
                <article key={project.title} className="flex flex-col overflow-hidden rounded-3xl border border-border bg-surface">
                  <img src={project.image} alt="" className="h-44 w-full border-b border-border object-cover object-center sm:h-52" />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between text-xs text-faint">
                      <span>{project.kicker}</span>
                      <span>{project.year}</span>
                    </div>
                    <h3 className="mt-2 font-display text-2xl text-pretty text-fg">{project.title}</h3>
                    <p className="mt-2 flex-1 text-sm text-muted">{project.blurb}</p>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {project.stack.map((item) => (
                        <li key={item} className="rounded-full bg-chip px-2.5 py-1 text-xs text-muted">{item}</li>
                      ))}
                    </ul>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {project.github ? (
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => playClick("tap")}
                          className="inline-flex h-9 items-center gap-2 rounded-full bg-fg px-3 text-sm text-bg"
                        >
                          <GithubMark className="size-4" />
                          GitHub
                        </a>
                      ) : (
                        <span className="inline-flex h-9 items-center gap-2 rounded-full border border-dashed border-border px-3 text-sm text-faint" title="Repository is private">
                          <GithubMark className="size-4" />
                          Private
                        </span>
                      )}
                      {project.live ? (
                        <a
                          href={project.live}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => playClick("tap")}
                          className="inline-flex h-9 items-center gap-2 rounded-full border border-border px-3 text-sm text-fg"
                        >
                          Live
                          <ExternalLink className="size-3.5" />
                        </a>
                      ) : (
                        <span className="inline-flex h-9 items-center gap-2 rounded-full border border-dashed border-border px-3 text-sm text-faint" title="No public URL yet">
                          Live
                          <ExternalLink className="size-3.5" />
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <GithubGraph />

          <section id="stack" className="mt-6 scroll-mt-24">
            <h2 className="font-display text-3xl text-fg">Stack</h2>
            <StackFolders />
          </section>

          <section className="mt-6">
            <h2 className="font-display text-3xl text-fg">Off the clock</h2>
            <div className="mt-5 space-y-4">
              <p className="flex items-start gap-3 text-muted">
                <span className="relative mt-1 inline-block h-4 w-10 shrink-0 overflow-hidden" aria-hidden>
                  <svg viewBox="0 0 78 28" className="absolute top-0 h-4 w-8 animate-[drive_1.8s_linear_infinite]">
                    <path d="M4 16 H46 L54 9 H70 V16 H74 V20 H4 Z" fill="#f5c518" />
                    <path d="M18 9 H36 L40 16 H16 Z" fill="#16307a" />
                    <circle cx="18" cy="21" r="3.2" fill="#0a0a0a" />
                    <circle cx="58" cy="21" r="3.2" fill="#0a0a0a" />
                  </svg>
                </span>
                <span>
                  Sundays are for Max Verstappen and{" "}
                  <span className="group relative mx-1 inline-flex items-center align-[-0.45em]" role="img" aria-label="Red Bull">
                    <img
                      src="/redbull.png"
                      alt=""
                      className="h-8 w-auto transition duration-300 ease-out group-hover:-translate-y-1 group-hover:scale-110"
                    />
                  </span>
                  . I watch the late braking more carefully than most dashboards.
                </span>
              </p>
              <p className="flex items-start gap-3 text-muted">
                <span className="mt-1 flex h-4 w-10 shrink-0 items-end justify-center gap-1" aria-hidden>
                  <i className="block h-3 w-px rounded-full bg-fg/50 animate-[steam_1.6s_ease-out_infinite]" />
                  <i className="block h-3 w-px rounded-full bg-fg/50 animate-[steam_1.6s_ease-out_infinite] [animation-delay:240ms]" />
                  <i className="block h-3 w-px rounded-full bg-fg/50 animate-[steam_1.6s_ease-out_infinite] [animation-delay:480ms]" />
                </span>
                <span>I eat a lot, and I will order the thing the place is actually known for.</span>
              </p>
            <TravelLine />
            </div>
          </section>

          <footer className="mt-6 flex flex-col gap-2 border-t border-border pt-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
            <p className="shrink-0 text-xs text-faint">© {new Date().getFullYear()} Nikhil Challa</p>
            <p className="font-display text-lg text-pretty leading-snug text-fg sm:max-w-sm sm:text-right">“Nobody is coming. Do the work anyway.”</p>
          </footer>
        </main>

        <aside className="hidden lg:block">
          <nav className="sticky top-24 space-y-3 text-sm text-faint">
            <p className="font-mono text-xs tracking-widest">INDEX</p>
            {(
              [
                ["#top", "top", "Home"],
                ["#contact", "contact", "Contact"],
                ["#work", "work", "Work"],
                ["#projects", "projects", "Projects"],
                ["#github", "github", "GitHub"],
                ["#stack", "stack", "Stack"],
              ] as const
            ).map(([href, id, label]) => (
              <a key={id} className={`block transition-colors hover:text-fg ${active === id ? "text-fg" : ""}`} href={href}>
                {label}
              </a>
            ))}
          </nav>
        </aside>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-20 flex justify-around border-t border-border bg-bg/95 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-xs text-muted backdrop-blur md:hidden">
        <a className="px-2 py-2" href="#contact">Contact</a>
        <a className="px-2 py-2" href="#work">Work</a>
        <a className="px-2 py-2" href="#projects">Projects</a>
        <a className="px-2 py-2" href="#github">GitHub</a>
        <a className="px-2 py-2" href="#stack">Stack</a>
      </nav>
    </div>
  );
}
