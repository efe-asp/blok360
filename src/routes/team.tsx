import { createFileRoute } from "@tanstack/react-router";
import { CRMPage, pageHead } from "@/components/crm/workspace";
export const Route = createFileRoute("/team")({ head: () => pageHead("Team"), component: Page });
function Page() {
  return <CRMPage view="Team" />;
}
