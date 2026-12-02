import { createFileRoute } from "@tanstack/react-router";
import { CRMPage, pageHead } from "@/components/crm/workspace";
export const Route = createFileRoute("/inbox")({ head: () => pageHead("Inbox"), component: Page });
function Page() {
  return <CRMPage view="Inbox" />;
}
