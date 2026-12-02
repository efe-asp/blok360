import { createFileRoute } from "@tanstack/react-router";
import { CRMPage, pageHead } from "@/components/crm/workspace";
export const Route = createFileRoute("/settings")({
  head: () => pageHead("Setting"),
  component: Page,
});
function Page() {
  return <CRMPage view="Setting" />;
}
