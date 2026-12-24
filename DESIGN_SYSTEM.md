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
the large light sentence on the homepage cards 300.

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
Case studies: section heading 65, any other sentence 75, never a paragraph. See "Words on the case studies".

## Space and grid

- Side margins (`--pad`) 24 px on phones, 32, 48 and 64 px from 768, 1024 and 1440 px; content at most 1880 px wide.
- Header 64 px, 80 px from 1024 px.

### White space (v24)

One measure, `--air`, keeps the parts of a page apart. It is 80 px on phones, 96 px from 768 px, 112 px from 1024 px,
128 px from 1440 px and 160 px from 1680 px on windows at least 900 px high.

| Where | Space |
| --- | --- |
| Line under the header to the first headline, on every page | 1 `--air` |
| Homepage: last line of the opening to its line, line to the name of the next part, card to card, card to line, end of the page | 1 `--air` |
| Name of a part to its first card | half an `--air` |
| Every break between two parts, on every page (`.part`, `.gx-sec`, `.ch`, `.cvsec`, `.psec`, `.cend`) | 1 `--air`, a thin line, 1 `--air` |
| Changes within a section (`.gp-ch`), no line | 88 px on phones, 1.25 `--air` from 1024 px |
| Text to picture or list within a section | 48 to 56 px on phones, about half an `--air` or a little more from 1024 px |
| Contact band, above and below | 1.25 `--air` |

- Distances are measured from the capital letters and from the baseline, not from the line boxes (Rubik: capitals start
  .1925 em below the top of a line box with line height 1.1).
- Space between two parts is always clearly larger than any space inside a part, and only a break has a full width line
  with white space on both sides.
- The last row of a list adds no space of its own to a break.
- Columns start on the same edges on every page: from 1024 px texts and links beside a headline on column 8, tables on
  columns 1, 5 and 9.
- A part of the homepage opens with a line, one `--air` and its name (`.part`, h2, weight 430 like the headline). From
  1024 px the link of "More work" stands level with the name, on the column of the contact list below.
- Links to a chapter stop with its name 40 px below the header.
- Never fill the space with anything: no extra lines, labels or ornaments.

## Components

| Component | Class | Notes |
| --- | --- | --- |
| Header | `.head` | Logo and name left; Work and About right. No buttons. |
| Opening | `.open`, `.mesh` | Headline and one sentence, one `--air` above and below, the net on the right. See "The net". |
| Name of a part | `.part` | "Selected work" and "More work" on the homepage: a line, one `--air`, the name as a visible h2. |
| Film | `.film`, `.phone`, `.film__btn` | Poster first (AVIF/WebP), video fetched after load, near the viewport, in one size and one format. Pause/Play button outside any link. The Hertz film fills its frame; its button shares the line of the caption under the film (v34). |
| Project card | `.wk` | A poster per project: eyebrow, the headline as one light sentence, a still in a white window that runs off the right edge, a simple shape of fine lines behind it, the link. The whole card is one link. See "Homepage cards". |
| More work | `.more` | A part of its own at the end of the homepage with one link to the two creative pages. |
| Disclosure | `details.dis` | Native details/summary with a +/− mark. Only for pictures, today the design system of getdeluve. Never for text. |
| Contact | `.contact` | Navy section: logo, heading, email with Copy button, LinkedIn, CV. Copy writes to the clipboard only on click and confirms in a live region. |
| Chapter rail | `.rail` | Overview, Research, Approach, Decisions, Outcome. The current chapter gets `aria-current="location"` and a small red dot. |
| Decision | `.dec` + `.cmp` | Title, summary, then Evidence, Change, Trade-off, Status. The visual is a version switch (`aria-pressed`, announced); without JavaScript all versions show side by side. |
| Image viewer | `a[data-zoom]` + `dialog.viewer` | Opens a larger image with its caption; Escape, the Close button or the backdrop close it; focus returns to the image. |
| Website toggle | `[data-toggle]` | Goldbach: switches between the page and its structure diagram at the same size. |
| Journey highlight | `[data-hl]` | Hertz: Both / Private / Business dims the other group in the diagram and announces the selection. |
| Framed website | `.frame` | A client screenshot fills its frame in its own shape, without a mat around it (v34). Opened in full in the viewer. |
| Next project | `.cend` | One large link to the next case study with its picture, plus "get in touch". The picture is shown whole and the arrow stands under the text, never on the picture (v34). |
| Footer | `.foot` | © 2026 Imre Rajci · Privacy |

