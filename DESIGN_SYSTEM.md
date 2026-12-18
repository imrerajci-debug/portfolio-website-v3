# Design system (v8)

The work is the content: large product visuals, little text, one action per stage. One grotesk typeface,
the owner's logo (navy shape, red dot) and real interfaces in rounded panels. The homepage is a portfolio,
not a CV: no availability, no years of experience and no CV buttons in the opening. All tokens live at the
top of `assets/css/main.css`.

## Colour

| Token | Value | Use |
| --- | --- | --- |
| `--brand-background` (`--bg`) | `#F5F5F3` | Page background |
| `--brand-navy` (`--ink`) | `#101F32` | Text, logo shape, UI controls, the contact section (15.2:1 on `--bg`) |
| `--brand-red` | `#E30613` | The logo dot, everywhere and in the favicon. Never small text (4.5:1 only). |
| `--red-ink` | `#C4000B` | Selected interaction details only: focus ring, the current chapter dot, link underline on hover, the loop arrow in the Double Diamond (5.7:1) |
| `--ink-2` | `#4A5666` | The one secondary grey: captions, labels, teasers (6.8:1 on `--bg`, 7.5:1 on white) |
| `--paper` | `#FFFFFF` | Surfaces that need to lift |
| `--on-ink`, `--on-ink-2` | `#F5F5F3`, `#AEB7C3` | Text on navy (15.2:1 and 8.2:1) |
| `--line`, `--line-2`, `--field` | `#D9DCDB`, `#B8BEC4`, `#E8E9E4` | Hairlines, control borders, neutral image backgrounds |
| `--gd`, `--gb`, `--hz` | `#DCE3EA`, `#F2DEDA`, `#E7E3D9` | Project panels behind artwork only |

Red is not an availability signal and not a decoration: no extra red dots in sections.

### The logo

`<svg class="logo">` holds the original path (`.logo__shape`) and the original circle (`.logo__dot`), coloured
separately by `--brand-navy` and `--brand-red`, never by `currentColor`. On navy the shape turns off-white and
the dot stays red. The dot hops once when the name is hovered or focused, and drops in once when the contact
section comes into view. The favicon uses the same geometry with a red dot.

## Type

One self-hosted family: **Rubik** (SIL Open Font License), the typeface of the owner's CV, variable weight 300 to 700, Latin subset.

Weights (since v11.7, matched by stem thickness to the earlier Instrument Sans design, so the hierarchy stays as approved):
running text 400 (Rubik Regular, as on the CV), links, labels and the homepage headline 430, headings 500 and 600,
the large light sentence on the homepage cards 360.

| Token | Size | Use |
| --- | --- | --- |
| `--f-hero` | `clamp(52px, 8vw, 150px)` | Case study H1 (getdeluve: `clamp(52px, 6.4vw, 124px)` in its split head) |
| `--f-h1` | `clamp(32px, 3.3vw, 64px)` | Homepage opening |
| `--f-h2` | `clamp(30px, 3.2vw, 60px)` | Section and chapter titles |
| `--f-h3` | `clamp(21px, 1.6vw, 28px)` | Card titles, decision titles |
| `--f-lede` | `clamp(21px, 1.75vw, 32px)` | One-sentence statements under titles |
| `--f-body`, `--f-small`, `--f-label` | `17-20px`, `15-17px`, `13-15px` | Body, captions, labels (labels weight 430) |

Character limits (no CSS truncation): homepage headline 75, supporting line 85, project title 30, teaser 85,
metadata 35, About teaser 140, expanded About 450, contact heading 40, call to action 24, nav label 12.
Case studies: lede 120, section heading 65, section teaser 160, finding 120, decision summary 160,
caption 100, expanded block 500.

## Space and grid

- Content width 88 to 94% of the window (`--pad: max(20px, 4vw)`), at most 1880 px.
- Header 60 px, 72 px from 1024 px.
- Homepage opening from 1024 px: 38% text, 62% product visual, filling the first screen.
- Case study chapters from 1200 px: a sticky chapter rail on the left, content on the right.

## Components

