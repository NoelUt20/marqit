# MarqIt

Landing page for MarqIt, a real-ink highlighter with a camera inside.

Static site, no build step. Each page is its own HTML file. All pages share `site.css` (look) and `site.js` (menu, waitlist form, scroll effects), so change colours, sizes and spacing there and not in the pages. The top bar and footer are repeated in every page: change them in all of them.

## Publish with GitHub Pages

1. Push this folder to a GitHub repository.
2. In the repository, open Settings → Pages.
3. Under "Build and deployment", choose "Deploy from a branch", branch `main`, folder `/ (root)`, and save.
4. After a minute the site is live at `https://<username>.github.io/<repo>/`.

## Before the waitlist opens

- Set `WAITLIST_URL` at the top of `site.js` to the `action` address in the Brevo form's embed code, and `WAITLIST_CONFIRM` to whether Brevo sends a confirmation email. The Brevo form must not use a captcha. While it is empty the form is switched off and says "Opening soon".
- Name the form service on `privacy.html`, with who is legally responsible for the addresses.
- Add a contact address with a working inbox to `privacy.html` (and a contact page, if wanted).

## To do

- Fill in price, battery life, size and weight when they are known ("Announced at launch" for now).
- Link the extension on `download.html` when it is in the Chrome Web Store.