## Homepage cards (v20)

Drawn on a 390 px phone, where the card is 342 px wide. One unit of the stage is one pixel there; `--u` scales the
window, the picture, the shape and their travel as a whole, so the crop is the same on every phone. On short
screens the stage shrinks and the window shows more of the picture. One `--air` stands between two cards.

| Part | Values at 390 px |
| --- | --- |
| Panel | project tint, `--r-panel`, padding 36 0 30 24, about 720 high; 42 px of air above the first and below the last line |
| Sentence | Rubik 300, 40/1.08, −.035em, at most 7.4em wide, so it breaks at the same words at every width; 20 below the eyebrow, 116 above the window, where the shape stands |
| Window | 286 × 280, white, radius 12 on the left, `--shadow`, flush with the right edge, 56 from the left edge |
| Picture | a still at live scale, no device frame, no film, AVIF and WebP (`assets/cards/v20`) |
| Link row | `.cta`, 42 below the window, nothing else in the row; on Hertz no year |

- From 600 px the sentence stands on the left and the stage on the right; from 1280 px the window is 570 units long,
  and shows the desktop pictures. The headline of a card stays smaller than the H1.
- Behind the window stands one simple shape of the same fine lines as the net of the opening: a sphere on getdeluve, an
  hourglass on Goldbach, a ring on Hertz MiniLease. `main.js` draws them on `canvas.wk__net`: a profile turned around its
  axis, 0.7 px lines, ink 3.5 percent far away to 15.5 percent near, clear of the texts. No other patterns or ornaments.
- No description, numbers or role on the card. They are on the case study pages.

## Words on the case studies (v31)

Owner, 24 Dec 2026: too much text, halve it, only the essence on every card, no "More info", nobody would read it.

- A picture or a simple figure carries each part. Beside it stands the heading and at most one sentence of 75 characters.
- No text is closed. No "More info", contents, sources, methods or measurement details on the page. What a reader needs to
  judge a claim stands in one short open line (`.ap__note`), everything else stays in the project notes.
- A result stands once, in the row at the top. No chapter and no chart repeats it.
- A caption stands only where a picture would be misread without it. The larger view of a picture has its own caption.
- Words seen on a phone, labels of the figures included, before and after: getdeluve 353 and 180, Goldbach SME 538 and 231,
  Hertz MiniLease 410 and 145. A new sentence has to replace an old one.
- Since v32 getdeluve has 282 words. The owner asked for the two tests to be written out, so each test got one sentence on
  what happened and each change one sentence on why.
- Since v33 getdeluve has 239 words. The price card and the rating figure are gone, with their headings (see below).
- Since v34 getdeluve has 247 words. The row at the top has four figures instead of three.
- Since v35 getdeluve has 244 words. The row at the top has four fields with the real numbers of the pilot (see below).
- Since v36 getdeluve has 286 words. The owner asked to see at each test what feedback came and what changed because of it.
  Three rows per test replace the changes with their reasons; a row is two sentences of at most eight words.
- v37 keeps the 286 words. The pilot changed on 24 Dec 2026, so the three pilot screens, their dates and one figure follow it (see below).

## The top of every case study (v28)

Built like a page in the App Store, the same on all three case studies (`.ap`).

- **Icon, name and kind**: the original mark on a square with round corners (`assets/icons/`), the name as h1, one or two
  words that say what it is.
