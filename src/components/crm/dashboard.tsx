import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Users,
  Trophy,
  ChevronDown,
  ChevronUp,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Timer,
  Mail,
  MessageCircle,
  Pencil,
  Link,
  Monitor,
  Check,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Count, Reveal, Fill } from "./animation";
import type { DealTask } from "./data";
import { initialDeals } from "./data";
export function TasksPanel({
  tasks,
  toggle,
  add,
  all = false,
}: {
  tasks: DealTask[];
  toggle: (id: number) => void;
  add: () => void;
  all?: boolean;
}) {
  const icons = { mail: Mail, call: MessageCircle, edit: Pencil, link: Link, screen: Monitor };
  return (
    <div className="task-panel">
      <div className="card-heading">
        <h3>Today's Deal Tasks</h3>
        <span className="task-counter">
          <Count value={tasks.filter((t) => t.done).length} />/<Count value={tasks.length} />
        </span>
      </div>
      <div className="task-list">
        {(all ? tasks : tasks.slice(0, 5)).map((task, i) => {
          const Icon = icons[task.kind as keyof typeof icons] ?? Mail;
          return (
            <Reveal
              key={task.id}
              delay={i + 2}
              className={`task-row ${task.done ? "task-done" : ""}`}
            >
              <span className="task-icon">
                <Icon />
              </span>
              <div className="task-description">
                {task.title}
                <small>{task.detail}</small>
              </div>
              <Button
                variant="nav"
                className={`task-check ${task.done ? "checked" : ""}`}
                aria-label={`${task.done ? "Reopen" : "Complete"} ${task.title}`}
                aria-pressed={task.done}
                onClick={() => toggle(task.id)}
              >
                {task.done && <Check />}
              </Button>
            </Reveal>
          );
        })}
      </div>
      <Button variant="nav" className="add-task" onClick={add}>
        <Plus />
        Add deal task
      </Button>
    </div>
  );
}
export function WeekCalendar() {
  const [week, setWeek] = useState(0);
  return (
    <div className="glass-card calendar-panel">
      <Reveal delay={1}>
        <div className="calendar-toolbar">
          <Button variant="nav" className="mini-pill" onClick={() => setWeek((w) => w - 1)}>
            Last week
          </Button>
          <span>November 2026</span>
          <Button variant="nav" className="mini-pill" onClick={() => setWeek((w) => w + 1)}>
            Next week
          </Button>
        </div>
        <div className="calendar-days">
          <div />
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => (
            <div key={d}>
              <span>{d}</span>
              <b className={i === 2 ? "selected" : ""}>{12 + i + week * 7}</b>
            </div>
          ))}
        </div>
        <div className="calendar-grid">
          <div className="time-column">
            {["2:00 pm", "3:00 pm", "11:00 am", "11:45 am"].map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="day-column" />
          ))}
          <Reveal delay={4} className="meeting meeting-one">
            <div>
              TaxonLabs AI · Discovery Call<small>Wed 2:00 pm · Product discovery</small>
            </div>
            <div className="attendees">
              <span className="avatar">DE</span>
              <span className="avatar">MV</span>
            </div>
          </Reveal>
          <Reveal delay={5} className="meeting meeting-two">
            <div>
              Northwind Cloud · Pricing Review<small>Thu 11:00 am · Review the proposal</small>
            </div>
            <div className="attendees">
              <span className="avatar avatar-gold">ER</span>
              <span className="avatar">LO</span>
            </div>
          </Reveal>
        </div>
      </Reveal>
    </div>
  );
}
export function Dashboard({
  tasks,
  toggle,
  addTask,
  newDeal,
  openDeal,
}: {
  tasks: DealTask[];
  toggle: (id: number) => void;
  addTask: () => void;
  newDeal: () => void;
  openDeal: (name: string) => void;
}) {
  const [accordion, setAccordion] = useState("Hot Deal Proposals");
  const [playing, setPlaying] = useState(false);
  const [calls, setCalls] = useState(5);
  const [period, setPeriod] = useState("Today");
  const reduced = useReducedMotion();
  return (
    <>
      <Reveal>
        <div className="page-title">
          <h1>Welcome in, CodeXR</h1>
          <Button variant="pill" className="deal-button" onClick={newDeal}>
            <span className="plus-disc">
              <Plus size={15} />
            </span>
            New CRM Deal
          </Button>
        </div>
      </Reveal>
      <div className="overview">
        <Reveal delay={1} className="progress-metrics">
          {[
            ["Average", 64, "progress-dark"],
            ["Closed", 47, "progress-gold"],
            ["Active Pipeline", 21, "progress-stripe"],
            ["Expansion", 20, ""],
          ].map(([label, n, c]) => (
            <div key={label}>
              <p className="progress-label">{label}</p>
              <div className={`progress-track ${c}`}>
                <span>
                  <Count value={Number(n)} suffix="%" />
                </span>
                {label === "Expansion" && <Fill value={Number(n)} className="progress-fill" />}
              </div>
            </div>
          ))}
        </Reveal>
        <Reveal delay={2} className="big-metrics">
          <div>
            <div className="big-number">
              <Users />
              <Count value={1082} />
            </div>
            <p className="metric-label">Active deals</p>
          </div>
          <div>
            <div className="big-number">
              <Trophy />
              <Count value={92} />
            </div>
            <p className="metric-label">Proposals</p>
          </div>
          <div>
            <div className="big-number">
              <BriefcaseBusiness />
              <Count value={769} prefix="$" suffix="k" />
            </div>
            <p className="metric-label">Pipeline ARR</p>
          </div>
        </Reveal>
      </div>
      <div className="dashboard-grid">
        <div className="glass-card kpi-card pipeline-card">
          <Reveal delay={1}>
            <div className="card-heading">
              <span className="eyebrow">Pipeline Value</span>
              <span className="badge positive-badge">
                ↑ <Count value={18} suffix="%" />
              </span>
            </div>
            <div className="kpi-number">
              <Count value={period === "Today" ? 769200 : 683000} prefix="$" />
            </div>
          </Reveal>
          <Reveal delay={3} className="pipeline-bars">
            {[28, 72, 21, 12, 12, 40].map((h, i) => (
              <div className="pipeline-col" key={i}>
                <div className="pipeline-track">
                  <motion.div
                    className="pipeline-bar"
                    initial={{ height: 0 }}
                    animate={{ height: h }}
                    transition={{ duration: reduced ? 0 : 1.2, ease: "easeOut" }}
                  />
                </div>
                <span className="small-label">
                  {["MQL", "SQL", "Disc", "Prop", "Nego", "Won"][i]}
                </span>
              </div>
            ))}
          </Reveal>
          <Reveal delay={5} className="card-footer">
            <div>
              Closed won · 30 days
              <div className="small-label">
                <Button
                  variant="nav"
                  className="h-auto p-0 text-[9px]"
                  onClick={() => setPeriod((p) => (p === "Today" ? "Last week" : "Today"))}
                >
                  {period === "Today" ? "Last week" : "Today"}
                </Button>{" "}
                · {period}
              </div>
            </div>
            <span className="footer-pill">
              <Count value={683} prefix="$" suffix="k" />
            </span>
          </Reveal>
        </div>
        <div className="glass-card kpi-card">
          <Reveal delay={2}>
            <div className="card-heading">
              <h3>Deal Velocity</h3>
              <Button
                variant="nav"
                className="round-arrow"
                aria-label="View pipeline"
                onClick={() => openDeal("Deal Velocity")}
              >
                <ArrowUpRight />
              </Button>
            </div>
            <div className="velocity-caption">
              <div className="kpi-number">
                <Count value={548.9} decimals={1} prefix="$" suffix="k" />
              </div>
              <span className="small-label">
                8.3d avg cycle
                <br />
                <span className="gold-text">+14%</span> this week
              </span>
            </div>
          </Reveal>
          <Reveal delay={4} className="velocity-chart">
            {[53, 24, 39, 52, 48, 45, 76].map((h, i) => (
              <div className="velocity-column" key={i}>
                <motion.div
                  className="velocity-line"
                  initial={{ height: 0 }}
                  animate={{ height: h }}
                  transition={{ duration: reduced ? 0 : 1.2, ease: "easeOut" }}
                />
                <span className="velocity-dot" />
                <span className="small-label">{["M", "T", "W", "T", "F", "S", "S"][i]}</span>
              </div>
            ))}
          </Reveal>
        </div>
        <div className="glass-card kpi-card dialer-card">
          <Reveal delay={3}>
            <div className="card-heading">
              <h3>Sales Dialer</h3>
              <span className="badge">
                <Count value={12 - calls} /> left
              </span>
            </div>
          </Reveal>
          <Reveal delay={4} className="dialer">
            <svg viewBox="0 0 132 132" aria-label={`${calls} of 12 calls`}>
              <circle className="dialer-track" cx="66" cy="66" r="49" />
              <motion.circle
                className="dialer-progress"
                cx="66"
                cy="66"
                r="49"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: calls / 12 }}
                transition={{ duration: reduced ? 0 : 1.2, ease: "easeOut" }}
              />
            </svg>
            <div className="dialer-text">
              <strong>
                <Count value={calls} />/<Count value={12} />
              </strong>
              <span className="small-label">Next: Rosa · Quanta</span>
            </div>
          </Reveal>
          <Reveal delay={5} className="dialer-controls">
            <Button
              variant="nav"
              className="round-arrow"
              aria-label="Previous call"
              onClick={() => setCalls((c) => Math.max(0, c - 1))}
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="nav"
              className="round-arrow"
              aria-label={playing ? "Pause dialer" : "Play dialer"}
              onClick={() => {
                setPlaying((p) => !p);
                if (!playing) setCalls((c) => Math.min(12, c + 1));
              }}
            >
              {playing ? <Pause /> : <Play />}
            </Button>
            <Button
              variant="nav"
              className="round-arrow"
              aria-label="Next call"
              onClick={() => setCalls((c) => Math.min(12, c + 1))}
            >
              <ChevronRight />
            </Button>
            <span className="timer">
              <Timer size={19} />
            </span>
          </Reveal>
        </div>
        <div className="glass-card conversion-panel">
          <Reveal delay={4}>
            <div className="card-heading">
              <h3>Win Conversion</h3>
              <span className="conversion-number">
                <Count value={71} suffix="%" />
              </span>
            </div>
            <div className="conversion-breakdown">
              {[
                ["57", "SQLs", ""],
                ["21", "Demo", "dark"],
                ["22", "Won", "striped"],
              ].map(([n, label, c]) => (
                <div key={label}>
                  <span>
                    <Count value={Number(n)} suffix="%" />
                  </span>
                  <motion.div
                    className={`conversion-block ${c}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: reduced ? 0 : 1.2 }}
                  >
                    {label}
                  </motion.div>
                </div>
              ))}
            </div>
            <p className="small-label mt-2">
              +<Count value={6} suffix="%" /> vs last month
            </p>
          </Reveal>
          <TasksPanel tasks={tasks} toggle={toggle} add={addTask} />
        </div>
        <div className="glass-card accordion-panel">
          {["Top Accounts", "Hot Deal Proposals", "Sales Commissions", "CRM Automations"].map(
            (name, i) => (
              <Reveal delay={i + 2} key={name}>
                <Button
                  variant="nav"
                  className={`accordion-button ${accordion === name ? "open" : ""}`}
                  onClick={() => setAccordion((a) => (a === name ? "" : name))}
                  aria-expanded={accordion === name}
                >
                  <span className="accordion-dot" />
                  {name}
                  {accordion === name ? <ChevronUp /> : <ChevronDown />}
                </Button>
                {accordion === name && (
                  <div>
                    {name === "Hot Deal Proposals" || name === "Top Accounts" ? (
                      initialDeals.slice(0, 3).map((d) => (
                        <Button
                          key={d.name}
                          variant="nav"
                          className="deal-row"
                          onClick={() => openDeal(d.name)}
                        >
                          <span className="deal-row-icon">
                            <BriefcaseBusiness />
                          </span>
                          <div>
                            {d.name}
                            <small>
                              {d.stage} · <Count value={d.value / 1000} prefix="$" suffix="k" /> ·{" "}
                              <Count value={d.score} suffix="%" />
                            </small>
                          </div>
                        </Button>
                      ))
                    ) : (
                      <div className="py-4 text-xs text-muted-foreground">
                        {name === "Sales Commissions" ? (
                          <>
                            <Count value={12400} prefix="$" /> earned this month
                          </>
                        ) : (
                          "3 active workflows · All systems running"
                        )}
                      </div>
                    )}
                  </div>
                )}
              </Reveal>
            ),
          )}
        </div>
        <WeekCalendar />
      </div>
      <section className="revenue-section">
        <Reveal delay={6}>
          <p className="eyebrow">Revenue Intelligence</p>
          <h2>Sales Performance Overview</h2>
        </Reveal>
        <div className="revenue-grid">
          {[
            ["Revenue this month", 128400],
            ["Quarterly revenue", 548900],
            ["Forecasted revenue", 769200],
          ].map(([label, v], i) => (
            <div className="glass-card revenue-card" key={label}>
              <Reveal delay={i + 7}>
                <div className="card-heading">
                  <h3>{label}</h3>
                  <span className="badge">
                    +<Count value={18 - i * 3} suffix="%" />
                  </span>
                </div>
                <div className="kpi-number">
                  <Count value={Number(v)} prefix="$" />
                </div>
                <div className="spark-bars">
                  {[23, 30, 20, 37, 27, 43, 32, 49, 40, 54, 45, 55].map((h, j) => (
                    <motion.div
                      key={j}
                      initial={{ height: 0 }}
                      animate={{ height: h }}
                      transition={{ duration: reduced ? 0 : 1.2, delay: j * 0.025 }}
                    />
                  ))}
                </div>
              </Reveal>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
