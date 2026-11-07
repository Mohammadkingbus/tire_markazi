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

## Project rules
- Frontend only: all data goes through `src/lib/catalog/repository.ts` (`catalog`); mock by default, Laravel `/api/v1` when `VITE_API_BASE_URL` is set. Why: backend/admin are built separately in Laravel/Filament.
- Never invent price, production date/year, stock, ratings or reviews; null price renders "استعلام قیمت", null dates are hidden, Product schema omits `offers` without a price.
- Filtered `/tires` URLs are `noindex,follow` with canonical `/tires`; drafts, placeholder posts and empty brand/application pages are noindex. Why: avoid indexable faceted duplicates.
- Filter/search forms are plain GET forms so they work before hydration. Why: minimal JS and crawlability.
- Homepage mobile filters use the shared Sheet UI and submit size, vehicle and search together to the catalog via GET; keep their presentation separate from catalog data access.