- **The row of key figures** (`.ap__row`): five fields on the two client pages, three figures, then the time and the role.
  Four fields on getdeluve (v35): two on the size of the data, one on the way to a price, one on the scope of the work; its
  time stands in the path right below. Seven fields were tried and do not fit from 768 px. A field has a small label, one
  value and what the value is. Up to 767 px a row of five moves sideways and the edge of the screen cuts the fourth field.
  A row of four stands two by two there (`.ap__strip--four`), so that no figure waits behind a sideways move; label and
  value are a little smaller, what the value is may take two lines. From 768 px every row fills the width. A row takes the
  keyboard focus only while it moves.
- **Figures** are measured or stand in the text of the same page, nothing is rounded up or added for the row. Where there is
  an earlier figure it stands small in front (6 → 4). A count that keeps growing is rounded down and carries a plus
  (21,900+). One line below says how exact they are.
- Then one statement and the product film or picture. From 1280 px a phone stands beside
  all of it.

## The getdeluve case study (v37)

Owner, 23 Dec 2026: simply sketch the path, do not overcomplicate, show the newest state, before and after only directly
around the usability tests. On 24 Dec 2026: write out that there were two tests, how it looked before and after each, and
what changed after them and why; later that day: at the tests also show the feedback and what changed because of it. Six parts: the opening with the results, the path, what the research changed, what the
usability tests changed, the newest version, who makes it. Rules live under `.gd` in `main.css`, built on the shared `gx` parts.

- **Results** stand in the row of key figures at the top and nowhere else. They are counted on the screens, not on people.
  Since v35 (owner, 24 Dec 2026, with a picture of four figures: look up the real numbers, key figures like these) they are
  the practices in the product (21,958 in three countries, written 21,900+; the product states the same number in its own
  description), the treatment prices (2,152 at 352 practices, written 2,100+, each with an amount, the address of its source
  and its date), the steps to a price (6 taps on the prototype people tested, 4 on the pilot, written −33%) and the scope of
  the work (end to end, built with AI agents). Counted on 24 Dec 2026 in the data of the pilot build of 23 Dec 2026
  (portfolio-sources/v35-real-kpis) and again that evening in the build of 24 Dec 2026, with the same numbers and the
  same 4 taps (portfolio-sources/v37-pilot-of-24-dec). The line under the row names the pilot and the tests.
  The figures of v34 (to a practice 2 taps to 1, 28 words on a result to 19, 1.7 results on a phone screen to 2.7) are
  measured and kept in portfolio-sources/v34-pictures-fill/kpi; they no longer stand at the top.
  No figure on loading: in the lab the December build loads slower and is heavier than the November one.
- **The path** (`.gp`): one line from the idea to the goal with seven stations, on phones as high as one screen. A station has a
  name, one sentence of at most seven words and its month. Today is the large ring, what is
  planned has open dots on a dashed line.
- **The way to a price** (`.gp-way`): one dot per tap, the ring is the price, names above and below in turn.
- **A test** (`.gp-rd`) is told in three steps: one sentence on what happened (`.gp-lead`), the same thing before and after
  (`.gp-ba`), then the feedback and what changed because of it (`.gp-fb`). The research shows one result of the list, the
  usability tests show the first screen of the search and add one figure, the way to a price (`.gp-ch`).
- **Feedback and change** (`.gp-fb`, v36): one row per feedback, three rows per test, a thin line between two rows. A row
  has two sentences, each with its label in front: the feedback in the secondary tone, the change in the text colour and
  a little heavier. The changes of a test can be seen in its picture named After. On phones and from 1280 px the label
  stands left of its sentence. From 768 px the two sentences of a row stand side by side under the pictures, from 1024 px
  the rows stand left of the pictures with the label above its sentence.
- **Before and after** stand side by side on every width, with the label and the day above each picture so that both start
  on one line. The two pictures share the column, half each, on every width (v34). Both open larger.
- **Earlier states** are untouched captures of the saved builds that the owner's own record names: 21 October 2026 before the
  research, 7 November 2026 the prototype people tested. Nothing is added, hidden or retouched and no photo is put into a
  slot. A result is captured after scrolling it into view on a phone, a first screen as the page opens. The picture of the
  newest state is the one the page already uses for the pilot.
