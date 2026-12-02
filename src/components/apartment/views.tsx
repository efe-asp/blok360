import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Plus,
  Search,
  Building2,
  Users,
  ArrowUpRight,
  Wallet,
  Wrench,
  Megaphone,
  Download,
  RotateCcw,
  Trash2,
  Check,
  CalendarDays,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { balanceDue, approvePayment, deleteItem, resetDemo } from "@/services/api";
import {
  money,
  dateLabel,
  demoResidentApartmentId,
  ticketStatuses,
} from "@/services/apartment-demo";
import { useApartment } from "./context";
import { Panel, NumberValue } from "./animation";
import { Overview, BuildingCalendar, TaskList } from "./dashboard";
import { RecordForm } from "./forms";
import { viewTitles, type ApartmentView } from "./navigation";
function PageTitle({
  view,
  action,
  label,
}: {
  view: ApartmentView;
  action?: string;
  label?: string;
}) {
  const s = useApartment();
  return (
    <div className="page-title">
      <div>
        <p className="b-eyebrow">{s.data.summary.buildingName.toLocaleUpperCase("tr-TR")}</p>
        <h1>{viewTitles[view]}</h1>
        <p className="subtitle">
          {s.role === "Admin"
            ? "Yönetici çalışma alanı"
            : `Daire ${s.data.apartments.find((a) => a.id === (s.user?.profile.apartmentId ?? demoResidentApartmentId))?.number ?? "—"} · ${s.profile.displayName}`}
        </p>
      </div>
      {action && (
        <Button
          variant="pill"
          onClick={() => {
            s.setSelectedId("");
            s.setModal(action);
          }}
        >
          <Plus />
          {label}
        </Button>
      )}
    </div>
  );
}
function SearchInput({
  value,
  change,
  placeholder,
}: {
  value: string;
  change: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="search-field">
      <Search />
      <input
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => change(e.target.value)}
      />
    </label>
  );
}
function Records({ residents = false }: { residents?: boolean }) {
  const s = useApartment();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Tümü");
  const view = residents ? "residents" : "apartments";
  const rows = s.data.apartments.filter(
    (a) =>
      (!residents || a.residentId) &&
      `${a.number} ${s.data.residents.find((r) => r.apartmentId === a.id)?.fullName ?? ""}`
        .toLocaleLowerCase("tr-TR")
        .includes(query.toLocaleLowerCase("tr-TR")) &&
      (filter === "Tümü" ||
        (filter === "Borçlu" && balanceDue(a.id, s.data) > 0) ||
        (filter === "Boş" && a.status === "Vacant")),
  );
  return (
    <>
      <PageTitle
        view={view}
        action={residents ? "resident" : "apartment"}
        label={residents ? "Sakin Ekle" : "Daire Ekle"}
      />
      <div className="b-mini-stats">
        {[
          { title: "Toplam daire", value: s.data.apartments.length, icon: Building2 },
          { title: "Kayıtlı sakin", value: s.data.residents.length, icon: Users },
          {
            title: "Borçlu daire",
            value: s.data.apartments.filter((a) => balanceDue(a.id, s.data) > 0).length,
            icon: Wallet,
          },
        ].map((metric) => (
          <div key={metric.title}>
            <metric.icon />
            <span>{metric.title}</span>
            <strong>
              <NumberValue value={metric.value} />
            </strong>
          </div>
        ))}
      </div>
      <div className="content-toolbar">
        <div className="segmented">
          {["Tümü", "Borçlu", "Boş"].map((f) => (
            <Button
              variant={f === filter ? "pill" : "nav"}
              size="sm"
              key={f}
              onClick={() => setFilter(f)}
            >
              {f}
            </Button>
          ))}
        </div>
        <SearchInput value={query} change={setQuery} placeholder="Daire veya sakin ara" />
      </div>
      <div className="b-table-wrap">
        <table className="b-table">
          <thead>
            <tr>
              <th>{residents ? "Sakin" : "Daire"}</th>
              <th>{residents ? "İletişim" : "Sakin"}</th>
              <th>{residents ? "Tür" : "Kat / Alan"}</th>
              <th>Durum</th>
              <th>Kalan borç</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => {
              const r = s.data.residents.find((r) => r.apartmentId === a.id);
              const debt = balanceDue(a.id, s.data);
              return (
                <tr key={a.id}>
                  <td>
                    <div className="person-cell">
                      <span className="avatar avatar-gold">
                        {residents ? r?.fullName.slice(0, 2).toLocaleUpperCase("tr-TR") : a.number}
                      </span>
                      <span>
                        <strong>{residents ? r?.fullName : `Daire ${a.number}`}</strong>
                        <small>{residents ? `Daire ${a.number}` : "Güneş Apartmanı"}</small>
                      </span>
                    </div>
                  </td>
                  <td>
                    {residents ? (
                      <span>
                        {r?.email}
                        <small className="b-cell-sub">{r?.phone}</small>
                      </span>
                    ) : (
                      (r?.fullName ?? "Henüz atanmadı")
                    )}
                  </td>
                  <td>
                    {residents
                      ? r?.type === "Owner"
                        ? "Ev sahibi"
                        : "Kiracı"
                      : `${a.floor}. kat · ${a.area} m²`}
                  </td>
                  <td>
                    <span className={`badge ${debt === 0 ? "b-neutral-badge" : ""}`}>
                      {a.status === "Vacant" ? "Boş" : debt > 0 ? "Ödeme bekliyor" : "Güncel"}
                    </span>
                  </td>
                  <td>
                    <strong>
                      <NumberValue value={debt} money />
                    </strong>
                  </td>
                  <td>
                    <Button
                      variant="nav"
                      size="icon"
                      aria-label={
                        residents ? `${r?.fullName} düzenle` : `Daire ${a.number} düzenle`
                      }
                      onClick={() => {
                        s.setSelectedId(residents ? (r?.id ?? "") : a.id);
                        s.setModal(residents ? "resident" : "apartment");
                      }}
                    >
                      <ArrowUpRight />
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 && <div className="empty-state">Kayıt bulunamadı.</div>}
      </div>
    </>
  );
}
function Finance() {
  const s = useApartment();
  const [filter, setFilter] = useState("Tümü");
  const [tab, setTab] = useState("İşlemler");
  const rows = s.data.transactions.filter(
    (t) =>
      filter === "Tümü" ||
      (filter === "Tahsilatlar" && t.type === "Collection") ||
      (filter === "Giderler" && t.type === "Expense") ||
      (filter === "Bildirimler" && t.type === "PaymentNotice"),
  );
  return (
    <>
      <PageTitle view="finance" action="quick" label="İşlem Ekle" />
      <div className="b-finance-stats">
        {[
          { title: "Net Kasa Bakiyesi", value: s.data.summary.cashBalance, dark: true },
          { title: "Aylık Aidat Tahsilatı", value: s.data.summary.monthlyCollection, dark: false },
          {
            title: "Kalan aidat borcu",
            value: s.data.dues.reduce((n, d) => n + d.amount - d.paidAmount, 0),
            dark: false,
          },
        ].map((m, i) => (
          <Panel key={m.title} className={m.dark ? "dark-card" : ""} index={i}>
            <p>{m.title}</p>
            <div className="b-kpi-value">
              <NumberValue value={m.value} money />
            </div>
            <p className="subtitle">Aralık 2026</p>
          </Panel>
        ))}
      </div>
      <div className="content-toolbar">
        <div className="segmented">
          {["İşlemler", "Aidatlar"].map((t) => (
            <Button
              size="sm"
              variant={t === tab ? "pill" : "nav"}
              key={t}
              onClick={() => setTab(t)}
            >
              {t}
            </Button>
          ))}
        </div>
        {tab === "İşlemler" && (
          <select
            className="b-filter"
            aria-label="İşlem türü"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {["Tümü", "Tahsilatlar", "Giderler", "Bildirimler"].map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        )}
      </div>
      <div className="b-table-wrap">
        <table className="b-table">
          <thead>
            <tr>
              <th>{tab === "Aidatlar" ? "Daire / Dönem" : "İşlem"}</th>
              <th>Tarih</th>
              <th>Tür</th>
              <th>Tutar</th>
              <th>Durum</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {tab === "Aidatlar"
              ? s.data.dues
                  .filter((d) => d.paidAmount < d.amount)
                  .map((d) => (
                    <tr key={d.id}>
                      <td>
                        <strong>
                          Daire {s.data.apartments.find((a) => a.id === d.apartmentId)?.number}
                        </strong>
                        <small className="b-cell-sub">{d.period}</small>
                      </td>
                      <td>{dateLabel(d.dueDate)}</td>
                      <td>Aidat</td>
                      <td>
                        <NumberValue value={d.amount - d.paidAmount} money />
                      </td>
                      <td>
                        <span className="badge">Ödeme bekliyor</span>
                      </td>
                      <td>
                        <Button
                          variant="pill"
                          size="sm"
                          onClick={() => {
                            s.setSelectedId(d.apartmentId);
                            s.setModal("collection");
                          }}
                        >
                          Tahsil Et
                        </Button>
                      </td>
                    </tr>
                  ))
              : [...rows].reverse().map((t) => (
                  <tr key={t.id}>
                    <td>
                      <strong>{t.title}</strong>
                      <small className="b-cell-sub">
                        {t.apartmentId
                          ? `Daire ${s.data.apartments.find((a) => a.id === t.apartmentId)?.number}`
                          : "Ortak alan"}
                      </small>
                    </td>
                    <td>{dateLabel(t.date)}</td>
                    <td>
                      {t.type === "Collection"
                        ? "Tahsilat"
                        : t.type === "Expense"
                          ? "Gider"
                          : "Bildirim"}
                    </td>
                    <td>
                      <strong>
                        {t.type === "Expense" ? "−" : "+"}
                        <NumberValue value={t.amount} money />
                      </strong>
                    </td>
                    <td>
                      <span className={`badge ${t.status === "Approved" ? "b-neutral-badge" : ""}`}>
                        {t.status === "Approved" ? "Onaylandı" : "Onay bekliyor"}
                      </span>
                    </td>
                    <td>
                      {t.status === "Pending" && (
                        <Button
                          variant="pill"
                          size="sm"
                          disabled={s.busy}
                          onClick={() => s.execute(() => approvePayment(t.id), "Ödeme onaylandı")}
                        >
                          <Check />
                          Onayla
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
        {tab === "İşlemler" && rows.length === 0 && (
          <div className="empty-state">İşlem bulunamadı.</div>
        )}
      </div>
    </>
  );
}
function Tickets({ own = false }: { own?: boolean }) {
  const s = useApartment();
  const [filter, setFilter] = useState("Aktif");
  const [query, setQuery] = useState("");
  const ownId = s.user?.profile.apartmentId ?? demoResidentApartmentId;
  const rows = s.data.tickets.filter(
    (t) =>
      (!own || t.apartmentId === ownId) &&
      (filter === "Tümü" ||
        (filter === "Aktif" && t.status !== "Resolved") ||
        (filter === "Çözüldü" && t.status === "Resolved")) &&
      t.title.toLocaleLowerCase("tr-TR").includes(query.toLocaleLowerCase("tr-TR")),
  );
  return (
    <>
      <PageTitle view={own ? "request" : "tickets"} action="ticket" label="Arıza Kaydı Aç" />
      <div className="content-toolbar">
        <div className="segmented">
          {["Aktif", "Çözüldü", "Tümü"].map((f) => (
            <Button
              variant={f === filter ? "pill" : "nav"}
              size="sm"
              key={f}
              onClick={() => setFilter(f)}
            >
              {f}
            </Button>
          ))}
        </div>
        <SearchInput value={query} change={setQuery} placeholder="Talep ara" />
      </div>
      <div className="b-ticket-list">
        {rows.map((t, i) => (
          <Panel key={t.id} index={i}>
            <div className="card-heading">
              <span className="b-ticket-icon">
                <Wrench />
              </span>
              <span className="badge">{ticketStatuses[t.status]}</span>
            </div>
            <h3>{t.title}</h3>
            <p className="subtitle">
              Daire {s.data.apartments.find((a) => a.id === t.apartmentId)?.number} · {t.category}
            </p>
            <p className="b-ticket-description">{t.description}</p>
            <div className="card-footer">
              <span>
                {t.priority} · {dateLabel(t.createdAt)}
              </span>
              <Button
                variant="nav"
                size="icon"
                aria-label={`${t.title} detay`}
                onClick={() => {
                  s.setSelectedId(t.id);
                  s.setModal("ticket-detail");
                }}
              >
                <ArrowUpRight />
              </Button>
            </div>
          </Panel>
        ))}
      </div>
      {rows.length === 0 && <div className="empty-state">Bu görünümde talep yok.</div>}
    </>
  );
}
function Announcements({ admin = false }: { admin?: boolean }) {
  const s = useApartment();
  return (
    <div className="b-announcements">
      {[...s.data.announcements].reverse().map((a, i) => (
        <Panel index={i} key={a.id}>
          <div className="card-heading">
            <div className="b-detail-title">
              <Megaphone />
              <h3>{a.title}</h3>
            </div>
            {admin && (
              <Button
                variant="nav"
                size="icon"
                aria-label={`${a.title} sil`}
                disabled={s.busy}
                onClick={() => {
                  if (window.confirm("Bu duyuru silinsin mi?"))
                    s.execute(() => deleteItem("announcements", a.id), "Duyuru silindi");
                }}
              >
                <Trash2 />
              </Button>
            )}
          </div>
          <p className="b-announcement-body">{a.body}</p>
          <div className="card-footer">
            <span>{dateLabel(a.date)}</span>
            <span className="badge b-neutral-badge">Tüm sakinler</span>
          </div>
        </Panel>
      ))}
      {s.data.announcements.length === 0 && <div className="empty-state">Henüz duyuru yok.</div>}
    </div>
  );
}
function ResidentHome() {
  const s = useApartment();
  const ownId = s.user?.profile.apartmentId ?? demoResidentApartmentId;
  const apartment = s.data.apartments.find((a) => a.id === ownId);
  const debt = balanceDue(ownId, s.data);
  return (
    <>
      <PageTitle view="home" />
      <div className="b-resident-summary">
        <Panel className="dark-card">
          <Building2 />
          <p className="subtitle">{s.data.summary.buildingName}</p>
          <div className="b-kpi-value">
            Daire <NumberValue value={apartment?.number ?? 0} />
          </div>
          <span>
            {apartment?.floor}. kat · {apartment?.area} m²
          </span>
        </Panel>
        <Panel index={1}>
          <p>Toplam Borcum</p>
          <div className="b-kpi-value">
            <NumberValue value={debt} money />
          </div>
          <p className="subtitle">
            Aylık aidat · <NumberValue value={s.data.summary.monthlyDue} money />
          </p>
          <Button asChild variant="pill" className="b-margin-top">
            <Link to="/odeme-bildirimi">
              <Wallet />
              Ödeme Bildir
            </Link>
          </Button>
        </Panel>
        <Panel index={2}>
          <p>Açık Taleplerim</p>
          <div className="b-kpi-value">
            <NumberValue
              value={
                s.data.tickets.filter((t) => t.apartmentId === ownId && t.status !== "Resolved")
                  .length
              }
            />
          </div>
          <Button asChild variant="glass" className="b-margin-top">
            <Link to="/ariza-kaydi">
              <Wrench />
              Taleplerim
            </Link>
          </Button>
        </Panel>
      </div>
      <h2 className="b-section-heading">Aidat Dökümü</h2>
      <div className="b-table-wrap">
        <table className="b-table">
          <thead>
            <tr>
              <th>Dönem</th>
              <th>Son ödeme</th>
              <th>Aidat</th>
              <th>Ödenen</th>
              <th>Kalan</th>
            </tr>
          </thead>
          <tbody>
            {s.data.dues
              .filter((d) => d.apartmentId === ownId)
              .map((d) => (
                <tr key={d.id}>
                  <td>{d.period}</td>
                  <td>{dateLabel(d.dueDate)}</td>
                  <td>
                    <NumberValue value={d.amount} money />
                  </td>
                  <td>
                    <NumberValue value={d.paidAmount} money />
                  </td>
                  <td>
                    <span className="badge">
                      <NumberValue value={d.amount - d.paidAmount} money />
                    </span>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <h2 className="b-section-heading">Bina Duyuruları</h2>
      <Announcements />
    </>
  );
}
function Payment() {
  const s = useApartment();
  const ownId = s.user?.profile.apartmentId ?? demoResidentApartmentId;
  return (
    <>
      <PageTitle view="payment" />
      <div className="b-payment-layout">
        <section className="b-form-section">
          <h2>Ödeme bilgileri</h2>
          <RecordForm kind="payment" inline />
        </section>
        <section>
          <div className="b-payment-balance">
            <Wallet />
            <span>Kalan Borcum</span>
            <strong>
              <NumberValue value={balanceDue(ownId, s.data)} money />
            </strong>
          </div>
          <h2 className="b-section-heading">Bildirimlerim</h2>
          {s.data.transactions
            .filter(
              (t) =>
                t.apartmentId === ownId && (t.type === "PaymentNotice" || t.type === "Collection"),
            )
            .map((t) => (
              <div className="b-simple-row" key={t.id}>
                <span>
                  {t.title}
                  <small className="b-cell-sub">
                    {dateLabel(t.date)} · {t.status === "Pending" ? "Onay bekliyor" : "Onaylandı"}
                  </small>
                </span>
                <strong>
                  <NumberValue value={t.amount} money />
                </strong>
              </div>
            ))}
        </section>
      </div>
    </>
  );
}
function Settings() {
  const s = useApartment();
  const [accent, setAccent] = useState(0);
  const [zoom, setZoom] = useState(90);
  const exportData = () => {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(s.data, null, 2)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "blok360-veriler.json";
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <>
      <PageTitle view="settings" />
      <div className="b-settings">
        <section>
          <h2>Görünüm</h2>
          <div className="setting-row">
            <span>Cam Vurgu Rengi</span>
            <div className="swatches">
              {["Güneş Altını", "Bal", "Limon", "Kum"].map((color, i) => (
                <Button
                  variant="nav"
                  size="icon"
                  className={`swatch ${["", "swatch-honey", "swatch-lemon", "swatch-sand"][i]} ${accent === i ? "b-swatch-selected" : ""}`}
                  key={color}
                  aria-label={color}
                  aria-pressed={accent === i}
                  title={color}
                  onClick={() => {
                    setAccent(i);
                    document.documentElement.dataset["accent"] = String(i);
                  }}
                />
              ))}
            </div>
          </div>
          <label className="setting-row">
            <span>
              Görünüm Yoğunluğu <strong>{zoom}%</strong>
            </span>
            <input
              aria-label="Görünüm yoğunluğu"
              type="range"
              min="76"
              max="100"
              value={zoom}
              onChange={(e) => {
                setZoom(Number(e.target.value));
                document.documentElement.dataset["density"] = `${e.target.value}%`;
              }}
            />
          </label>
          <label className="setting-row">
            <span>Azaltılmış Hareket</span>
            <input
              type="checkbox"
              checked={s.reduced}
              onChange={(e) => {
                s.setReduced(e.target.checked);
                s.setEpoch((v) => v + 1);
              }}
            />
          </label>
          <Button variant="glass" className="b-margin-top" onClick={() => s.setEpoch((v) => v + 1)}>
            <RotateCcw />
            Açılışı Tekrarla
          </Button>
        </section>
        <section>
          <h2>Hesabım</h2>
          <div className="setting-row">
            <span>Profil</span>
            <Button variant="nav" size="sm" onClick={() => s.setModal("profile")}>
              Düzenle
              <ArrowUpRight />
            </Button>
          </div>
          <div className="setting-row">
            <span>Hesap rolü</span>
            <span className="badge">
              {s.isDemo ? "Demo" : s.user?.role === "Admin" ? "Yönetici" : "Daire Sakini"}
            </span>
          </div>
          {s.role === "Admin" && (
            <>
              <h2 className="b-section-heading">Çalışma Alanı Verileri</h2>
              <Button variant="glass" className="b-margin-top" onClick={exportData}>
                <Download />
                Verileri Dışa Aktar
              </Button>
              {s.isDemo && (
                <Button
                  variant="nav"
                  className="b-margin-top"
                  onClick={() => {
                    if (window.confirm("Deneme değişiklikleri sıfırlansın mı?")) {
                      resetDemo();
                      s.setNotice("Demo verileri sıfırlandı");
                      s.setEpoch((v) => v + 1);
                    }
                  }}
                >
                  <RotateCcw />
                  Demo Verilerini Sıfırla
                </Button>
              )}
            </>
          )}
        </section>
      </div>
    </>
  );
}
export function ApartmentPage({ view }: { view: ApartmentView }) {
  const s = useApartment();
  const adminViews: ApartmentView[] = [
    "overview",
    "apartments",
    "residents",
    "finance",
    "tickets",
    "calendar",
    "tasks",
  ];
  if (s.role === "Resident" && adminViews.includes(view)) return <ResidentHome />;
  switch (view) {
    case "overview":
      return <Overview />;
    case "apartments":
      return <Records />;
    case "residents":
      return <Records residents />;
    case "finance":
      return <Finance />;
    case "tickets":
      return <Tickets />;
    case "tasks":
      return (
        <>
          <PageTitle view={view} action="task" label="Görev Ekle" />
          <TaskList full />
        </>
      );
    case "calendar":
      return (
        <>
          <PageTitle view={view} action="announcement" label="Duyuru Yayınla" />
          <section className="b-calendar-section">
            <div className="card-heading">
              <h2>Haftalık Plan</h2>
              <Button variant="glass" size="sm" onClick={() => s.setModal("event")}>
                <Plus />
                Etkinlik Ekle
              </Button>
            </div>
            <BuildingCalendar />
          </section>
          <h2 className="b-section-heading">Duyurular</h2>
          <Announcements admin />
        </>
      );
    case "home":
      return <ResidentHome />;
    case "payment":
      return <Payment />;
    case "request":
      return <Tickets own />;
    case "announcements":
      return (
        <>
          <PageTitle view={view} />
          <Announcements />
        </>
      );
    case "settings":
      return <Settings />;
  }
}
