<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application structure
- Keep apartment views in shared browser-safe components with individual TanStack content routes; navigation preserves the workspace shell and replays view entrance animations.
- Keep this reference recreation session-only and client-side; do not imply that demo actions are persisted or connected to external services.
- Define glass surfaces, chart colors and motion styling in the global semantic design system.
- Keep domain DTOs in src/types/apartment.ts and Axios operations in src/services/api.ts; the session-only external store supplies offline CRUD without pretending to persist data.
- The external ASP.NET API owns authentication, profile persistence and authorization; never treat the demo view switch as a JWT role, and never send fake tokens or fall back to demo after authenticated errors.
- Authenticated resident reads use a server-scoped resident workspace endpoint rather than fetching management data and filtering it in the browser.
