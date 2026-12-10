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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Sunville architecture
- Keep the pure game rules in `src/game/model.ts` and test player-facing rules in `src/game/model.test.ts`; React only hosts menus and HUD.
- The Canvas engine owns rAF movement and rendering; publish HUD changes at 4 Hz rather than rerendering React every frame for low-end performance.
- Sprite URLs and exact logical dimensions belong to `src/config/assets.ts`; missing PNGs use procedural labeled pixel placeholders, never alter gameplay for artwork.
- Entities use pixel coordinates, base-only collisions, and baseY depth sorting; magnetic placement only affects plots to preserve free placement.
- Persist private saves through server functions with a random HttpOnly capability cookie hashed into a database key; never expose keys or other players' saves to browser clients.
- Plot placement is locked. Before changing magnetic snap, plot rendering, plot assets or adding a plot type, read the "Sistema de parcelas (blindado)" section in `README.md` and keep its rules.
