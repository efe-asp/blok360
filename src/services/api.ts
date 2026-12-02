import axios from "axios";
import type {
  Resource,
  ResourceItem,
  WorkspaceDto,
  TransactionDto,
  ViewRole,
} from "@/types/apartment";
import { createDemoData } from "./apartment-demo";
let bearerToken: string | null = null;
/** Only a real API-issued token may be attached. The demo view role is never a credential. */
export function setApiToken(token: string | null) {
  bearerToken = token;
}
export const api = axios.create({
  baseURL: import.meta.env["VITE_API_URL"] || "https://localhost:7145/api",
  timeout: 4500,
});
api.interceptors.request.use((config) => {
  if (bearerToken) config.headers.set("Authorization", `Bearer ${bearerToken}`);
  return config;
});
export type ConnectionMode = "Checking" | "Demo" | "Online";
let state = createDemoData();
const serverState = state;
let mode: ConnectionMode = "Checking";
let loading: Promise<void> | null = null;
let authenticatedRole: ViewRole | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());
export const apartmentStore = {
  subscribe: (fn: () => void) => {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  getSnapshot: () => state,
  getServerSnapshot: () => serverState,
  getMode: () => mode,
};
export async function initializeApi() {
  if (loading) return loading;
  if (!bearerToken) {
    mode = "Demo";
    emit();
    return;
  }
  loading = (async () => {
    try {
      if (authenticatedRole === "Resident") {
        state = (await api.get<WorkspaceDto>("/resident/workspace")).data;
        mode = "Online";
        emit();
        return;
      }
      const summary = (await api.get<WorkspaceDto["summary"]>("/dashboard/summary")).data;
      const resources: Resource[] = [
        "apartments",
        "residents",
        "dues",
        "transactions",
        "tickets",
        "announcements",
        "tasks",
        "events",
      ];
      const rows = await Promise.all(
        resources.map(
          async (resource) => [resource, (await api.get(`/${resource}`)).data] as const,
        ),
      );
      state = { ...state, ...Object.fromEntries(rows), summary };
      mode = "Online";
    } catch (error) {
      if (!axios.isAxiosError(error) || error.response || bearerToken) {
        emit();
        throw error;
      }
      mode = "Demo";
    }
    emit();
  })();
  return loading;
}
export function balanceDue(apartmentId: string, data = state) {
  return data.dues
    .filter((d) => d.apartmentId === apartmentId)
    .reduce((sum, d) => sum + Math.max(0, d.amount - d.paidAmount), 0);
}
export function applyTransaction(data: WorkspaceDto, transaction: TransactionDto): WorkspaceDto {
  if (transaction.status !== "Approved" || transaction.type === "PaymentNotice")
    return { ...data, transactions: [...data.transactions, transaction] };
  const collection = transaction.type === "Collection";
  let remaining = transaction.amount;
  const dues = collection
    ? data.dues.map((due) => {
        if (due.apartmentId !== transaction.apartmentId) return due;
        const applied = Math.min(Math.max(0, due.amount - due.paidAmount), remaining);
        remaining -= applied;
        return { ...due, paidAmount: due.paidAmount + applied };
      })
    : data.dues;
  const paid = new Set(
    dues
      .filter((d) => d.period === "2026-12" && d.paidAmount >= d.amount)
      .map((d) => d.apartmentId),
  ).size;
  const cashBalance =
    data.summary.cashBalance + (collection ? transaction.amount : -transaction.amount);
  return {
    ...data,
    dues,
    transactions: [...data.transactions, transaction],
    summary: {
      ...data.summary,
      cashBalance,
      paidApartmentCount: paid,
      monthlyCollection: data.summary.monthlyCollection + (collection ? transaction.amount : 0),
      balanceChange: Math.round((cashBalance / data.summary.previousCashBalance - 1) * 100),
    },
  };
}
function validateTransaction(transaction: TransactionDto) {
  if (!Number.isFinite(transaction.amount) || transaction.amount <= 0)
    throw new Error("Tutar sıfırdan büyük olmalıdır.");
  if (
    transaction.type === "Collection" &&
    (!transaction.apartmentId || transaction.amount > balanceDue(transaction.apartmentId))
  )
    throw new Error("Tahsilat tutarı dairenin kalan borcunu aşamaz.");
}
export async function createItem<K extends Resource>(
  resource: K,
  input: Omit<ResourceItem<K>, "id">,
): Promise<ResourceItem<K>> {
  const item = { ...input, id: crypto.randomUUID() } as ResourceItem<K>;
  if (resource === "transactions") validateTransaction(item as TransactionDto);
  if (mode === "Checking") await initializeApi();
  if (mode === "Online") {
    const result = (await api.post<ResourceItem<K>>(`/${resource}`, input)).data;
    await refreshOnline();
    return result;
  }
  if (resource === "transactions") state = applyTransaction(state, item as TransactionDto);
  else state = { ...state, [resource]: [...state[resource], item] };
  if (resource === "apartments")
    state = { ...state, summary: { ...state.summary, apartmentCount: state.apartments.length } };
  emit();
  return item;
}
export async function updateItem<K extends Resource>(
  resource: K,
  id: string,
  patch: Partial<Omit<ResourceItem<K>, "id">>,
) {
  if (mode === "Checking") await initializeApi();
  if (mode === "Online") {
    await api.put(`/${resource}/${encodeURIComponent(id)}`, patch);
    await refreshOnline();
    return;
  }
  state = {
    ...state,
    [resource]: state[resource].map((item) => (item.id === id ? { ...item, ...patch } : item)),
  };
  emit();
}
export async function deleteItem(resource: Resource, id: string) {
  if (mode === "Checking") await initializeApi();
  if (mode === "Online") {
    await api.delete(`/${resource}/${encodeURIComponent(id)}`);
    await refreshOnline();
    return;
  }
  state = { ...state, [resource]: state[resource].filter((item) => item.id !== id) };
  emit();
}
export async function approvePayment(id: string) {
  const transaction = state.transactions.find((t) => t.id === id);
  if (!transaction || transaction.status !== "Pending")
    throw new Error("Bu ödeme zaten işleme alınmış.");
  const approved: TransactionDto = { ...transaction, type: "Collection", status: "Approved" };
  validateTransaction(approved);
  if (mode === "Online") {
    await api.post(`/transactions/${encodeURIComponent(id)}/approve`);
    await refreshOnline();
    return;
  }
  state = applyTransaction(
    { ...state, transactions: state.transactions.filter((t) => t.id !== id) },
    approved,
  );
  emit();
}
async function refreshOnline() {
  if (authenticatedRole === "Resident") {
    state = (await api.get<WorkspaceDto>("/resident/workspace")).data;
    emit();
    return;
  }
  // After a successful write never silently switch to demo: API errors must remain visible.
  const summary = (await api.get<WorkspaceDto["summary"]>("/dashboard/summary")).data;
  const resources: Resource[] = [
    "apartments",
    "residents",
    "dues",
    "transactions",
    "tickets",
    "announcements",
    "tasks",
    "events",
  ];
  const rows = await Promise.all(
    resources.map(async (key) => [key, (await api.get(`/${key}`)).data] as const),
  );
  state = { ...state, ...Object.fromEntries(rows), summary };
  emit();
}
export function resetDemo() {
  if (mode === "Online") throw new Error("Canlı veriler sıfırlanamaz.");
  state = createDemoData();
  emit();
}
export async function connectAuthenticated(role: ViewRole) {
  authenticatedRole = role;
  loading = null;
  await initializeApi();
}
export function startDemo() {
  bearerToken = null;
  authenticatedRole = null;
  loading = null;
  mode = "Demo";
  state = createDemoData();
  emit();
}
