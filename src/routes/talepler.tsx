import { createFileRoute } from "@tanstack/react-router";
import { ApartmentPage } from "@/components/apartment/views";
import { pageHead, viewTitles } from "@/components/apartment/navigation";
export const Route = createFileRoute("/talepler")({
  head: () => pageHead(viewTitles["tickets"]),
  component: Page,
});
function Page() {
  return <ApartmentPage view="tickets" />;
}
