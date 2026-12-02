import { createFileRoute } from "@tanstack/react-router";
import { CRMPage, pageHead } from "@/components/crm/workspace";
export const Route = createFileRoute("/leads")({ head: () => pageHead("Leads"), component: Page });
function Page() {
  return <CRMPage view="Leads" />;
}
