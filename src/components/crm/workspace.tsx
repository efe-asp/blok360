import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { AnimatePresence, MotionConfig } from "framer-motion";
import {
  Search,
  Settings,
  Bell,
  UserRound,
  Plus,
  X,
  Check,
  RotateCcw,
  Monitor,
  Sparkles,
  UserPlus,
  Mail,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import building from "@/assets/apartment-building.png.asset.json";
import { navigation, initialTasks, initialDeals, toggleTask, type View } from "./data";
import { Dashboard } from "./dashboard";
import { OtherView } from "./views";
const paths = {
  Dashboard: "/",
  Leads: "/leads",
  Pipeline: "/pipeline",
  Contacts: "/contacts",
  Accounts: "/accounts",
  Inbox: "/inbox",
  Calendar: "/calendar",
  Tasks: "/tasks",
  Team: "/team",
  Revenue: "/revenue",
  Reports: "/reports",
  Apps: "/apps",
  Setting: "/settings",
} as const;
function useWorkspaceState() {
  const [tasks, setTasks] = useState(initialTasks);
  const [deals, setDeals] = useState(initialDeals);
  const [modal, setModal] = useState("");
  const [detail, setDetail] = useState("");
  const [toast, setToast] = useState("");
  const [epoch, setEpoch] = useState(0);
  return {
    tasks,
    setTasks,
    deals,
    setDeals,
    modal,
    setModal,
    detail,
    setDetail,
    toast,
    setToast,
    epoch,
    setEpoch,
  };
}
type WorkspaceState = ReturnType<typeof useWorkspaceState>;
const Context = createContext<WorkspaceState | null>(null);
export function Workspace({ children }: { children: ReactNode }) {
  const state = useWorkspaceState();
  const [menu, setMenu] = useState("");
  const [query, setQuery] = useState("");
  const location = useLocation();
  const view = (Object.entries(paths).find(([, p]) => p === location.pathname)?.[0] ??
    "Dashboard") as View;
  useEffect(() => {
    setMenu("");
    setQuery("");
  }, [location.pathname]);
  useEffect(() => {
    if (!state.toast) return;
    const id = setTimeout(() => state.setToast(""), 3500);
    return () => clearTimeout(id);
  }, [state.toast]);
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        state.setModal("");
        setMenu("");
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        state.setModal("search");
      }
      if (
        e.key === "n" &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        state.setModal("deal");
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, []);
  const open = (type: string) => {
    state.setModal(type);
    setMenu("");
  };
  const replay = () => {
    state.setEpoch((e) => e + 1);
    state.setToast("Entrance replayed");
    setMenu("");
  };
  return (
    <Context.Provider value={state}>
      <MotionConfig reducedMotion="user">
        <img className="room-backdrop" src={building.url} alt="" />
        <div className="room-shade" />
        <main className="workspace">
          <header className="workspace-header">
            <Button asChild variant="glass" className="brand">
              <Link to="/" onClick={() => state.setEpoch((e) => e + 1)}>
                CodeXR
              </Link>
            </Button>
            <nav className="nav-pill" aria-label="Main navigation">
              {navigation.map((n) => (
                <Button
                  asChild
                  variant={view === n ? "pill" : "nav"}
                  className="nav-button"
                  key={n}
                >
                  <Link to={paths[n]} onClick={() => state.setEpoch((e) => e + 1)}>
                    {n}
                    {(n === "Inbox" || n === "Tasks") && (
                      <span className="badge nav-badge">{n === "Inbox" ? 12 : 8}</span>
                    )}
                  </Link>
                </Button>
              ))}
            </nav>
            <div className="header-actions">
              <Button
                asChild
                variant={view === "Setting" ? "pill" : "glass"}
                className="setting-button"
              >
                <Link to="/settings">
                  <Settings />
                  Setting
                </Link>
              </Button>
              <Button
                variant="nav"
                className="icon-glass"
                aria-label="Search workspace"
                title="Search · ⌘K"
                onClick={() => open("search")}
              >
                <Search />
              </Button>
              <Button
                variant="nav"
                className="icon-glass notification-button"
                aria-label="CRM Alerts"
                onClick={() => setMenu((m) => (m === "alerts" ? "" : "alerts"))}
              >
                <Bell />
                <span className="notification-dot" />
              </Button>
              <Button
                variant="nav"
                className="icon-glass"
                aria-label="User menu"
                onClick={() => setMenu((m) => (m === "profile" ? "" : "profile"))}
              >
                <UserRound />
              </Button>
            </div>
          </header>
          <AnimatePresence mode="wait">
            <div key={`${view}-${state.epoch}`}>{children}</div>
          </AnimatePresence>
          {menu && (
            <>
              <div className="popup-dismiss" onClick={() => setMenu("")} />
              <div className="popup">
                {menu === "profile" ? (
                  <>
                    <div className="profile-heading">
                      <span className="avatar">CR</span>
                      <div>
                        <h3>CodeXR · CRM Admin</h3>
                        <p className="subtitle">6 reps · {state.deals.length} deals</p>
                      </div>
                    </div>
                    {[
                      ["New deal", Plus, "deal"],
                      ["New lead", UserPlus, "lead"],
                      ["New task", Check, "task"],
                      ["Search everything", Search, "search"],
                    ].map(([label, Icon, type]) => {
                      const I = Icon as typeof Plus;
                      return (
                        <Button
                          key={String(label)}
                          variant="nav"
                          className="popup-button"
                          onClick={() => open(String(type))}
                        >
                          <I />
                          {String(label)}
                        </Button>
                      );
                    })}
                    <Button variant="nav" className="popup-button" onClick={replay}>
                      <RotateCcw />
                      Replay entrance
                    </Button>
                    <Button
                      variant="nav"
                      className="popup-button"
                      onClick={() => state.setToast("Display: 90%")}
                    >
                      <Monitor />
                      Display: 90%
                    </Button>
                    <div className="popup-button flex items-center px-4 gap-2">
                      <Sparkles size={16} />
                      Glass: Warm
                    </div>
                    <Button asChild variant="nav" className="popup-button">
                      <Link to="/settings" onClick={() => setMenu("")}>
                        <Settings />
                        Settings
                      </Link>
                    </Button>
                  </>
                ) : (
                  <>
                    <div className="card-heading">
                      <h2>CRM Alerts</h2>
                      <span className="badge">3 new</span>
                    </div>
                    {[
                      ["TaxonLabs AI quote awaiting review", "Proposal · 10 minutes ago"],
                      ["Northwind Cloud replied", "Inbox · 24 minutes ago"],
                      ["Weekly revenue report is ready", "Reports · 1 hour ago"],
                    ].map(([title, desc]) => (
                      <div className="alert-item" key={title}>
                        <p>{title}</p>
                        <small>{desc}</small>
                      </div>
                    ))}
                    <Button
                      variant="nav"
                      className="popup-button"
                      onClick={() => {
                        setMenu("");
                        state.setToast("All alerts marked as read");
                      }}
                    >
                      <Check />
                      Mark all as read
                    </Button>
                  </>
                )}
              </div>
            </>
          )}
        </main>
        {state.modal && (
          <div className="modal-overlay" onClick={() => state.setModal("")}>
            <section
              role="dialog"
              aria-modal="true"
              aria-label={
                state.modal === "search"
                  ? "Search workspace"
                  : state.modal === "detail"
                    ? state.detail
                    : `New ${state.modal}`
              }
              className={`modal ${state.modal === "search" ? "command-modal" : ""}`}
              onClick={(e) => e.stopPropagation()}
            >
              {state.modal === "search" ? (
                <>
                  <div className="command-search">
                    <Search size={20} />
                    <input
                      autoFocus
                      placeholder="Search deals, contacts, leads, accounts..."
                      aria-label="Command search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Close search"
                      onClick={() => state.setModal("")}
                    >
                      <X />
                    </Button>
                  </div>
                  <div className="command-body">
                    <p className="command-group">Hottest deals</p>
                    {state.deals
                      .filter((d) => d.name.toLowerCase().includes(query.toLowerCase()))
                      .map((d) => (
                        <Button
                          key={d.name}
                          variant="nav"
                          className="command-row"
                          onClick={() => {
                            state.setDetail(d.name);
                            state.setModal("detail");
                          }}
                        >
                          <span className="avatar">{d.name.slice(0, 2).toUpperCase()}</span>
                          <div>
                            {d.name}
                            <p className="small-label">
                              {d.stage} · {d.owner}
                            </p>
                          </div>
                          <span className="value">${(d.value / 1000).toLocaleString()}k</span>
                        </Button>
                      ))}
                    <p className="command-group">Create</p>
                    {["deal", "lead", "contact", "task"]
                      .filter((t) => `new ${t}`.includes(query.toLowerCase()))
                      .map((t) => (
                        <Button
                          key={t}
                          variant="nav"
                          className="command-row"
                          onClick={() => open(t)}
                        >
                          <Plus />
                          New {t}
                        </Button>
                      ))}
                    <p className="command-group">Workspace</p>
                    {navigation
                      .filter((n) => n.toLowerCase().includes(query.toLowerCase()))
                      .map((n) => (
                        <Button asChild key={n} variant="nav" className="command-row">
                          <Link to={paths[n]} onClick={() => state.setModal("")}>
                            {n}
                          </Link>
                        </Button>
                      ))}
                  </div>
                </>
              ) : state.modal === "detail" ? (
                <>
                  <div className="modal-header">
                    <h2>{state.detail}</h2>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Close detail"
                      onClick={() => state.setModal("")}
                    >
                      <X />
                    </Button>
                  </div>
                  {(() => {
                    const d = state.deals.find((d) => d.name === state.detail);
                    return (
                      <>
                        <div className="kpi-number">
                          {d ? `$${d.value.toLocaleString()}` : "CodeXR relationship overview"}
                        </div>
                        <div className="setting-row">
                          <span>Stage</span>
                          <span className="badge">{d?.stage ?? "Active"}</span>
                        </div>
                        <div className="setting-row">
                          <span>Owner</span>
                          <span>{d?.owner ?? "Aria"}</span>
                        </div>
                        <div className="setting-row">
                          <span>Confidence</span>
                          <span>{d?.score ?? 85}%</span>
                        </div>
                        {d && (
                          <label className="form-field">
                            Move deal
                            <select
                              value={d.stage}
                              onChange={(e) =>
                                state.setDeals((ds) =>
                                  ds.map((item) =>
                                    item.name === d.name
                                      ? { ...item, stage: e.target.value }
                                      : item,
                                  ),
                                )
                              }
                            >
                              {["Discovery", "Proposal", "Negotiation", "Closed Won"].map((s) => (
                                <option key={s}>{s}</option>
                              ))}
                            </select>
                          </label>
                        )}
                      </>
                    );
                  })()}
                  <div className="modal-footer">
                    <Button variant="pill" onClick={() => state.setModal("")}>
                      Done
                    </Button>
                  </div>
                </>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    const name = String(fd.get("name") ?? "").trim();
                    if (!name) return;
                    if (state.modal === "task") {
                      state.setTasks((ts) => [
                        ...ts,
                        {
                          id: Math.max(...ts.map((t) => t.id)) + 1,
                          title: name,
                          detail: String(fd.get("detail") ?? "Today"),
                          done: false,
                          kind: "edit",
                        },
                      ]);
                    } else if (state.modal === "deal") {
                      state.setDeals((ds) => [
                        ...ds,
                        {
                          name,
                          value: Number(fd.get("value") ?? 0),
                          stage: String(fd.get("stage") ?? "Discovery"),
                          owner: String(fd.get("owner") ?? "Aria"),
                          score: 75,
                        },
                      ]);
                    }
                    state.setToast(
                      `${state.modal === "message" ? "Message drafted" : `New ${state.modal} added`}: ${name}`,
                    );
                    state.setModal("");
                  }}
                >
                  <div className="modal-header">
                    <h2>
                      {state.modal === "message"
                        ? "Compose message"
                        : `New ${state.modal === "deal" ? "CRM deal" : state.modal}`}
                    </h2>
                    <Button
                      variant="ghost"
                      size="icon"
                      type="button"
                      aria-label="Close form"
                      onClick={() => state.setModal("")}
                    >
                      <X />
                    </Button>
                  </div>
                  <label className="form-field">
                    {state.modal === "task"
                      ? "Task title"
                      : state.modal === "message"
                        ? "Recipient"
                        : "Name"}
                    <input
                      name="name"
                      autoFocus
                      required
                      placeholder={
                        state.modal === "deal"
                          ? "Company or deal name"
                          : state.modal === "task"
                            ? "Follow up on proposal"
                            : "Enter a name"
                      }
                    />
                  </label>
                  {state.modal === "deal" ? (
                    <>
                      <label className="form-field">
                        Deal value ($)
                        <input name="value" type="number" min="0" required placeholder="58000" />
                      </label>
                      <label className="form-field">
                        Stage
                        <select name="stage">
                          {["Discovery", "Proposal", "Negotiation", "Closed Won"].map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      </label>
                      <label className="form-field">
                        Owner
                        <select name="owner">
                          {["Aria", "Devon", "Liam", "Marcus"].map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      </label>
                    </>
                  ) : (
                    <label className="form-field">
                      {state.modal === "message" ? "Message" : "Details"}
                      <input
                        name="detail"
                        placeholder={state.modal === "task" ? "Today · 3:00 pm" : "Add details"}
                      />
                    </label>
                  )}
                  <div className="modal-footer">
                    <Button variant="glass" type="button" onClick={() => state.setModal("")}>
                      Cancel
                    </Button>
                    <Button variant="pill" type="submit">
                      <Plus />
                      {state.modal === "message" ? "Save draft" : `Create ${state.modal}`}
                    </Button>
                  </div>
                </form>
              )}
            </section>
          </div>
        )}
        {state.toast && (
          <div className="toast" role="status">
            <Check />
            {state.toast}
          </div>
        )}
      </MotionConfig>
    </Context.Provider>
  );
}
export function CRMPage({ view }: { view: View }) {
  const s = useContext(Context);
  if (!s) return null;
  const toggle = (id: number) => s.setTasks((ts) => toggleTask(ts, id));
  const openDeal = (name: string) => {
    s.setDetail(name);
    s.setModal("detail");
  };
  return view === "Dashboard" ? (
    <Dashboard
      tasks={s.tasks}
      toggle={toggle}
      addTask={() => s.setModal("task")}
      newDeal={() => s.setModal("deal")}
      openDeal={openDeal}
    />
  ) : (
    <OtherView
      view={view}
      tasks={s.tasks}
      deals={s.deals}
      toggle={toggle}
      add={s.setModal}
      openDeal={openDeal}
      notify={s.setToast}
      replay={() => s.setEpoch((e) => e + 1)}
    />
  );
}
export function pageHead(name: string) {
  const title = `CodeXR · ${name}`;
  const description = `${name} in the CodeXR glass CRM workspace. Manage sales relationships, deals and revenue.`;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
