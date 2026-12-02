import { createFileRoute } from "@tanstack/react-router";
import { CRMPage, pageHead } from "@/components/crm/workspace";
export const Route = createFileRoute("/")({ head: () => pageHead("Dashboard"), component: Index });
function Index() {
  return <CRMPage view="Dashboard" />;
}
