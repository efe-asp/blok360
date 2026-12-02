import { useEffect, useRef, useState, type FormEvent } from "react";
import { X, Plus, Wallet, Megaphone, Check, Wrench, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createItem, updateItem } from "@/services/api";
import { saveProfile } from "@/services/auth";
import {
  demoResidentApartmentId,
  dateLabel,
  money,
  ticketStatuses,
} from "@/services/apartment-demo";
import type { TicketDto } from "@/types/apartment";
import { useApartment } from "./context";
const modalTitles: Record<string, string> = {
  quick: "Hızlı İşlem",
  collection: "Aidat Tahsilatı Gir",
  expense: "Gider Ekle",
  announcement: "Duyuru Yayınla",
  task: "Görev",
  apartment: "Daire",
  resident: "Sakin",
  ticket: "Arıza Kaydı Aç",
  "ticket-detail": "Talep Detayı",
  event: "Etkinlik Ekle",
  "event-detail": "Etkinlik Detayı",
  payment: "Ödeme Bildirimi",
  profile: "Profilim",
};
export function RecordForm({
  kind,
  inline = false,
  onSaved,
}: {
  kind: string;
  inline?: boolean;
  onSaved?: () => void;
}) {
  const s = useApartment();
  const [error, setError] = useState("");
  const task = s.data.tasks.find((t) => t.id === s.selectedId);
  const apartment = s.data.apartments.find((a) => a.id === s.selectedId);
  const resident = s.data.residents.find((r) => r.id === s.selectedId);
  const ownId = s.user?.profile.apartmentId ?? demoResidentApartmentId;
  const isEdit = Boolean(s.selectedId) && ["task", "apartment", "resident"].includes(kind);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = e.currentTarget;
    const fd = new FormData(form);
    const text = (name: string) => String(fd.get(name) ?? "").trim();
    const title = text("title");
    const today = new Date().toISOString().slice(0, 10);
    const apartmentId = s.role === "Resident" ? ownId : text("apartmentId");
    const amount = Number(fd.get("amount"));
    if (
      ["collection", "expense", "payment"].includes(kind) &&
      (!Number.isFinite(amount) || amount <= 0)
    ) {
      setError("Geçerli bir tutar girin.");
      return;
    }
    if (["announcement", "task", "ticket", "event", "expense"].includes(kind) && !title) {
      setError("Başlık boş bırakılamaz.");
      return;
    }
    const ok = await s.execute(
      async () => {
        switch (kind) {
          case "collection":
          case "expense":
          case "payment":
            return createItem("transactions", {
              title:
                title ||
                (kind === "payment" ? "Banka havalesi · Ödeme bildirimi" : "Aidat tahsilatı"),
              apartmentId: kind === "expense" ? null : apartmentId,
              amount,
              type:
                kind === "expense"
                  ? "Expense"
                  : kind === "payment"
                    ? "PaymentNotice"
                    : "Collection",
              date: text("date") || today,
              status: kind === "payment" ? "Pending" : "Approved",
            });
          case "announcement":
            return createItem("announcements", { title, body: text("body"), date: today });
          case "task":
            return isEdit
              ? updateItem("tasks", s.selectedId, { title, dueDate: text("date") })
              : createItem("tasks", { title, dueDate: text("date"), done: false });
          case "apartment": {
            const number = Number(fd.get("number"));
            const floor = Number(fd.get("floor"));
            const area = Number(fd.get("area"));
            if (s.data.apartments.some((a) => a.number === number && a.id !== s.selectedId))
              throw new Error("Bu daire numarası zaten kayıtlı.");
            return isEdit
              ? updateItem("apartments", s.selectedId, { number, floor, area })
              : createItem("apartments", {
                  number,
                  floor,
                  area,
                  status: "Vacant",
                  residentId: null,
                });
          }
          case "resident": {
            if (!title) throw new Error("Ad soyad girin.");
            if (
              s.data.residents.some((r) => r.apartmentId === apartmentId && r.id !== s.selectedId)
            )
              throw new Error("Bu dairenin sakini zaten kayıtlı. Önce mevcut kaydı düzenleyin.");
            const input = {
              fullName: title,
              apartmentId,
              email: text("email"),
              phone: text("phone"),
              type: text("residentType") === "Owner" ? ("Owner" as const) : ("Tenant" as const),
            };
            if (isEdit) return updateItem("residents", s.selectedId, input);
            const added = await createItem("residents", input);
            return updateItem("apartments", apartmentId, {
              residentId: added.id,
              status: "Occupied",
            });
          }
          case "ticket":
            return createItem("tickets", {
              title,
              description: text("body"),
              apartmentId,
              category: text("category") as TicketDto["category"],
              priority: text("priority") === "Acil" ? "Acil" : "Normal",
              status: "Open",
              createdAt: today,
            });
          case "event":
            return createItem("events", {
              title,
              date: text("date"),
              startHour: Number(fd.get("hour")),
              duration: Number(fd.get("duration")),
              kind:
                text("eventKind") === "Meeting"
                  ? "Meeting"
                  : text("eventKind") === "Cleaning"
                    ? "Cleaning"
                    : "Maintenance",
            });
          case "profile": {
            const patch = {
              displayName: text("displayName"),
              username: text("username"),
              reducedMotion: s.reduced,
            };
            if (!patch.displayName || !patch.username)
              throw new Error("Ad ve kullanıcı adı boş bırakılamaz.");
            if (s.user) {
              const profile = await saveProfile(patch);
              s.setUser({ ...s.user, profile });
            } else
              s.setProfiles((profiles) => ({
                ...profiles,
                [s.role]: { ...profiles[s.role], ...patch },
              }));
            return;
          }
          default:
            throw new Error("Geçersiz işlem.");
        }
      },
      kind === "payment"
        ? "Ödeme bildirimi alındı; yönetici onayı bekleniyor"
        : isEdit
          ? "Kayıt güncellendi"
          : "Kayıt eklendi",
    );
    if (ok) {
      if (inline) form.reset();
      else s.setModal("");
      onSaved?.();
    }
  }
  const apartmentField = (
    <label className="form-field">
      Daire
      <select
        name="apartmentId"
        required
        defaultValue={
          kind === "collection" ? s.selectedId || "apt-4" : resident?.apartmentId || ownId
        }
      >
        {s.data.apartments.map((a) => (
          <option value={a.id} key={a.id}>
            Daire {a.number} ·{" "}
            {s.data.residents.find((r) => r.apartmentId === a.id)?.fullName ?? "Boş daire"}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <form onSubmit={submit} className={inline ? "b-inline-form" : ""}>
      {["collection", "resident", "ticket"].includes(kind) && s.role === "Admin" && apartmentField}
      {kind === "apartment" ? (
        <div className="b-form-grid">
          <label className="form-field">
            Daire numarası
            <input name="number" type="number" min="1" required defaultValue={apartment?.number} />
          </label>
          <label className="form-field">
            Kat
            <input name="floor" type="number" min="0" required defaultValue={apartment?.floor} />
          </label>
          <label className="form-field">
            Alan (m²)
            <input name="area" type="number" min="1" required defaultValue={apartment?.area} />
          </label>
        </div>
      ) : kind === "profile" ? (
        <>
          <label className="form-field">
            Görünen ad
            <input name="displayName" required defaultValue={s.profile.displayName} />
          </label>
          <label className="form-field">
            Kullanıcı adı
            <input name="username" required defaultValue={s.profile.username} />
          </label>
          <p className="subtitle">{s.isDemo ? "Deneme profili · Oturumluk" : s.user?.email}</p>
        </>
      ) : (
        <>
          <label className="form-field">
            {kind === "resident"
              ? "Ad soyad"
              : kind === "collection" || kind === "payment"
                ? "Açıklama"
                : "Başlık"}
            <input
              name="title"
              maxLength={160}
              required={!["collection", "payment"].includes(kind)}
              defaultValue={
                kind === "task" ? task?.title : kind === "resident" ? resident?.fullName : undefined
              }
              placeholder={kind === "expense" ? "Örn. ortak alan elektrik faturası" : undefined}
            />
          </label>
          {["collection", "expense", "payment"].includes(kind) && (
            <label className="form-field">
              Tutar (₺)
              <input name="amount" type="number" min="0.01" step="0.01" required />
            </label>
          )}
          {["task", "event", "collection", "expense", "payment"].includes(kind) && (
            <label className="form-field">
              {kind === "task" ? "Son tarih" : "Tarih"}
              <input
                name="date"
                type="date"
                required
                defaultValue={task?.dueDate ?? new Date().toISOString().slice(0, 10)}
              />
            </label>
          )}
          {["announcement", "ticket"].includes(kind) && (
            <label className="form-field">
              {kind === "ticket" ? "Açıklama" : "Duyuru metni"}
              <textarea name="body" required rows={4} maxLength={3000} />
            </label>
          )}
          {kind === "resident" && (
            <>
              <label className="form-field">
                E-posta
                <input name="email" type="email" required defaultValue={resident?.email} />
              </label>
              <label className="form-field">
                Telefon
                <input name="phone" required defaultValue={resident?.phone} />
              </label>
              <label className="form-field">
                Sakin türü
                <select name="residentType" defaultValue={resident?.type ?? "Tenant"}>
                  <option value="Owner">Ev sahibi</option>
                  <option value="Tenant">Kiracı</option>
                </select>
              </label>
            </>
          )}
          {kind === "ticket" && (
            <div className="b-form-grid">
              <label className="form-field">
                Kategori
                <select name="category">
                  {["Asansör", "Elektrik", "Su tesisatı", "Ortak alan"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <label className="form-field">
                Öncelik
                <select name="priority">
                  <option>Normal</option>
                  <option>Acil</option>
                </select>
              </label>
            </div>
          )}
          {kind === "event" && (
            <div className="b-form-grid">
              <label className="form-field">
                Saat
                <input type="number" name="hour" min="0" max="23" defaultValue={10} required />
              </label>
              <label className="form-field">
                Süre (saat)
                <input type="number" name="duration" min="1" max="12" defaultValue={1} required />
              </label>
              <label className="form-field">
                Tür
                <select name="eventKind">
                  <option value="Maintenance">Bakım</option>
                  <option value="Meeting">Toplantı</option>
                  <option value="Cleaning">Temizlik</option>
                </select>
              </label>
            </div>
          )}
        </>
      )}
      {error && (
        <p className="b-error" role="alert">
          {error}
        </p>
      )}
      <div className="modal-footer">
        {!inline && (
          <Button variant="glass" type="button" onClick={() => s.setModal("")}>
            Vazgeç
          </Button>
        )}
        <Button variant="pill" type="submit" disabled={s.busy}>
          <Check />
          {s.busy
            ? "Kaydediliyor…"
            : kind === "payment"
              ? "Bildirimi Gönder"
              : kind === "ticket"
                ? "Talebi Gönder"
                : "Kaydet"}
        </Button>
      </div>
    </form>
  );
}
export function ApartmentModal() {
  const s = useApartment();
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!s.modal) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const fn = (e: KeyboardEvent) => {
      if (e.key === "Escape") s.setModal("");
      if (e.key !== "Tab") return;
      const nodes = dialogRef.current?.querySelectorAll<HTMLElement>(
        "button:not([disabled]), input, select, textarea, a[href]",
      );
      const first = nodes?.[0];
      const last = nodes?.[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", fn);
    return () => {
      document.removeEventListener("keydown", fn);
      previous?.focus();
    };
  }, [s.modal]);
  if (!s.modal) return null;
  const ticket = s.data.tickets.find((t) => t.id === s.selectedId);
  const event = s.data.events.find((e) => e.id === s.selectedId);
  return (
    <div className="modal-overlay" onClick={() => s.setModal("")}>
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={modalTitles[s.modal] ?? "İşlem"}
        className="modal b-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <p className="b-eyebrow">BLOK360</p>
            <h2>{modalTitles[s.modal]}</h2>
          </div>
          <Button
            ref={closeRef}
            variant="ghost"
            size="icon"
            aria-label="Pencereyi kapat"
            onClick={() => s.setModal("")}
          >
            <X />
          </Button>
        </div>
        {s.modal === "quick" ? (
          <div className="b-quick-actions">
            {[
              { kind: "collection", label: "Aidat Tahsilatı Gir", icon: Wallet },
              { kind: "expense", label: "Gider Ekle", icon: Plus },
              { kind: "announcement", label: "Duyuru Yayınla", icon: Megaphone },
            ].map((action) => (
              <Button
                variant="glass"
                key={action.kind}
                onClick={() => {
                  s.setSelectedId("");
                  s.setModal(action.kind);
                }}
              >
                <action.icon />
                {action.label}
              </Button>
            ))}
          </div>
        ) : s.modal === "ticket-detail" && ticket ? (
          <>
            <div className="b-detail-title">
              <Wrench />
              <h3>{ticket.title}</h3>
            </div>
            <p className="subtitle">
              Daire {s.data.apartments.find((a) => a.id === ticket.apartmentId)?.number} ·{" "}
              {ticket.category} · {ticket.priority}
            </p>
            <p className="b-detail-body">{ticket.description}</p>
            <p className="subtitle">{dateLabel(ticket.createdAt)}</p>
            {s.role === "Admin" ? (
              <label className="form-field">
                Durum
                <select
                  value={ticket.status}
                  disabled={s.busy}
                  onChange={(e) =>
                    s.execute(
                      () =>
                        updateItem("tickets", ticket.id, {
                          status: e.target.value as TicketDto["status"],
                        }),
                      "Talep durumu güncellendi",
                    )
                  }
                >
                  {Object.entries(ticketStatuses).map(([key, label]) => (
                    <option value={key} key={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <span className="badge">{ticketStatuses[ticket.status]}</span>
            )}
          </>
        ) : s.modal === "event-detail" && event ? (
          <>
            <div className="b-detail-title">
              <CalendarDays />
              <h3>{event.title}</h3>
            </div>
            <p className="b-detail-body">
              {dateLabel(event.date)} · {event.startHour}:00 · {event.duration} saat
            </p>
          </>
        ) : (
          <RecordForm key={`${s.modal}-${s.selectedId}`} kind={s.modal} />
        )}
      </section>
    </div>
  );
}
