import { createFileRoute } from "@tanstack/react-router";
import { CRMPage, pageHead } from "@/components/crm/workspace";
export const Route = createFileRoute("/revenue")({
  head: () => pageHead("Revenue"),
  component: Page,
});
function Page() {
  return <CRMPage view="Revenue" />;
}
