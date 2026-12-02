import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/apartment/login";
import { pageHead } from "@/components/apartment/navigation";
export const Route = createFileRoute("/giris")({
  head: () => pageHead("Giriş"),
  component: LoginPage,
});
