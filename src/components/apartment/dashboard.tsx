import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Building2,
  Wallet,
  Wrench,
  Plus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  ArrowUpRight,
  CalendarDays,
  Clock,
  Circle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { updateItem } from "@/services/api";
import { calendarDays, dateLabel, money } from "@/services/apartment-demo";
import { useApartment } from "./context";
import {
  Panel,
  CountUpNumber,
  Entrance,
  EntranceGroup,
  AnimatedBar,
  AnimatedFill,
  COUNT_DURATION,
} from "./animation";
export function TaskList({ full = false }: { full?: boolean }) {
  const s = useApartment();
  const completed = s.data.tasks.filter((t) => t.done).length;
  return (
    <div className={`task-panel b-tasks ${full ? "b-tasks-full" : ""}`}>
      <div className="card-heading">
        <h3>Yönetici Yapılacaklar</h3>
        <span className="badge">
          <CountUpNumber value={completed} />/<CountUpNumber value={s.data.tasks.length} />
        </span>
      </div>
      <EntranceGroup className="task-list" list>
        {s.data.tasks.map((t) => (
          <Entrance className={`task-row ${t.done ? "task-done" : ""}`} key={t.id}>
            <span className="task-icon">
              <Clock />
            </span>
            <div className="task-description">
              {t.title}
              <small>{dateLabel(t.dueDate)}</small>
            </div>
            <Button
              variant="nav"
              className={`task-check ${t.done ? "checked" : ""}`}
              role="checkbox"
              aria-checked={t.done}
              aria-label={t.title}
              disabled={s.busy}
              onClick={() =>
                s.execute(
                  () => updateItem("tasks", t.id, { done: !t.done }),
                  t.done ? "Görev yeniden açıldı" : "Görev tamamlandı",
                )
              }
            >
              {t.done && <Check />}
            </Button>
            {full && (
              <Button
                variant="nav"
                size="icon"
                aria-label={`${t.title} düzenle`}
                onClick={() => {
                  s.setSelectedId(t.id);
                  s.setModal("task");
                }}
              >
                <ArrowUpRight />
              </Button>
            )}
          </Entrance>
        ))}
      </EntranceGroup>
      <Button
        variant="nav"
        className="add-task"
        onClick={() => {
          s.setSelectedId("");
          s.setModal("task");
        }}
      >
        <Plus /> Görev Ekle
      </Button>
    </div>
  );
}
export function BuildingCalendar() {
  const s = useApartment();
  const [offset, setOffset] = useState(0);
  const monday = new Date("2026-11-30T12:00:00");
  monday.setDate(monday.getDate() + offset * 7);
  const dates = calendarDays.map((_, i) => {
    const date = new Date(monday);
    date.setDate(date.getDate() + i);
    return date;
  });
  const events = s.data.events.filter((e) =>
    dates.some((d) => d.toISOString().slice(0, 10) === e.date),
  );
  return (
    <div className="b-calendar">
      <div className="calendar-toolbar">
        <h3>Bina Takvimi</h3>
        <div className="title-actions">
          <Button
            variant="nav"
            size="icon"
            aria-label="Önceki hafta"
            onClick={() => setOffset((o) => o - 1)}
          >
            <ChevronLeft />
          </Button>
          <span>{monday.toLocaleDateString("tr-TR", { day: "numeric", month: "short" })}</span>
          <Button
            variant="nav"
            size="icon"
            aria-label="Sonraki hafta"
            onClick={() => setOffset((o) => o + 1)}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
      <div className="b-week-days">
        <span />
        <>
          {dates.map((date, i) => (
            <span key={i}>
              {calendarDays[i]}
              <b className={i === 2 && offset === 0 ? "today" : ""}>{date.getDate()}</b>
            </span>
          ))}
        </>
      </div>
      <div className="b-week-grid">
        <div className="time-column">
          {["09:00", "11:00", "13:00", "15:00"].map((hour) => (
            <span key={hour}>{hour}</span>
          ))}
        </div>
        {calendarDays.map((d) => (
          <div className="day-column" key={d} />
        ))}
        <div className="b-events">
          {events.map((event, i) => (
            <Button
              variant="nav"
              key={event.id}
              className={`b-event b-event-${i % 3}`}
              onClick={() => {
                s.setSelectedId(event.id);
                s.setModal("event-detail");
              }}
            >
              <CalendarDays />
              <span>
                {event.title}
                <small>
                  {dateLabel(event.date).replace(" 2026", "")} · {event.startHour}:00
                </small>
              </span>
            </Button>
          ))}
        </div>
      </div>
      {events.length === 0 && <p className="subtitle">Bu hafta planlanmış etkinlik yok.</p>}
    </div>
  );
}
function Operations() {
  const s = useApartment();
  const [expanded, setExpanded] = useState("Geciken Aidatlar");
  const overdue = s.data.apartments
    .map((a) => ({
      ...a,
      debt: s.data.dues
        .filter((d) => d.apartmentId === a.id)
        .reduce((n, d) => n + d.amount - d.paidAmount, 0),
    }))
    .filter((a) => a.debt > 0);
  const sections = [
    "Geciken Aidatlar",
    "Son Ortak Giderler",
    "Aktif Arıza Kayıtları",
    "Bakım & Sözleşmeler",
  ];
  return (
    <div className="b-accordion">
      {sections.map((title) => (
        <div key={title}>
          <Button
            variant="nav"
            className={`accordion-button ${title === expanded ? "open" : ""}`}
            aria-expanded={title === expanded}
            onClick={() => setExpanded((v) => (v === title ? "" : title))}
          >
            <span className="accordion-dot" />
            {title}
            <ChevronDown />
          </Button>
          {title === expanded && (
            <div className="b-accordion-content">
              {title === "Geciken Aidatlar"
                ? overdue.slice(0, 3).map((a) => (
                    <Button
                      variant="nav"
                      className="deal-row"
                      key={a.id}
                      onClick={() => {
                        s.setSelectedId(a.id);
                        s.setModal("collection");
                      }}
                    >
                      <span className="deal-row-icon">
                        <Building2 />
                      </span>
                      <span>
                        Daire <CountUpNumber value={a.number} />
                        <small>
                          {s.data.residents.find((r) => r.apartmentId === a.id)?.fullName}
                        </small>
                      </span>
                      <strong className="b-row-value">
                        <CountUpNumber value={a.debt} money />
                      </strong>
                    </Button>
                  ))
                : title === "Son Ortak Giderler"
                  ? s.data.transactions
                      .filter((t) => t.type === "Expense")
                      .slice(-3)
                      .map((t) => (
                        <div className="b-simple-row" key={t.id}>
                          <span>{t.title}</span>
                          <strong>
                            <CountUpNumber value={t.amount} money />
                          </strong>
                        </div>
                      ))
                  : title === "Aktif Arıza Kayıtları"
                    ? s.data.tickets
                        .filter((t) => t.status !== "Resolved")
                        .slice(0, 3)
                        .map((t) => (
                          <Button
                            variant="nav"
                            className="deal-row"
                            key={t.id}
                            onClick={() => {
                              s.setSelectedId(t.id);
                              s.setModal("ticket-detail");
                            }}
                          >
                            <Wrench />
                            <span>
                              {t.title}
                              <small>{t.category}</small>
                            </span>
                          </Button>
                        ))
                    : s.data.events
                        .filter((e) => e.kind === "Maintenance")
                        .map((e) => (
                          <div className="alert-item" key={e.id}>
                            <p>{e.title}</p>
                            <small>{dateLabel(e.date)}</small>
                          </div>
                        ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
export function Overview() {
  const s = useApartment();
  const d = s.data.summary;
  const [month, setMonth] = useState("Bu Ay");
  const [category, setCategory] = useState(0);
  const categories = ["Tüm talepler", "Asansör", "Elektrik", "Su tesisatı", "Ortak alan"];
  const selected = categories[category];
  const filteredTickets = s.data.tickets.filter((t) => category === 0 || t.category === selected);
  const total = filteredTickets.length;
  const resolved = filteredTickets.filter((t) => t.status === "Resolved").length;
  const openTickets = s.data.tickets.filter((t) => t.status !== "Resolved").length;
  const preference = useReducedMotion();
  return (
    <>
      <Entrance className="page-title b-welcome">
        <div>
          <p className="b-eyebrow">
            <span className="b-live-dot" /> YÖNETİM PANELİ
          </p>
          <h1>
            Hoş geldin, Yönetici<span className="b-heading-dot">.</span>
          </h1>
          <p className="subtitle">{d.buildingName} · Yönetim Özeti</p>
        </div>
        <Button variant="pill" className="deal-button" onClick={() => s.setModal("quick")}>
          <span className="plus-disc">
            <Plus />
          </span>{" "}
          Hızlı İşlem
        </Button>
      </Entrance>
      <Entrance className="b-overview">
        <div className="b-progress-pair">
          {[
            { title: "Aidat Tahsilatı", value: d.collectionPercent, type: "dark" },
            { title: "Gider Bütçesi", value: d.expensePercent, type: "gold" },
          ].map((p) => (
            <div key={p.title}>
              <div className="b-progress-caption">
                <span>{p.title}</span>
                <strong>
                  <CountUpNumber value={p.value} percent />
                </strong>
              </div>
              <div className="b-progress-track">
                <AnimatedFill className={`b-progress-fill ${p.type}`} value={p.value} />
              </div>
            </div>
          ))}
        </div>
        <div className="big-metrics b-metrics">
          {[
            { icon: Building2, value: d.apartmentCount, title: "Daire" },
            { icon: Wrench, value: openTickets, title: "Açık Talep" },
            { icon: Wallet, value: d.cashBalance, title: "Kasa", money: true },
          ].map((metric) => (
            <div key={metric.title}>
              <div className="big-number">
                <CountUpNumber value={metric.value} money={metric.money ?? false} />
              </div>
              <p className="metric-label">
                <metric.icon />
                {metric.title}
              </p>
            </div>
          ))}
        </div>
      </Entrance>
      <div className="dashboard-grid b-kpis">
        <Panel className="kpi-card" index={0}>
          <div className="card-heading">
            <h3>Net Kasa Bakiyesi</h3>
            <ArrowUpRight size={15} />
          </div>
          <div className="b-kpi-value">
            <CountUpNumber
              value={month === "Bu Ay" ? d.cashBalance : d.previousCashBalance}
              money
            />
            <span className="badge">
              +<CountUpNumber value={d.balanceChange} />%
            </span>
          </div>
          <p className="subtitle">Güncel bakiye · {month.toLocaleLowerCase("tr-TR")}</p>
          <div className="b-balance-scale">
            <AnimatedFill value={84} className="b-balance-fill" />
          </div>
          <div className="card-footer b-period">
            {["Geçen Ay", "Bu Ay"].map((m) => (
              <Button
                variant={month === m ? "pill" : "nav"}
                key={m}
                size="sm"
                onClick={() => setMonth(m)}
              >
                {m}
              </Button>
            ))}
          </div>
        </Panel>
        <Panel className="kpi-card" index={1}>
          <div className="card-heading">
            <h3>Aylık Aidat Tahsilatı</h3>
            <Wallet size={15} />
          </div>
          <div className="b-kpi-value">
            <CountUpNumber value={d.monthlyCollection} money />
            <span className="badge">
              <CountUpNumber value={d.paidApartmentCount} />/
              <CountUpNumber value={d.apartmentCount} /> daire
            </span>
          </div>
          <p className="subtitle">
            <CountUpNumber value={d.monthlyDue} money /> aylık aidat
          </p>
          <div className="b-collection-chart">
            {d.weeklyCollection.map((height, i) => (
              <div key={i}>
                <div className="b-needle-track">
                  <AnimatedBar value={height} className="b-needle" />
                </div>
                <small>{calendarDays[i]}</small>
              </div>
            ))}
          </div>
        </Panel>
        <Panel className="kpi-card b-ring-card" index={2}>
          <div className="card-heading">
            <h3>Arıza & Talep Çözümü</h3>
            <Wrench size={15} />
          </div>
          <div className="b-ring">
            <svg viewBox="0 0 120 120" aria-label="Çözülen talepler">
              <circle cx="60" cy="60" r="47" className="b-ring-track" />
              <motion.circle
                cx="60"
                cy="60"
                r="47"
                className="b-ring-fill"
                pathLength="1"
                strokeDasharray="1"
                initial={{ strokeDashoffset: 1 }}
                animate={{ strokeDashoffset: total ? 1 - resolved / total : 1 }}
                transition={{
                  duration: s.reduced || preference ? 0 : COUNT_DURATION,
                  ease: "easeOut",
                }}
              />
            </svg>
            <div>
              <strong>
                <CountUpNumber value={resolved} /> / <CountUpNumber value={total} />
              </strong>
              <small>Talep</small>
            </div>
          </div>
          <div className="b-ring-footer">
            <Button
              variant="nav"
              size="icon"
              aria-label="Önceki kategori"
              onClick={() => setCategory((c) => (c + categories.length - 1) % categories.length)}
            >
              <ChevronLeft />
            </Button>
            <span>
              {selected}
              <small className="badge">
                <CountUpNumber value={total - resolved} /> bekliyor
              </small>
            </span>
            <Button
              variant="nav"
              size="icon"
              aria-label="Sonraki kategori"
              onClick={() => setCategory((c) => (c + 1) % categories.length)}
            >
              <ChevronRight />
            </Button>
          </div>
        </Panel>
        <Panel className="kpi-card" index={3}>
          <div className="card-heading">
            <h3>Zamanında Ödeme</h3>
            <Clock size={15} />
          </div>
          <div className="b-kpi-value">
            <CountUpNumber value={d.onTimePercent} percent />
            <span className="badge">
              +<CountUpNumber value={d.onTimeChange} />%
            </span>
          </div>
          <p className="subtitle">geçen aya göre</p>
          <div className="b-payment-chart">
            {d.paymentHistory.map((value, i) => (
              <div key={i}>
                <AnimatedBar value={value} className="b-capsule-bar" />
              </div>
            ))}
          </div>
          <div className="b-chart-caption">
            <span>Son 7 ay</span>
            <span>Aralık</span>
          </div>
        </Panel>
      </div>
      <div className="b-operations">
        <Panel index={4} className="b-operation-panel">
          <Operations />
        </Panel>
        <Panel index={5} className="b-operation-panel">
          <BuildingCalendar />
        </Panel>
        <Panel index={6} className="b-task-frame">
          <TaskList />
        </Panel>
      </div>
      <section className="b-bottom-band">
        <div>
          <Circle size={14} />
          <strong>Güneş Apartmanı</strong>
          <span>Her şey bir arada, hayat yolunda.</span>
        </div>
        <span>
          {s.isDemo
            ? "Demo çalışma alanı · Değişiklikler bu oturumda geçerlidir"
            : "Güvenli çalışma alanı"}
        </span>
      </section>
    </>
  );
}
