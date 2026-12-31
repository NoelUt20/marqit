# MarqIt

Landing page for MarqIt, a real-ink highlighter with a camera inside.

Static site, no build step. Each page is its own HTML file. All pages share `site.css` (look) and `site.js` (menu, waitlist form, scroll effects), so change colours, sizes and spacing there and not in the pages. The top bar and footer are repeated in every page: change them in all of them.

Links and addresses leave out `.html` (marqit.se/pen, not marqit.se/pen.html). The files keep their names, and old addresses still work.

The Swedish pages are in `sv/`, with the same file names. A change to an English page needs the same change in `sv/`. The pages load `site.css?v=5` and `site.js?v=5`: raise the number in every page when either file changes, so visitors never get an old copy.

## Publish

marqit.se is built from the `gh-pages` branch. Merge changes into `main` first, then merge `main` into `gh-pages`. The site updates in about a minute.

## Waitlist

- The form posts to the Brevo form "MarqIt waitlist". Its address is `WAITLIST_URL` at the top of `site.js`. If you empty it, the form is switched off and says "Opening soon".
- Brevo emails a link that people click to confirm. If you turn that off in Brevo, set `WAITLIST_CONFIRM` to `false`. Do not turn on the captcha.

## To do

- Add a contact address with a working inbox to `privacy.html`.
- Fill in price, battery life, size and weight when they are known ("Announced at launch" for now).
- Link the extension on `download.html` when it is in the Chrome Web Store.
