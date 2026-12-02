// Compatibility for existing public reference URLs; the active workspace is Blok360.
import type { View } from "./data";
import { ApartmentPage } from "@/components/apartment/views";
import {
  pageHead as apartmentHead,
  viewTitles,
  type ApartmentView,
} from "@/components/apartment/navigation";
const views: Record<View, ApartmentView> = {
  Dashboard: "overview",
  Leads: "residents",
  Pipeline: "apartments",
  Contacts: "residents",
  Accounts: "apartments",
  Inbox: "tickets",
  Calendar: "calendar",
  Tasks: "tasks",
  Team: "residents",
  Revenue: "finance",
  Reports: "finance",
  Apps: "settings",
  Setting: "settings",
};
export function CRMPage({ view }: { view: View }) {
  return <ApartmentPage view={views[view]} />;
}
export function pageHead(name: string) {
  const view = views[name as View];
  return apartmentHead(
    view
      ? `${viewTitles[view]}${name !== "Dashboard" && name !== "Setting" ? ` · ${name} arşiv adresi` : ""}`
      : name,
  );
}
