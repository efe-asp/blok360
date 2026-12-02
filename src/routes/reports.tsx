import { createFileRoute } from "@tanstack/react-router";
import { CRMPage, pageHead } from "@/components/crm/workspace";
export const Route = createFileRoute("/reports")({
  head: () => pageHead("Reports"),
  component: Page,
});
function Page() {
  return <CRMPage view="Reports" />;
}
