import { createFileRoute } from "@tanstack/react-router";
import { CRMPage, pageHead } from "@/components/crm/workspace";
export const Route = createFileRoute("/pipeline")({
  head: () => pageHead("Pipeline"),
  component: Page,
});
function Page() {
  return <CRMPage view="Pipeline" />;
}