- **A feedback** is one sentence from the owner's own records of the interviews and of the usability tests, without a
  number of participants, a name or a quote. **A change** is one sentence that was checked on the builds before it was
  written: the prototype people tested and the pilot (portfolio-sources/v36-feedback-rows). A number in a change is
  measured, and in a way that holds when the product changes its order: the words on a result are counted for the same
  practices in both builds (the 68 practices that the prototype and the pilot both list for Zürich have 29 words then and
  21 now, every one of them fewer; v37). The first figure, 28 and 19, was the median of the first five results and moved
  when the pilot changed its order on 24 Dec 2026. Two results of the usability tests, on the match score and on what a
  price covers, are not in the list: the owner decided on 24 Dec 2026 that these two changes do not stand on the page.
- **Pictures** are the newest state of the pilot. They show no long texts and never fill a phone screen, apart from the film.
  A screen is cut between two elements: the phone screens end under the first result or under the list of treatments, the
  wide screen ends under the first row of results (v34).
- **When the pilot changes** the three pilot screens are captured again, read only and with the same set-up, and their
  dates, result counts and descriptions follow the capture (v37, pilot of 24 Dec 2026: 162 results for Zürich in a new
  order). The capture measures the room between two elements of the page and the cut is made only there, so the two phone
  screens of the newest version can end at different heights; on phones each label therefore stands above its screen,
  like the dates of the two tests, and the date of the pilot stands under the pictures. The figures at the top and in the
  rows are counted again on the new build before they stay (portfolio-sources/v37-pilot-of-24-dec).
- **Round corners** (v37): a frame hides the corners of its picture, and the narrower the frame the more. The export checks
  the two lower corners of every pilot picture against the largest corner a frame of it has on the page (up to 17% of the
  width for the small phone in front): no text, icon or control may lie in the hidden part, with 2 px to spare. The
  treatment screen therefore ends under the explanation of the treatments; the room under the link below it is too low.
- **The design system** opens without an indent. Every sample fills its place: one column on phones with pairs side by side,
  a grid from 768 px. The captures of 20 December 2026 are 3x, so a sample stays sharp when it is a little larger than in
  the product. The two filter chips could not fill a place and are left out (v34).
- **Never shown** (owner, 24 Dec 2026): the label that calls a price not complete, in no picture, film or text, and not
  spelled out in these notes. The product will not have it; it will say that further costs may come on top of a price.
  And nothing about how the rating is calculated, no points,
  no formula, no scale. A rating as the product shows it on a result (8.3 Very good) is fine. Before a picture or a film
  goes in, look through it for both; older pictures and films that show them stay out of the site folder.
- **Explanations** are the headings themselves, anything longer is left out. The one disclosure at the end holds the design
  system, in pictures.
- No number of participants, and the product is not described as a comparison.

## The Goldbach SME case study (v34)

Five chapters: challenge, contribution, collaboration, solution, research. The structure of the section (`.gb-ia`) shows one
small sheet per page instead of the page names. The four modules have a name and a picture. The two lead forms carry their
month and their number of inputs, and their larger views say that they are the form on the website, not the test itself.

- **My role** in the key figures is UX/UI Designer (owner, 24 Dec 2026: on the website the role was UX/UI designer, not
  multimedia designer). The CV keeps the job title.
- **Before and after** of the challenge: below 600 px a phone capture as wide as the column, cut under the first card of each
  page (header, picture, card), and from 600 px the wide capture, both 1440 by 880. The two phone captures are not equally
  high, so the hidden one takes no room. The grey band with the two dots and the cut headline of the old capture are gone.
- On touch screens the enlarge badge shows for a moment when a picture comes into view and then goes; it no longer stays
  on a picture.
- **Research rows** from 1024 px: the text stands left, the picture right. The heat map and the FAQ take the same eight
  columns, the two lead forms keep their size and stand at the right edge. No column stays empty to the right of a picture.

## The net

