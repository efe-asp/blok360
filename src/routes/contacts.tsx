import { createFileRoute } from "@tanstack/react-router";
import { CRMPage, pageHead } from "@/components/crm/workspace";
export const Route = createFileRoute("/contacts")({
  head: () => pageHead("Contacts"),
  component: Page,
});
function Page() {
  return <CRMPage view="Contacts" />;
}
