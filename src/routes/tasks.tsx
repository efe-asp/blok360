import { createFileRoute } from "@tanstack/react-router";
import { CRMPage, pageHead } from "@/components/crm/workspace";
export const Route = createFileRoute("/tasks")({ head: () => pageHead("Tasks"), component: Page });
function Page() {
  return <CRMPage view="Tasks" />;
}
