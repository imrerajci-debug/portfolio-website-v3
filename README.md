# Portfolio site

Static, hand-authored HTML/CSS/JS — no framework, no build step, no bundler.
Each page is fully self-contained (its own inline `<style>` and `<script>`).
See `DESIGN_SYSTEM.md` for the shared tokens and components.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Homepage |
| `product-ux-design.html`, `motion-design.html`, `visual-campaigns.html`, `ai-agents.html` | Category pages (main navigation) |
| `goldbach-kmu.html`, `dentist-finder.html`, `hertz-minilease.html` | Case studies |
| `legacy/` | Earlier versions of the three case studies, still linked from `product-ux-design.html` |
| `assets/` | Images and videos, one folder per page or topic |
| `CNAME` | Custom domain for GitHub Pages (`imrerajci.com`) |
| `serve-main.ps1` | Local preview server |

The high-resolution PNG originals of the homepage teasers (the `.webp` files in
`assets/homepage/`) are kept outside the repository, in
`../portfolio-sources/homepage-teasers/`.

## Local preview

`serve-main.ps1` runs a tiny PowerShell static file server (no Node/npm
required):

```powershell
powershell -ExecutionPolicy Bypass -File serve-main.ps1
```

Then open http://localhost:8994/.

## Hosting

The site is published with GitHub Pages from the `master` branch, on the
custom domain in `CNAME`. Pushing to `master` deploys.

- GitHub rejects files over 100 MB, and the site does not use Git LFS, so
  compress large videos (e.g. `assets/showreel.mp4`) below that before
  committing.
- There is no backend. The contact form on `index.html` validates the fields
  and then opens the visitor's mail app with a pre-filled `mailto:` link.
