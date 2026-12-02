import { createFileRoute } from "@tanstack/react-router";
import { CRMPage, pageHead } from "@/components/crm/workspace";
export const Route = createFileRoute("/accounts")({
  head: () => pageHead("Accounts"),
  component: Page,
});
function Page() {
  return <CRMPage view="Accounts" />;
}
