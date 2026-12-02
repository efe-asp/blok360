import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, MotionConfig } from "framer-motion";
import {
  Building2,
  Settings,
  Bell,
  UserRound,
  RotateCcw,
  LogOut,
  Search,
  X,
  ArrowUpRight,
  Check,
  Wallet,
  Wrench,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import room from "@/assets/living-room.asset.json";
import { signOut } from "@/services/auth";
import { useApartment } from "./context";
import { adminNav, residentNav } from "./navigation";
import { ApartmentModal } from "./forms";
import { PageTransition, CountUpNumber } from "./animation";
export function ApartmentWorkspace({ children }: { children: ReactNode }) {
  const s = useApartment();
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [menu, setMenu] = useState("");
  const [query, setQuery] = useState("");
  const [read, setRead] = useState(false);
  const login = location.pathname === "/giris";
  const navigation = s.role === "Admin" ? adminNav : residentNav;
  const openTickets = s.data.tickets.filter((t) => t.status !== "Resolved").length;
  useEffect(() => {
    setMenu("");
    setQuery("");
    s.setSelectedId("");
    s.setModal("");
  }, [location.pathname]);
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu("");
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && !login) {
        e.preventDefault();
        setMenu("search");
      }
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [login]);
  async function switchRole(role: "Admin" | "Resident") {
    if (!s.isDemo) return;
    s.setRole(role);
    s.setEpoch((v) => v + 1);
    setMenu("");
    await navigate({ to: role === "Admin" ? "/" : "/dairem" });
  }
  async function logout() {
    await queryClient.cancelQueries();
    queryClient.clear();
    try {
      await signOut(s.isDemo);
    } catch {
      s.setNotice("Oturum kapatıldı.");
    }
    s.setUser(null);
    setMenu("");
    await navigate({ to: "/giris", replace: true });
  }
  const results = s.data.apartments
    .filter(
      (a) =>
        s.role === "Admin" &&
        `${a.number} ${s.data.residents.find((r) => r.apartmentId === a.id)?.fullName ?? ""}`
          .toLocaleLowerCase("tr-TR")
          .includes(query.toLocaleLowerCase("tr-TR")),
    )
    .slice(0, 6);
  return (
    <MotionConfig reducedMotion={s.reduced ? "always" : "user"}>
      <img className="room-backdrop b-room-backdrop" src={room.url} alt="" />
      <div className="room-shade" />
      {login ? (
        children
      ) : (
        <main className="workspace b-workspace">
          <header className="workspace-header">
            <Button asChild variant="glass" className="brand b-brand">
              <Link to={s.role === "Admin" ? "/" : "/dairem"}>
                <Building2 />
                Blok360
              </Link>
            </Button>
            <nav className="nav-pill" aria-label="Ana menü">
              {navigation.map((item) => (
                <Button
                  asChild
                  variant={location.pathname === item.path ? "pill" : "nav"}
                  className="nav-button"
                  key={item.path}
                >
                  <Link to={item.path} onClick={() => s.setEpoch((v) => v + 1)}>
                    {item.label}
                    {item.path === "/talepler" && (
                      <span className="badge nav-badge">
                        <CountUpNumber key={`${s.role}-${s.epoch}`} value={openTickets} />
                      </span>
                    )}
                    {item.path === "/gorevler" && (
                      <span className="badge nav-badge">
                        <CountUpNumber key={`${s.role}-${s.epoch}`} value={s.data.tasks.length} />
                      </span>
                    )}
                  </Link>
                </Button>
              ))}
            </nav>
            <div className="header-actions">
              <Button
                asChild
                variant={location.pathname === "/settings" ? "pill" : "glass"}
                className="setting-button"
              >
                <Link to="/settings" onClick={() => s.setEpoch((v) => v + 1)}>
                  <Settings />
                  <span>Ayarlar</span>
                </Link>
              </Button>
              <Button
                variant="nav"
                className="icon-glass"
                aria-label="Ara"
                title="Ara"
                onClick={() => setMenu("search")}
              >
                <Search />
              </Button>
              <Button
                variant="nav"
                className="icon-glass notification-button"
                aria-label="Bildirimler"
                onClick={() => setMenu((m) => (m === "alerts" ? "" : "alerts"))}
              >
                <Bell />
                {!read && <span className="notification-dot" />}
              </Button>
              <Button
                variant="nav"
                className="icon-glass"
                aria-label="Profil menüsü"
                onClick={() => setMenu((m) => (m === "profile" ? "" : "profile"))}
              >
                <UserRound />
              </Button>
            </div>
          </header>
          <div className="b-status-line">
            <span>{s.data.summary.buildingName}</span>
            <span>
              <span className="b-live-dot" />
              {s.isDemo ? "Demo" : "Bağlı"} · {s.role === "Admin" ? "Yönetici" : "Daire Sakini"}
            </span>
          </div>
          <AnimatePresence mode="wait">
            <PageTransition
              key={`${location.pathname}-${s.role}-${s.epoch}`}
              activeTab={`${location.pathname}-${s.role}-${s.epoch}`}
            >
              {children}
            </PageTransition>
          </AnimatePresence>
          {menu && (
            <>
              <div className="popup-dismiss" onClick={() => setMenu("")} />
              <div
                className={`popup ${menu === "search" ? "b-search-popup" : ""}`}
                role="dialog"
                aria-label={
                  menu === "profile" ? "Profil" : menu === "search" ? "Arama" : "Bildirimler"
                }
              >
                {menu === "profile" ? (
                  <>
                    <div className="profile-heading">
                      <span className="avatar avatar-gold">B</span>
                      <div>
                        <h3>{s.profile.displayName}</h3>
                        <p className="subtitle">
                          JWT rolü:{" "}
                          {s.user
                            ? s.user.role === "Admin"
                              ? "Yönetici"
                              : "Daire Sakini"
                            : "Bağlı değil · Demo"}
                        </p>
                      </div>
                    </div>
                    <p className="b-popup-label">Görünüm</p>
                    <div className="segmented">
                      {[
                        { role: "Admin", label: "Yönetici" },
                        { role: "Resident", label: "Daire Sakini" },
                      ].map((option) => (
                        <Button
                          variant={s.role === option.role ? "pill" : "nav"}
                          size="sm"
                          key={option.role}
                          disabled={!s.isDemo}
                          aria-pressed={s.role === option.role}
                          onClick={() => switchRole(option.role as "Admin" | "Resident")}
                        >
                          {option.label}
                        </Button>
                      ))}
                    </div>
                    <Button
                      variant="nav"
                      className="popup-button"
                      onClick={() => {
                        setMenu("");
                        s.setModal("profile");
                      }}
                    >
                      <UserRound />
                      Profilim
                    </Button>
                    <Button
                      variant="nav"
                      className="popup-button"
                      onClick={() => {
                        s.setEpoch((v) => v + 1);
                        setMenu("");
                      }}
                    >
                      <RotateCcw />
                      Açılışı Tekrarla
                    </Button>
                    <Button asChild variant="nav" className="popup-button">
                      <Link to="/settings" onClick={() => s.setEpoch((v) => v + 1)}>
                        <Settings />
                        Ayarlar
                      </Link>
                    </Button>
                    <Button variant="nav" className="popup-button" onClick={logout}>
                      <LogOut />
                      Çıkış Yap
                    </Button>
                  </>
                ) : menu === "alerts" ? (
                  <>
                    <div className="card-heading">
                      <h3>Bildirimler</h3>
                      <span className="badge">{read ? 0 : s.data.announcements.length}</span>
                    </div>
                    {s.data.announcements.slice(-3).map((a) => (
                      <div className="alert-item" key={a.id}>
                        <p>{a.title}</p>
                        <small>{a.date}</small>
                      </div>
                    ))}
                    <Button
                      variant="nav"
                      className="popup-button"
                      onClick={() => {
                        setRead(true);
                        setMenu("");
                        s.setNotice("Bildirimler okundu olarak işaretlendi");
                      }}
                    >
                      <Check />
                      Okundu İşaretle
                    </Button>
                  </>
                ) : (
                  <>
                    <div className="command-search">
                      <Search />
                      <input
                        autoFocus
                        aria-label="Daire ve sakin ara"
                        placeholder="Daire, sakin veya sayfa ara…"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                      />
                      <Button
                        variant="nav"
                        size="icon"
                        aria-label="Aramayı kapat"
                        onClick={() => setMenu("")}
                      >
                        <X />
                      </Button>
                    </div>
                    <p className="command-group">Sayfalar</p>
                    {navigation
                      .filter((n) =>
                        n.label
                          .toLocaleLowerCase("tr-TR")
                          .includes(query.toLocaleLowerCase("tr-TR")),
                      )
                      .map((n) => (
                        <Button asChild variant="nav" className="command-row" key={n.path}>
                          <Link to={n.path} onClick={() => setMenu("")}>
                            {n.label}
                            <ArrowUpRight />
                          </Link>
                        </Button>
                      ))}
                    {results.length > 0 && <p className="command-group">Daireler & Sakinler</p>}
                    {results.map((a) => (
                      <Button
                        variant="nav"
                        className="command-row"
                        key={a.id}
                        onClick={() => {
                          s.setSelectedId(a.id);
                          s.setModal("apartment");
                          setMenu("");
                        }}
                      >
                        <Building2 />
                        Daire {a.number} ·{" "}
                        {s.data.residents.find((r) => r.apartmentId === a.id)?.fullName ?? "Boş"}
                      </Button>
                    ))}
                  </>
                )}
              </div>
            </>
          )}
        </main>
      )}
      <ApartmentModal />
      {s.notice && (
        <div className="toast" role="status">
          <Check />
          {s.notice}
        </div>
      )}
    </MotionConfig>
  );
}