| Component | Class | Notes |
| --- | --- | --- |
| Header | `.head` | Logo and name left; Work and About right. No buttons. |
| Opening | `.intro`, `.ft`, `.vis` | Headline and one supporting sentence, then "Currently building / getdeluve / one line / View case study" with the film. The visual link is a duplicate and hidden from assistive tech. |
| Film | `.film`, `.phone`, `.film__btn` | Poster first (AVIF/WebP), video fetched after load, near the viewport, in one size and one format. Pause/Play button outside any link. |
| Project card | `.card` | One visual, title, one line, metadata, arrow. The whole card is one link. Hover or keyboard focus shows a second state (the project's structure) at the same size. |
| More work | `details.more.dis` | One disclosure with the two creative pages. |
| Disclosure | `details.dis` | Native details/summary with a +/− mark. Used for optional depth only. |
| Contact | `.contact` | Navy section: logo, heading, email with Copy button, LinkedIn, CV. Copy writes to the clipboard only on click and confirms in a live region. |
| Chapter rail | `.rail` | Overview, Research, Approach, Decisions, Outcome. The current chapter gets `aria-current="location"` and a small red dot. |
| Decision | `.dec` + `.cmp` | Title, summary, then Evidence, Change, Trade-off, Status. The visual is a version switch (`aria-pressed`, announced); without JavaScript all versions show side by side. |
| Image viewer | `a[data-zoom]` + `dialog.viewer` | Opens a larger image with its caption; Escape, the Close button or the backdrop close it; focus returns to the image. |
| Website toggle | `[data-toggle]` | Goldbach: switches between the page and its structure diagram at the same size. |
| Journey highlight | `[data-hl]` | Hertz: Both / Private / Business dims the other group in the diagram and announces the selection. |
| Framed website | `.frame` | Client screenshots in a fixed 16:10 panel, opened in full in the viewer. |
| Next project | `.cend` | One large link to the next case study with its picture, plus "get in touch". |
| Footer | `.foot` | © 2026 Imre Rajci · Privacy |

## Icons

One hand-drawn set on a 24 px grid (`icon(name)` in the generator), stroke 1.5, round caps and joins,
`currentColor`. Sizes 16, 20 (default) and 24 px. Always `aria-hidden`, next to a text label.

## Motion

- Durations 140, 240, 380, 600, 900 ms; easing `cubic-bezier(0.22, 1, 0.36, 1)`.
- The getdeluve film: a 20.6 s presentation recording of the working pilot, seamless loop.
- Cross-document View Transitions between a project card and its case study hero.
- Parallax only from 1024 px, only with `animation-timeline: view()`: the film travels 12 px, the extracted
  price card 26 px. No scroll hijacking or locking.
- Sections fade up once. No loading screen, no custom cursor, no carousel.
- `prefers-reduced-motion: reduce` turns off autoplay, parallax, view transitions, smooth scrolling and reveals.
  Data saving turns off autoplay.

## Images

- getdeluve screens and the film are read-only captures of the working pilot of 15 December 2026 in a
  portfolio-only presentation mode (Emergency entry hidden in the recording browser; the application was not
  changed). Earlier states come from the build of 7 November 2026 and keep their date.
- Practice photo slots show photos of dental practices; names, ratings, prices and addresses are the pilot's
  own records.
- Client work uses authentic material only. Diagrams that explain client work say they are reconstructions.
- No portrait or personal photograph anywhere.

## Accessibility rules

- WCAG 2.2 AA. One H1 per page, headings in order, landmarks, a skip link first.
- Focus ring 2 px `--red-ink`, 3 px offset. Targets at least 24 × 24 px.
- No nested interactive elements: the film button sits beside the visual link, not inside it.
- Every product screen has an alt text with what it shows and its date.

## Content rules

- One primary place for each piece of information. The CV owns history, qualifications, languages,
  certifications, tools, personal details and the PDF.
- Claims only with evidence; results name their scope. Untested changes say so.
- Never present an old interface as current, and never write "replaced" without evidence.
- Personal and employment details stay on the CV and are not repeated on other pages.