The homepage has one motif, fine lines on surfaces bent in space. In the opening `main.js` draws a sheet on a canvas (the
second net of 17 December 2026): 52 lines each way (40 on phones), ink at 6 to 19 percent, 0.75 px (0.6 on phones), bending
slowly, at most 30 frames a second. On tablets the sheet grows with the frame, as far as the text allows. It fills the frame between the line under the header and the line that opens the work,
as wide as the content. Its sweep comes down beside the text and runs out under it, so it stays clear of the running text;
on phones it passes behind the headline and beside the text. It rests off screen and in a hidden tab, and is one still
picture with reduced motion or data saving. The three shapes on the cards belong to the same motif. Do not add a second
net to the opening or other decoration next to it.

## Icons

One hand-drawn set on a 24 px grid (`icon(name)` in the generator), stroke 1.5, round caps and joins,
`currentColor`. Sizes 16, 20 (default) and 24 px. Always `aria-hidden`, next to a text label.

## Motion

- Durations 140, 240, 380, 600, 900 ms; easing `cubic-bezier(0.22, 1, 0.36, 1)`.
- The getdeluve film: a 20.6 s presentation recording of the working pilot, seamless loop.
- Cross-document View Transitions between a project card and its case study hero.
- Parallax on the homepage cards, at every width: the text is the page, the shape lags behind it by 22 units, the
  window runs ahead by 24 units. Vertical only, tied to the
  scroll position with `animation-timeline: view()`; where a browser lacks it, `main.js` sets the same values for
  the cards on screen. Nowhere else. No scroll hijacking or locking.
- The shapes on the cards turn around their own axis while the page scrolls, 70 degrees on the way through the window,
  run out softly within five seconds and then rest. They never move by themselves.
- Sections fade up once. No loading screen, no custom cursor, no carousel.
- `prefers-reduced-motion: reduce` turns off autoplay, parallax, view transitions, smooth scrolling and reveals.
  Data saving turns off autoplay.

## Images

- getdeluve screens and the film are read-only captures of the working pilot of December 2026 in a
  portfolio-only presentation mode (Emergency entry hidden in the recording browser; the application was not
  changed). Earlier states come from the builds of 21 October and 7 November 2026, untouched, and keep their date.
- Practice photo slots show photos of dental practices; names, ratings, prices and addresses are the pilot's
  own records.
- Client work uses authentic material, no labels on pictures. The Hertz screens were drawn again in 2026 with the archived
  texts, prices and car photos; the captions of the larger views say so.
- A website is shown whole, with its menu: the SME opening page of Goldbach is the page archived on 13 May 2025 with its
  original header film and icons (`assets/goldbach/v30`). The enlarge button never stands over the menu of the page shown.
- No portrait or personal photograph anywhere.

### A picture fills its frame (v34)

Owner, 24 Dec 2026, for the whole site: a picture always fills its frame. If that cannot be done, the picture does not go up.

- On phones the frame is as wide as the column. Two pictures that belong together share the column, half each.
- On wider screens no empty space stays beside a picture unless text or another picture stands there.
- Inside the frame the picture reaches every edge. No mat, no empty band, no letterbox.
- A fixed page capture is cut between two elements of the page: never through a word, a headline or a card, and never so
  that a block stays half empty. If no clean cut exists, another detail is shown or the picture is left out. A crop is a
  straight cut, nothing is retouched.
- Nothing lies on a picture: no arrow and no button. The enlarge badge shows on hover or focus, on touch for a moment when
  the picture comes into view, on every page. Until v33 it stayed on the Goldbach pictures and on the three Hertz screens.
  A screenshot taken by Playwright does not show the touch state; read the computed style (`badge34.py`).
- Check with `audit2.py` (portfolio-sources/v34-pictures-fill): every picture on every page at 320, 360, 390, 430, 560,
  768, 1024, 1280 and 1440 px, with a strip of each to look at.
- Left as they are and named to the owner in the report of 24 Dec 2026: the poster cards of the homepage (v20, their look
  was approved on 23 Dec), where a still runs off the edge of a coloured field on purpose, and the getdeluve film in a
  drawn phone at the top of its page.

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
