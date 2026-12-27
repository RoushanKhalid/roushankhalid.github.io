# Sk. Roushan Khalid — Personal Portfolio

Live site: **[roushankhalid.github.io](https://roushankhalid.github.io/)**

Personal portfolio of **Sk. Roushan Khalid** — AI & Software Engineer at **KPCloud** and Co-Founder (Strategy) at **UniRide** (a BitStream product).

## Highlights

- **Zero-Framework Static Build:** Semantic HTML5, custom CSS3 design system (`Warm White #F7F8F5` + `Forest Green #243C35`), and vanilla JavaScript.
- **Responsive Design:** Tuned across desktop, tablet, and mobile viewports (`1180px`, `1024px`, `960px`, `768px`, `640px`, `430px`).
- **Search & Social SEO:** Includes `ProfilePage`, `Person`, and `WebSite` JSON-LD structured data, Open Graph & Twitter Cards, `canonical`, `robots.txt`, and `sitemap.xml`.
- **Local Dev Server:** Includes `server.js` (Node.js) and `serve.bat` for local testing.

## Project Structure

```text
├── index.html          # Main portfolio page & structured data
├── admin/index.html    # Local portfolio data editor (/admin)
├── admin.html          # Redirect to /admin/ for old links
├── portfolio-data.json # Data edited by the admin panel
├── assets/
│   ├── css/            # Master stylesheet & admin styles
│   ├── js/             # Navigation, clipboard toast, and interactions
│   ├── images/         # Portrait & transparent PNG section illustrations
│   └── icons/          # Multi-resolution favicons
├── robots.txt          # Crawler directives
├── sitemap.xml         # Public URL sitemap
├── site.webmanifest    # Web app manifest
├── server.js           # Local Node.js dev server (port 3000, override with PORT)
├── serve.bat           # Quick local server launcher (Windows)
└── tests/              # node:test checks for the pages and dev server
```

## Hero Globe

The 3D globe behind the portrait uses Three.js. The page loads the bundled `assets/js/globe.js` after everything else; edit `assets/js/globe.src.js` and rebuild with the two commands in its header. Visitors with reduced motion, data saver or no WebGL see the static artwork instead.

## Run Locally

Using Node.js:

```bash
node server.js
```

Or on Windows, double-click `serve.bat` and open **http://localhost:3000/**. It uses Node when available and falls back to Python's static server (admin saving needs Node).

## Admin Panel

`/admin` edits `portfolio-data.json`. Saving writes the file only when the site runs through `node server.js`; anywhere else (e.g. GitHub Pages) the editor downloads the JSON instead. The sign-in is a client-side convenience gate, not real security.

> Note: the public page (`index.html`) is static HTML and does not read `portfolio-data.json` yet, so edits made in the admin panel do not change the live site.

## Tests

No dependencies needed (Node 18+):

```bash
node --test tests/
```

Covers broken local asset links, anchor targets, duplicate ids, image alt text, form labels, JSON-LD and data files, plus dev-server routing, error handling and dotfile protection.

## Connect

- **GitHub:** [github.com/RoushanKhalid](https://github.com/RoushanKhalid)
- **LinkedIn:** [linkedin.com/in/sk-roushan-khalid](https://linkedin.com/in/sk-roushan-khalid)
- **Email:** skroushankhalid.17@gmail.com
