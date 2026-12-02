import { describe, expect, it } from "vitest";
import { initialTasks, toggleTask } from "./data";
import { COUNT_DURATION } from "./animation";
describe("CRM reference interactions", () => {
  it("starts with two of eight completed deal tasks", () => {
    expect(initialTasks).toHaveLength(8);
    expect(initialTasks.filter((t) => t.done)).toHaveLength(2);
  });
  it("completes and reopens the selected task without changing other tasks", () => {
    const completed = toggleTask(initialTasks, 1);
    expect(completed.filter((t) => t.done)).toHaveLength(3);
    expect(completed.find((t) => t.id === 1)?.done).toBe(true);
    expect(toggleTask(completed, 1)).toEqual(initialTasks);
  });
  it("counts to the target over the requested 1.2 seconds", () => {
    expect(COUNT_DURATION).toBe(1.2);
  });
});
