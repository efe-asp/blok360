import { beforeEach, describe, expect, it } from "vitest";
import {
  api,
  apartmentStore,
  initializeApi,
  startDemo,
  createItem,
  updateItem,
  deleteItem,
  balanceDue,
  approvePayment,
  applyTransaction,
  setApiToken,
} from "./api";
import { createDemoData } from "./apartment-demo";
import { COUNT_DURATION, STAGGER_DELAY } from "@/components/apartment/animation";
beforeEach(() => startDemo());
describe("Blok360 requested initial summary", () => {
  it("contains 36 apartments", () => {
    expect(createDemoData().apartments).toHaveLength(36);
  });
  it("starts with five unresolved tickets", () => {
    expect(createDemoData().tickets.filter((t) => t.status !== "Resolved")).toHaveLength(5);
  });
  it("starts with 148500 cash", () => {
    expect(createDemoData().summary.cashBalance).toBe(148500);
  });
  it("starts with 51200 collected this month", () => {
    expect(createDemoData().summary.monthlyCollection).toBe(51200);
  });
  it("uses a 1600 monthly due", () => {
    expect(createDemoData().summary.monthlyDue).toBe(1600);
  });
  it("has 32 of 36 apartments paid for December", () => {
    expect(
      createDemoData().dues.filter((d) => d.period === "2026-12" && d.paidAmount === d.amount),
    ).toHaveLength(32);
  });
  it("uses 82 percent collection", () => {
    expect(createDemoData().summary.collectionPercent).toBe(82);
  });
  it("uses 44 percent budget", () => {
    expect(createDemoData().summary.expensePercent).toBe(44);
  });
  it("uses 88 percent on-time payments", () => {
    expect(createDemoData().summary.onTimePercent).toBe(88);
  });
  it("has 9 of 14 tickets resolved", () => {
    const data = createDemoData();
    expect(data.tickets).toHaveLength(14);
    expect(data.tickets.filter((t) => t.status === "Resolved")).toHaveLength(9);
  });
  it("starts with two of six tasks complete", () => {
    const data = createDemoData();
    expect(data.tasks).toHaveLength(6);
    expect(data.tasks.filter((t) => t.done)).toHaveLength(2);
  });
  it("has 3200 due for Ahmet Yılmaz in apartment 4", () => {
    expect(balanceDue("apt-4", createDemoData())).toBe(3200);
  });
  it("has 1600 due for Mehmet Kaya in apartment 11", () => {
    expect(balanceDue("apt-11", createDemoData())).toBe(1600);
  });
  it("has 1600 due for Selin Demir in apartment 19", () => {
    expect(balanceDue("apt-19", createDemoData())).toBe(1600);
  });
  it("uses a 1.1 second count-up", () => {
    expect(COUNT_DURATION).toBe(1.1);
  });
  it("staggers content by 50 milliseconds", () => {
    expect(STAGGER_DELAY).toBe(0.05);
  });
});
describe("offline operations", () => {
  it("updates cash and due immediately after collection", async () => {
    await createItem("transactions", {
      apartmentId: "apt-4",
      title: "Aidat",
      amount: 1600,
      type: "Collection",
      status: "Approved",
      date: "2026-12-02",
    });
    expect(apartmentStore.getSnapshot().summary.cashBalance).toBe(150100);
    expect(balanceDue("apt-4")).toBe(1600);
  });
  it("expenses reduce cash", async () => {
    await createItem("transactions", {
      apartmentId: null,
      title: "Bakım",
      amount: 1200,
      type: "Expense",
      status: "Approved",
      date: "2026-12-02",
    });
    expect(apartmentStore.getSnapshot().summary.cashBalance).toBe(147300);
  });
  it("payment notices do not change cash before approval", async () => {
    const notice = await createItem("transactions", {
      apartmentId: "apt-4",
      title: "Banka",
      amount: 1600,
      type: "PaymentNotice",
      status: "Pending",
      date: "2026-12-02",
    });
    expect(apartmentStore.getSnapshot().summary.cashBalance).toBe(148500);
    expect(balanceDue("apt-4")).toBe(3200);
    await approvePayment(notice.id);
    expect(apartmentStore.getSnapshot().summary.cashBalance).toBe(150100);
    expect(balanceDue("apt-4")).toBe(1600);
    await expect(approvePayment(notice.id)).rejects.toThrow();
    expect(apartmentStore.getSnapshot().summary.cashBalance).toBe(150100);
  });
  it("updates tasks and can delete an announcement", async () => {
    await updateItem("tasks", "task-1", { done: true });
    expect(apartmentStore.getSnapshot().tasks.filter((t) => t.done)).toHaveLength(3);
    const announcement = await createItem("announcements", {
      title: "Bakım",
      body: "Yarın",
      date: "2026-12-02",
    });
    await deleteItem("announcements", announcement.id);
    expect(apartmentStore.getSnapshot().announcements.some((a) => a.id === announcement.id)).toBe(
      false,
    );
  });
  it("rejects collection above debt", async () => {
    await expect(
      createItem("transactions", {
        apartmentId: "apt-4",
        title: "Aidat",
        amount: 4000,
        type: "Collection",
        status: "Approved",
        date: "2026-12-02",
      }),
    ).rejects.toThrow();
    expect(balanceDue("apt-4")).toBe(3200);
  });
  it("never adds a demo token to requests", async () => {
    const previous = api.defaults.adapter;
    let header: unknown;
    api.defaults.adapter = async (config) => {
      header = config.headers.get("Authorization");
      return { data: {}, status: 200, statusText: "OK", headers: {}, config };
    };
    try {
      await api.get("/test");
      expect(header).toBeUndefined();
    } finally {
      if (previous) api.defaults.adapter = previous;
      else delete api.defaults.adapter;
    }
  });
});
