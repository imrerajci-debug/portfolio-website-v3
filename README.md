# Portfolio site

Static HTML, CSS and JavaScript. No framework, no build step, no bundler.
One stylesheet (`assets/css/main.css`) and one script (`assets/js/main.js`) serve every page.
Every page works without JavaScript. See `DESIGN_SYSTEM.md` for tokens, components and rules.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Homepage: opening with the getdeluve film, selected work (two cards), more creative work (one disclosure), short About, contact |
| `getdeluve.html`, `goldbach-kmu.html`, `hertz-minilease.html` | The three case studies (getdeluve in five chapters with a chapter rail) |
| `cv.html` | CV online; the PDF is `assets/cv/Imre-Rajci-CV.pdf`, printed from this page |
| `motion-design.html`, `visual-campaigns.html` | Additional creative work |
| `privacy.html` | Privacy information (no cookies, no analytics) |
| `404.html` | Not-found page for GitHub Pages; uses root-relative paths |
| `product-ux-design.html`, `getdeluve-product.html`, `ai-agents.html`, `dentist-finder.html` | Redirects, so old links keep working |
| `legacy/` | Earlier versions of three case studies, not linked |
| `sitemap.xml`, `robots.txt` | For search engines |
| `assets/fonts/` | Rubik (one variable file, weight 300 to 700, Latin subset), self-hosted, SIL Open Font License |
| `assets/getdeluve/screens/` | getdeluve phone screens, AVIF and WebP at 390 and 780 px (`p8-*`: pilot of 15 Dec 2026 in presentation mode; `old-*`: build of 7 Nov 2026) |
| `assets/getdeluve/film/` | Presentation recording of the working pilot: MP4 (H.264) and WebM (VP9) at 540 and 720 px, posters, the extracted price card |
| `assets/goldbach/`, `assets/hertz/` | Interface captures of the two client projects |
| `assets/og-image.jpg` | Sharing image, 1200 x 630 |
| `CNAME` | Custom domain for GitHub Pages (`imrerajci.com`) |
| `serve-main.ps1` | Local preview server |

## Images

- Current getdeluve screens (`p8-*`) and the film are read-only captures of the pilot of 15 December 2026,
  English interface, 390 px phone width, recorded in a portfolio-only presentation mode: the
  Emergency entry is hidden in the recording browser. The application itself was not changed.
  Earlier states come from the build of 7 November 2026 (`old-*`). Older captures (`pilot-*`,
  `results`, `profile`, ...) stay in the folder but are not used. Label the version and date next to a screen.
- The film plays only after the page has loaded, while it is visible, and never autoplays with
  reduced motion or data saving. The page picks one file: MP4 where H.264 plays, WebM otherwise;
  540 or 720 px by the rendered width.
- In those screens the practice photo slots show stock photos of dental practices (Unsplash licence,
  six images); names, ratings, prices and addresses stay the build's own records.
- Every image has an AVIF and a WebP file in two widths; pages use `<picture>` with `srcset`.
- The Hertz MiniLease captures are an archived copy of hertzminilease.ch from 11 July 2020
  (`fleet-top` is a crop of `fleet`).

## Local preview

`serve-main.ps1` runs a tiny PowerShell static file server (no Node/npm required):

```powershell
powershell -ExecutionPolicy Bypass -File serve-main.ps1
```

Then open the address it prints (port 8994 by default).

## Hosting

The site is published with GitHub Pages from the `master` branch, on the
custom domain in `CNAME`. Pushing to `master` deploys.

- GitHub rejects files over 100 MB, and the site does not use Git LFS, so
  compress large videos (e.g. `assets/showreel.mp4`) below that before committing.
- There is no backend and no form. Contact is by email (with a copy button) and LinkedIn.
