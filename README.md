# Bishal Phuyal — Civil Engineering portfolio

A lightweight personal portfolio built with semantic HTML, CSS, and vanilla JavaScript. It is designed for static GitHub Pages hosting and has no framework, build step, backend, package manifest, or runtime dependencies.

## Current content and features

- Confirmed identity and education: a Bachelor of Civil Engineering (BCE) student at Purwanchal Campus, Tribhuvan University (TU), Nepal.
- Academic interests: water resources and irrigation; transportation and highway engineering; construction management; surveying; structural and foundation engineering.
- Six confirmed tools: AutoCAD, ETABS, Total Station (TS), Theodolite, Python, and Microsoft Excel.
- A completed 10-day survey camp involving field observation, traverse control and closure, Excel reduction, and AutoCAD plotting. The work is described as team-based; no camp year, location, map scale, or individual map authorship is claimed.
- A designed, downloadable CV PDF using only owner-confirmed education, tools, interests, and survey-camp details.
- A persistent theme preference, active section navigation, and a contact form with an email-draft fallback.

The project portfolio is intentionally unpublished until the owner can provide approved project materials. The survey camp remains in the Engineering Experience section only; no map, project report, unsupported outcome, or individual authorship claim is shown.

## Repository structure

```text
.
├── index.html             # Portfolio content, metadata, and JSON-LD
├── 404.html               # GitHub Pages and custom-domain not-found page
├── CNAME                  # Existing custom-domain declaration
├── robots.txt             # Search-crawler rules
├── sitemap.xml            # Canonical homepage URL
├── css/style.css          # Responsive design tokens and page styles
├── js/main.js             # Theme, active section, and form behavior
├── assets/favicon.svg     # Local site icon
└── assets/docs/           # Current CV PDF and placeholder note
```

## Local preview

From the repository root, start Python's built-in static server:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000> and stop the server with Ctrl+C. No dependency installation or build is needed. This preview is not a substitute for testing on the deployed GitHub Pages hostname.

## Contact form configuration

The form has two modes:

1. **No service key (current state):** after valid form submission, JavaScript constructs a `mailto:` draft using the existing recipient and fills in the subject and message. The visitor must review and send it. The site does not send the draft or verify delivery. The visitor's browser/device must have an email handler configured. Typing into fields alone never navigates away.
2. **Optional Web3Forms mode:** the form can post to `https://api.web3forms.com/submit` when an owner-supplied access key is set in the form's `data-web3forms-key` attribute in `index.html`. Obtain the key from the intended Web3Forms account and confirm its recipient settings there. A successful HTTP/provider response is reported as service acceptance, not guaranteed inbox delivery. If the service is unavailable or rejects a submission, the visitor is offered the email-draft fallback.

No Web3Forms key has been supplied or configured, so provider submission is **not enabled or verified**. A static site's browser-visible provider key is public, not a secret; use only a provider-approved public form key. Never put a private account password or secret credential in this repository. The current `mailto:` recipient is not shown in visible page text, but is discoverable in the page source and is not private. The form collects only a visitor's name, email address, and message.

Before enabling a provider, review its current privacy and spam-protection settings and update the visible form notice if the data recipient or handling changes. No backend endpoint, `/api/contact` fallback, automatic mail delivery, or third-party service is required for the current email-draft mode.

## CV

`assets/docs/Bishal_Phuyal_CV.pdf` is the current designed CV download. It includes:

- BCE at Purwanchal Campus, Tribhuvan University, from 2080 BS (2023 AD) to present; no expected completion year is stated.
- SEE (Grade 10), 2078 BS, and SLC (Grade 12, Science), 2080 BS, at Sainik Awasiya Mahavidyalaya, Dharan, Sunsari.
- The six confirmed tools, the five stated academic interests, and the 10-day team survey-camp activities.

The PDF omits email, phone, social links, grades, and unsupported claims. The portfolio URL is included as the contact route. Update the PDF only when the owner confirms additional details; never link `assets/docs/resume-placeholder.txt` as a résumé.

## Projects

The project portfolio is intentionally blank/unpublished until approved project materials are available. The survey camp appears only under Engineering Experience and is not presented as a separate project. Add a future project only after the title, category, description, role/team attribution, methods, tools, evidence, and any outcomes are confirmed. Do not fill missing details with invented results. Team-created maps or drawings must be identified as collaborative work, not sole authorship, and should not be published without approval.

## GitHub Pages and domain

The site is static and expects publishing from the repository root; there is no Express server, `package.json`, build output, or API backend in this repository. For GitHub Pages, select the desired source branch and root directory in the repository's Pages settings. These instructions do not change account settings or deploy the site.

The existing root `CNAME` contains `phuyalbishal.com.np`. The canonical URL and sitemap use `https://phuyalbishal.com.np/`. A `CNAME` file alone does not prove the domain's DNS, registration, GitHub Pages association, or HTTPS certificate is active. Keep the file unchanged; verify the Pages status and registrar/DNS requirements before making any external changes. Do not modify DNS based on this README alone.

## SEO, accessibility, and maintenance

The page includes a descriptive title and summary, canonical URL, Open Graph and Twitter metadata, and a conservative `Person` JSON-LD record. There is no owner-approved share image yet, so no made-up photo or social image is referenced. `robots.txt` and `sitemap.xml` use the existing canonical domain.

The source uses native headings, landmarks, labeled form fields, keyboard focus styling, reduced-motion handling, high-contrast light/dark tokens, and a theme control. Static checks cannot verify rendered layout, screen-reader experience, or third-party form delivery; complete those checks in a browser-enabled environment before production approval.

Keep personal facts and team attribution accurate. Do not add grades, dates, credentials, employment, unsupported tool proficiency, personal/contact links, or project outcomes without the owner's confirmation. No license has been selected.
