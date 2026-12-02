import { createFileRoute } from "@tanstack/react-router";
import { CRMPage, pageHead } from "@/components/crm/workspace";
export const Route = createFileRoute("/calendar")({
  head: () => pageHead("Calendar"),
  component: Page,
});
function Page() {
  return <CRMPage view="Calendar" />;
}
