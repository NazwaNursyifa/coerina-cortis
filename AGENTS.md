<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Products are persisted in Supabase; storefront, detail, cart and favorites share the catalog query so edits resolve consistently. The static product array is a legacy preservation fixture, never a live fallback.
- Private admin routes use the client-only authenticated layout; every product mutation independently verifies admin through the RLS-protected database function and never uses service-role privileges.
- Role assignments are isolated from editable profiles; Google identity, confirmed email and protected role are all required by database authorization.
- Product images use a private Storage bucket and expiring read URLs signed server-side only for published products (no anon/shopper storage read policy) because workspace policy blocks public buckets; uploads enforce JPEG/PNG/WebP and 5 MB, with cleanup on replacement/deletion.
- A single root auth provider owns session events; function middleware attaches bearer tokens and sign-out clears private query caches before navigation.
- Storefront is an app-style shell (AppShell bottom tabs): / product grid, /beranda, /kontak, /keranjang public; /checkout and /akun under _authenticated; checkout builds the WhatsApp order message via buildOrderMessage. Why: keeps buyer data behind login and one message format.
