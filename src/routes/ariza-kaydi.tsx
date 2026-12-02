import { createFileRoute } from "@tanstack/react-router";
import { ApartmentPage } from "@/components/apartment/views";
import { pageHead, viewTitles } from "@/components/apartment/navigation";
export const Route = createFileRoute("/ariza-kaydi")({
  head: () => pageHead(viewTitles["request"]),
  component: Page,
});
function Page() {
  return <ApartmentPage view="request" />;
}
