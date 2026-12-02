import { useState } from "react";
import { motion } from "framer-motion";
import {
  Search,
  Download,
  Plus,
  Send,
  Star,
  BriefcaseBusiness,
  ArrowUpRight,
  CalendarDays,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Count, Reveal, Fill } from "./animation";
import { leadRows, messages, type View, type DealTask, type initialDeals } from "./data";
import { TasksPanel, WeekCalendar } from "./dashboard";
type Deal = (typeof initialDeals)[number];
export function OtherView({
  view,
  deals,
  tasks,
  toggle,
  add,
  openDeal,
  notify,
  replay,
}: {
  view: View;
  deals: Deal[];
  tasks: DealTask[];
  toggle: (id: number) => void;
  add: (type: string) => void;
  openDeal: (name: string) => void;
  notify: (text: string) => void;
  replay: () => void;
}) {
  const [query, setQuery] = useState("");
  const [source, setSource] = useState("All sources");
  const [filter, setFilter] = useState("Active");
  const [qualified, setQualified] = useState<string[]>([]);
  const [selected, setSelected] = useState(0);
  const [reply, setReply] = useState("");
  const [sent, setSent] = useState<Record<number, string[]>>({});
  const [settings, setSettings] = useState<Record<string, boolean>>({
    "Sunlit Gold Glass Aura": true,
    "Reduced Motion Mode": false,
    "Auto-Enrich Inbound Leads": true,
    "Slack Closed-Won Celebration": true,
  });
  const [zoom, setZoom] = useState("90%");
  const current = messages[selected] ?? messages[0];
  const titles: Record<View, string> = {
    Dashboard: "Welcome in, CodeXR",
    Leads: "Lead Inbox & Scoring",
    Pipeline: "Deal Pipeline",
    Contacts: "People & Relationships",
    Accounts: "Account Intelligence",
    Inbox: "Deal Inbox & Conversations",
    Calendar: "Your Sales Calendar",
    Tasks: "Deal Tasks & Follow-ups",
    Team: "Your Sales Team",
    Revenue: "Revenue Intelligence",
    Reports: "Sales Reports",
    Apps: "Connected Apps",
    Setting: "CRM Workspace, Color & Zoom Settings",
  };
  function exportData() {
    const blob = new Blob([JSON.stringify(deals, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "codexr-deals.json";
    a.click();
    URL.revokeObjectURL(url);
    notify("Deals exported");
  }
  return (
    <>
      <Reveal>
        <div className="page-title">
          <div>
            <h1>{titles[view]}</h1>
            <p className="subtitle">
              {view === "Leads" ? (
                <>
                  <Count value={1082} /> active leads · <Count value={251} /> new this week ·
                  auto-routed to reps.
                </>
              ) : view === "Inbox" ? (
                "4 unread · every reply is logged on the contact and deal timeline."
              ) : view === "Setting" ? (
                "Workspace preferences and sales operations."
              ) : (
                "November 2026 · CodeXR sales workspace"
              )}
            </p>
          </div>
          <div className="title-actions">
            {view !== "Setting" && (
              <label className="search-field">
                <Search />
                <input
                  aria-label={`Search ${view.toLowerCase()}`}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search ${view.toLowerCase()}...`}
                />
              </label>
            )}
            <Button
              variant="glass"
              className="mini-pill"
              onClick={view === "Setting" ? replay : exportData}
            >
              {view === "Setting" ? <ArrowUpRight /> : <Download />}
              {view === "Setting" ? "Replay Entrance" : "Export"}
            </Button>
            {view !== "Setting" && (
              <Button
                variant="pill"
                className="mini-pill"
                onClick={() =>
                  add(
                    view === "Inbox"
                      ? "message"
                      : view === "Leads"
                        ? "lead"
                        : view === "Tasks"
                          ? "task"
                          : "deal",
                  )
                }
              >
                <Plus />
                {view === "Inbox"
                  ? "Compose"
                  : view === "Leads"
                    ? "Add Lead"
                    : view === "Tasks"
                      ? "Add Task"
                      : "New Deal"}
              </Button>
            )}
          </div>
        </div>
      </Reveal>
      {view === "Leads" && (
        <>
          <div className="stats-grid">
            <div className="glass-card stat-card">
              <Reveal delay={1}>
                <div className="card-heading">
                  <p className="small-label">New This Week</p>
                  <span className="badge positive-badge">
                    ↑ <Count value={12.7} decimals={1} suffix="%" />
                  </span>
                </div>
                <div className="kpi-number">
                  <Count value={251} />
                </div>
                <div className="spark-bars">
                  {[13, 22, 17, 18, 24, 20, 36].map((h, i) => (
                    <motion.div
                      key={i}
                      className={`lead-spark lead-spark-${i}`}
                      initial={{ height: 0 }}
                      animate={{ height: h }}
                      transition={{ duration: 1.2, ease: "easeOut" }}
                    />
                  ))}
                </div>
              </Reveal>
            </div>
            <div className="glass-card stat-card">
              <Reveal delay={2}>
                <div className="card-heading">
                  <span className="small-label">Average Lead Score</span>
                  <span className="badge">
                    <Count value={401} /> hot
                  </span>
                </div>
                <div className="kpi-number">
                  <Count value={63.9} decimals={1} />
                </div>
                <Fill value={63.9} className="h-3 rounded-full bg-accent" />
                <div className="content-toolbar small-label">
                  <span>Hot 75+ · 401</span>
                  <span>Warm · 381</span>
                  <span>Cold · 300</span>
                </div>
              </Reveal>
            </div>
            <div className="glass-card stat-card dark-card">
              <Reveal delay={3}>
                <div className="card-heading">
                  <h3>Speed to Lead</h3>
                  <span className="badge">Last 30 days</span>
                </div>
                <div className="kpi-number">
                  <Count value={9.2} decimals={1} suffix=" days" />
                </div>
                <p className="subtitle">Average wait before a rep first works a lead.</p>
                <p className="mt-4 text-xs">
                  Lead → deal: <Count value={51.6} decimals={1} suffix="%" />
                </p>
              </Reveal>
            </div>
          </div>
          <div className="content-toolbar">
            <div className="segmented">
              {["Active", "New", "Working", "Qualified", "Disqualified", "All"].map((f) => (
                <Button
                  key={f}
                  variant={filter === f ? "pill" : "nav"}
                  className="nav-button"
                  onClick={() => setFilter(f)}
                >
                  {f}
                  {f === "Qualified" && qualified.length > 0 ? ` ${qualified.length}` : ""}
                </Button>
              ))}
            </div>
            <div className="segmented">
              {["All sources", "Inbound", "Outbound", "Partner", "Trial"].map((s) => (
                <Button
                  key={s}
                  variant={source === s ? "pill" : "nav"}
                  className="nav-button"
                  onClick={() => setSource(s)}
                >
                  {s}
                </Button>
              ))}
            </div>
          </div>
          <div className="glass-card lead-table">
            <div className="table-header">
              <input type="checkbox" aria-label="Select all leads" />
              <span>LEAD</span>
              <span>SOURCE</span>
              <span>SCORE</span>
              <span>EST. VALUE</span>
              <span>OWNER</span>
              <span />
            </div>
            {leadRows
              .filter(
                (r) =>
                  (source === "All sources" || r[2] === source) &&
                  `${r[0]} ${r[1]}`.toLowerCase().includes(query.toLowerCase()) &&
                  (filter === "Qualified"
                    ? qualified.includes(r[0])
                    : filter === "Disqualified"
                      ? false
                      : true),
              )
              .map((r, i) => (
                <Reveal className="lead-row" key={r[0]} delay={i + 3}>
                  <input type="checkbox" aria-label={`Select ${r[0]}`} />
                  <div className="person-cell">
                    <span className={`avatar ${i % 3 === 1 ? "avatar-gold" : ""}`}>
                      {r[0]
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </span>
                    <div>
                      <strong>{r[0]}</strong>
                      <small>{r[1]}</small>
                    </div>
                  </div>
                  <div>
                    <span className="small-label">Today</span>
                    <p>{r[2]}</p>
                  </div>
                  <span className="score-ring">
                    <Count value={r[3]} />
                  </span>
                  <div>
                    <span className="small-label">New</span>
                    <p>
                      <strong>
                        <Count value={r[4]} decimals={r[4] % 1 ? 1 : 0} prefix="$" suffix="k" />
                      </strong>
                    </p>
                  </div>
                  <div className="person-cell">
                    <span className="avatar avatar-gold">{r[5].slice(0, 2).toUpperCase()}</span>
                    <span>{r[5]}</span>
                  </div>
                  <Button
                    variant="pill"
                    className="mini-pill"
                    onClick={() => {
                      setQualified((q) => (q.includes(r[0]) ? q : [...q, r[0]]));
                      notify(`${r[0]} qualified`);
                    }}
                  >
                    {qualified.includes(r[0]) ? <Check /> : "Qualify"}
                  </Button>
                </Reveal>
              ))}
          </div>
        </>
      )}
      {view === "Inbox" && (
        <>
          <div className="content-toolbar">
            <div className="segmented">
              {["Inbox", "Unread", "Starred", "Deals", "Support", "Archived"].map((f) => (
                <Button
                  key={f}
                  variant={filter === f || (f === "Inbox" && filter === "Active") ? "pill" : "nav"}
                  className="nav-button"
                  onClick={() => setFilter(f)}
                >
                  {f}
                </Button>
              ))}
            </div>
            <span className="small-label">8 conversations</span>
          </div>
          <div className="inbox-layout">
            <div className="glass-card message-list">
              {messages
                .filter(
                  (m, i) =>
                    `${m[0]} ${m[1]}`.toLowerCase().includes(query.toLowerCase()) &&
                    (filter === "Unread"
                      ? i < 4
                      : filter === "Starred"
                        ? i < 2
                        : filter === "Archived"
                          ? false
                          : true),
                )
                .map((m) => {
                  const i = messages.indexOf(m);
                  return (
                    <Reveal key={m[0]} delay={i}>
                      <Button
                        variant="nav"
                        className={`message-item ${selected === i ? "active" : ""}`}
                        onClick={() => setSelected(i)}
                      >
                        <span className={`avatar ${i === 2 ? "avatar-gold" : ""}`}>
                          {m[0]
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </span>
                        <div className="message-copy">
                          <p>{m[0]}</p>
                          <p>{m[1]}</p>
                          <small>{m[2]}</small>
                        </div>
                        <span className="message-time">{m[3]}</span>
                      </Button>
                    </Reveal>
                  );
                })}
            </div>
            <div className="glass-card conversation">
              <Reveal delay={3}>
                <div className="card-heading">
                  <h2>{current[1]}</h2>
                  <Button
                    variant="nav"
                    className="round-arrow"
                    aria-label="Star conversation"
                    onClick={() => notify("Conversation starred")}
                  >
                    <Star />
                  </Button>
                </div>
                <p className="subtitle">{current[0]} · VP of Sales, Northwind Cloud</p>
                <Button
                  variant="nav"
                  className="deal-strip w-full"
                  onClick={() => openDeal("Northwind Cloud")}
                >
                  <span>Northwind Cloud · Negotiation · $64k</span>
                  <span className="gold-text">Open deal →</span>
                </Button>
                <div className="message-bubble">
                  {current[2]}
                  <p className="small-label mt-2">
                    {current[0]} · Today {current[3]}
                  </p>
                </div>
                {sent[selected]?.map((text, i) => (
                  <div className="message-bubble sent" key={i}>
                    {text}
                  </div>
                ))}
                <div className="reply-box">
                  <div className="flex gap-2">
                    {["Thanks!", "Book a call", "Send pricing"].map((t) => (
                      <Button
                        key={t}
                        variant="nav"
                        className="mini-pill"
                        onClick={() => setReply(t)}
                      >
                        {t}
                      </Button>
                    ))}
                  </div>
                  <textarea
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    aria-label="Message reply"
                    placeholder={`Reply to ${current[0]}...`}
                  />
                  <div className="reply-actions">
                    <Button
                      variant="glass"
                      className="mini-pill"
                      onClick={() => {
                        setReply("Would you be available for a call tomorrow at 11:00 am?");
                      }}
                    >
                      <CalendarDays />
                      Book a call
                    </Button>
                    <Button
                      variant="pill"
                      className="mini-pill"
                      disabled={!reply.trim()}
                      onClick={() => {
                        setSent((s) => ({ ...s, [selected]: [...(s[selected] ?? []), reply] }));
                        setReply("");
                      }}
                    >
                      <Send />
                      Send
                    </Button>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </>
      )}
      {view === "Setting" && (
        <div className="settings-grid">
          <div className="glass-card settings-card">
            <Reveal delay={1}>
              <h2>Liquid Accent Color & Zoom Scale</h2>
              <div className="swatches">
                {["Sunlit Gold", "Warm Honey", "Soft Lemon", "Desert Sand"].map((s, i) => (
                  <Button
                    key={s}
                    variant="nav"
                    className={`swatch ${["", "swatch-honey", "swatch-lemon", "swatch-sand"][i]}`}
                    aria-label={s}
                    title={s}
                    onClick={() => {
                      document.documentElement.dataset["accent"] = String(i);
                      notify(`${s} selected`);
                    }}
                  />
                ))}
              </div>
              <div className="setting-row">
                <div>
                  <p>Dashboard Display</p>
                  <small>Workspace display density</small>
                </div>
                <div className="segmented">
                  {["80%", "85%", "90%", "100%"].map((z) => (
                    <Button
                      variant={zoom === z ? "pill" : "nav"}
                      className="nav-button"
                      key={z}
                      onClick={() => {
                        setZoom(z);
                        document.documentElement.dataset["density"] = z;
                      }}
                    >
                      {z}
                    </Button>
                  ))}
                </div>
              </div>
              {["Sunlit Gold Glass Aura", "Reduced Motion Mode"].map((s) => (
                <div className="setting-row" key={s}>
                  <div>
                    <p>{s}</p>
                    <small>
                      {s.startsWith("Sunlit")
                        ? "Warm golden light over the room photo"
                        : "Simplify entrance animations"}
                    </small>
                  </div>
                  <Button
                    variant="nav"
                    role="switch"
                    aria-checked={settings[s]}
                    aria-label={s}
                    className={`switch ${settings[s] ? "on" : ""}`}
                    onClick={() => {
                      setSettings((v) => ({ ...v, [s]: !v[s] }));
                      document.documentElement.dataset[s.startsWith("Sunlit") ? "aura" : "motion"] =
                        settings[s] ? "off" : "on";
                    }}
                  >
                    <span />
                  </Button>
                </div>
              ))}
            </Reveal>
          </div>
          <div className="glass-card settings-card">
            <Reveal delay={2}>
              <h2>CRM Rules & Automations</h2>
              {["Auto-Enrich Inbound Leads", "Slack Closed-Won Celebration"].map((s) => (
                <div className="setting-row" key={s}>
                  <div>
                    <p>{s}</p>
                    <small>
                      {s.startsWith("Slack")
                        ? "Connection required in Apps"
                        : "Demo workspace preference"}
                    </small>
                  </div>
                  <Button
                    variant="nav"
                    role="switch"
                    aria-checked={settings[s]}
                    aria-label={s}
                    className={`switch ${settings[s] ? "on" : ""}`}
                    onClick={() => setSettings((v) => ({ ...v, [s]: !v[s] }))}
                  >
                    <span />
                  </Button>
                </div>
              ))}
              <div className="setting-row">
                <div>
                  <p>Session workspace</p>
                  <small>Changes stay available while this page is open.</small>
                </div>
                <Check size={16} />
              </div>
            </Reveal>
          </div>
          <div className="glass-card">
            <h2>Workspace Overview</h2>
            <div className="setting-row">
              <span>
                <Count value={deals.length} /> deals
              </span>
              <span>
                <Count value={1082} /> leads
              </span>
              <span>
                <Count value={tasks.length} /> tasks
              </span>
            </div>
            <div className="mt-5 flex gap-2">
              <Button variant="glass" className="mini-pill" onClick={exportData}>
                <Download />
                Export deals
              </Button>
              <Button variant="pill" className="mini-pill" onClick={replay}>
                Replay entrance
              </Button>
            </div>
          </div>
          <div className="glass-card">
            <h2>CodeXR Workspace</h2>
            <p className="subtitle mt-5">CRM Admin · Sales Operations</p>
            <div className="setting-row">
              <span>November 2026</span>
              <span className="badge">Sales workspace</span>
            </div>
          </div>
        </div>
      )}
      {view === "Pipeline" && (
        <div className="kanban">
          {["Discovery", "Proposal", "Negotiation", "Closed Won"].map((stage, i) => (
            <div className="glass-card kanban-column" key={stage}>
              <Reveal delay={i}>
                <div className="card-heading">
                  <h3>{stage}</h3>
                  <span className="badge">{deals.filter((d) => d.stage === stage).length}</span>
                </div>
                {deals
                  .filter(
                    (d) => d.stage === stage && d.name.toLowerCase().includes(query.toLowerCase()),
                  )
                  .map((d) => (
                    <div className="kanban-deal" key={d.name}>
                      <Button variant="nav" className="h-auto p-0" onClick={() => openDeal(d.name)}>
                        {d.name}
                        <ArrowUpRight />
                      </Button>
                      <div className="kpi-number">
                        <Count
                          value={d.value / 1000}
                          decimals={d.value % 1000 ? 1 : 0}
                          prefix="$"
                          suffix="k"
                        />
                      </div>
                      <p className="small-label">
                        {d.owner} · {d.score}% confidence
                      </p>
                      <Fill value={d.score} className="h-1.5 bg-accent rounded-full mt-4" />
                    </div>
                  ))}
              </Reveal>
            </div>
          ))}
        </div>
      )}
      {view === "Calendar" && <WeekCalendar />}
      {view === "Tasks" && (
        <div className="glass-card max-w-3xl">
          <TasksPanel
            tasks={tasks.filter((t) => t.title.toLowerCase().includes(query.toLowerCase()))}
            toggle={toggle}
            add={() => add("task")}
            all
          />
        </div>
      )}
      {(view === "Contacts" || view === "Accounts" || view === "Team") && (
        <div className="stats-grid">
          {(view === "Team"
            ? ["Aria Chen", "Devon Ellis", "Liam Osei", "Marcus Vale", "Rosa Kim", "Emma Reed"]
            : view === "Contacts"
              ? leadRows.map((r) => r[0])
              : deals.map((d) => d.name)
          )
            .filter((n) => n.toLowerCase().includes(query.toLowerCase()))
            .map((name, i) => (
              <div className="glass-card stat-card" key={name}>
                <Reveal delay={i}>
                  <div className="person-cell">
                    <span className={`avatar ${i % 2 ? "avatar-gold" : ""}`}>
                      {name
                        .split(" ")
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join("")}
                    </span>
                    <div>
                      <h3>{name}</h3>
                      <p className="subtitle">
                        {view === "Team"
                          ? "Account Executive"
                          : view === "Contacts"
                            ? "Primary contact"
                            : "Active account"}
                      </p>
                    </div>
                  </div>
                  <div className="card-footer mt-7">
                    <span>
                      {view === "Team" ? `${12 + i * 3} active deals` : "Relationship · Active"}
                    </span>
                    <Button
                      variant="nav"
                      className="round-arrow"
                      aria-label={`Open ${name}`}
                      onClick={() => openDeal(name)}
                    >
                      <ArrowUpRight />
                    </Button>
                  </div>
                </Reveal>
              </div>
            ))}
        </div>
      )}
      {(view === "Revenue" || view === "Reports") && (
        <div className="stats-grid">
          {[
            ["Total Revenue", 769200],
            ["Closed Won", 548900],
            ["Forecast", 1082000],
          ].map(([n, v], i) => (
            <div className="glass-card stat-card" key={n}>
              <Reveal delay={i}>
                <h3>{n}</h3>
                <div className="kpi-number">
                  <Count value={Number(v)} prefix="$" />
                </div>
                <span className="badge">
                  +<Count value={18 - i * 4} suffix="%" />
                </span>
                <div className="spark-bars">
                  {[20, 32, 25, 41, 35, 50, 47, 55].map((h, j) => (
                    <motion.div
                      key={j}
                      initial={{ height: 0 }}
                      animate={{ height: h }}
                      transition={{ duration: 1.2, ease: "easeOut" }}
                    />
                  ))}
                </div>
              </Reveal>
            </div>
          ))}
        </div>
      )}
      {view === "Apps" && (
        <div className="stats-grid">
          {["Slack", "Google Calendar", "Gmail", "HubSpot", "Notion", "Zapier"]
            .filter((n) => n.toLowerCase().includes(query.toLowerCase()))
            .map((n, i) => (
              <div className="glass-card stat-card" key={n}>
                <Reveal delay={i}>
                  <div className="card-heading">
                    <h2>{n}</h2>
                    <span className="avatar avatar-gold">{n[0]}</span>
                  </div>
                  <p className="subtitle">Not connected</p>
                  <Button
                    variant="pill"
                    className="mini-pill mt-7"
                    onClick={() => notify(`${n} requires a service connection; demo only.`)}
                  >
                    <Plus />
                    Connect
                  </Button>
                </Reveal>
              </div>
            ))}
        </div>
      )}
    </>
  );
}
