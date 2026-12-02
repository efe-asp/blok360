import { createFileRoute } from "@tanstack/react-router";
import { ApartmentPage } from "@/components/apartment/views";
import { pageHead, viewTitles } from "@/components/apartment/navigation";
export const Route = createFileRoute("/odeme-bildirimi")({
  head: () => pageHead(viewTitles["payment"]),
  component: Page,
});
function Page() {
  return <ApartmentPage view="payment" />;
}
