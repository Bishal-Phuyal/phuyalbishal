# Bishal Phuyal — portfolio site

A small static portfolio made with HTML, CSS, and vanilla JavaScript. It has no framework, build step, backend, or website dependencies. The repository is `Bishal-Phuyal/phuyalbishal`; the GitHub account username has not been verified, so do not assume a `username.github.io` address.

## Preview on your computer

Open a terminal in the repository folder and start a simple local web server.

**macOS or Linux**

```sh
python3 -m http.server 8000
```

**Windows**

```powershell
py -m http.server 8000
```

Then open <http://localhost:8000> in your browser. Keep the terminal window open while previewing. Press Ctrl+C in that window to stop the server.

## Replace example content with verified information

The project titles are examples to confirm or replace, not claims that the work has been completed. Before publishing:

1. Confirm which project topics describe real work. Replace or remove the example labels only after confirmation.
2. Add only descriptions, methods, dates, tools, results, and measurements that Bishal verifies. Do not invent metrics or outcomes.
3. Confirm software and equipment experience before changing “experience to confirm.” Do not add ratings, stars, or proficiency claims without approval.
4. Add the university, education dates, survey-camp details, workshops, or certifications only after they are confirmed. Remove a section entry if it does not apply.
5. Add only contact links and addresses Bishal has approved for public display. The surname-first form is “Phuyal, Bishal”; the display name is “Bishal Phuyal.”
6. Review the wording and page in a browser before publishing. Remove internal editing notes that are not intended for visitors.

## CV

The current CV control is intentionally disabled. Do not link the placeholder text file as a résumé.

When the real, approved PDF is ready:

1. Add it at `assets/docs/Bishal_Phuyal_CV.pdf`.
2. In `index.html`, replace the disabled **Download CV** button and its unavailable message with a link to `./assets/docs/Bishal_Phuyal_CV.pdf`, using the `download` attribute and the visible link text “Download CV.”
3. Preview the page and check that the download opens the correct PDF.

Do not create a pretend or sample CV PDF.

## Contact form: Web3Forms

The form is inactive while its configuration contains `YOUR_WEB3FORMS_ACCESS_KEY`. It does not send anything in that state.

To configure it, first review Web3Forms' [installation instructions](https://docs.web3forms.com/getting-started/installation) and [privacy policy](https://web3forms.com/privacy), then:

1. Create a Web3Forms access key through their service.
2. In `index.html`, replace the placeholder value in `data-web3forms-access-key="YOUR_WEB3FORMS_ACCESS_KEY"` with that access key.
3. Preview the site, submit a test message yourself, and confirm that Web3Forms reports success before telling anyone the form works.

A Web3Forms access key is a **public form key**, not a private password. A key placed in a static website can be seen by visitors and may be reused by others. Never put an account password, private API secret, or other confidential credential in the page. When configured, the sender's name, email address, and message are sent to Web3Forms for processing and delivery; Web3Forms and its service providers may process submission and request information under their policies. The site includes a notice for visitors. Keep it accurate, collect only what is needed, and check the provider's current privacy terms before activating the form. The page reports success only when Web3Forms returns a successful response.

## Publish with GitHub Pages

The intended setup is GitHub Pages publishing from the existing repository's `main` branch and repository root; no build step is required.

1. Confirm you are working in the existing `Bishal-Phuyal/phuyalbishal` repository. Do not rename it or assume a GitHub username.
2. In the repository, open **Settings → Pages**.
3. Under the build and deployment settings, choose **Deploy from a branch**, select **main**, and choose the repository root (`/ (root)`). Save the setting.
4. Wait for GitHub Pages to finish publishing, then open the address GitHub shows. The project-site address depends on the actual account owner; confirm it in GitHub rather than guessing it.

Do not enable a custom domain until its registration and approval are complete and the DNS instructions below have been reviewed.

## Custom domain: `phuyalbishal.com.np`

This is a checklist for a future setup, not a claim that the domain is registered or active. It does not change DNS or GitHub settings automatically.

1. **Wait for domain registration and approval.** Check the official [`.np` registration portal](https://register.com.np/), its [FAQ](https://register.com.np/FAQs), and [terms](https://register.com.np/terms-and-conditions). Do not assume the registrar accepts a particular nameserver provider or that any application will be approved.
2. **Confirm Cloudflare nameserver eligibility before changing nameservers.** Check with the `.np` registrar or its current instructions that it allows the assigned Cloudflare nameservers for this domain. Cloudflare's [full setup documentation](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/) explains that Cloudflare assigns nameservers and that they must be entered at the registrar for a full setup. Do not change nameservers until the registrar confirms that this is allowed. Review the registrar's and Cloudflare's current DNSSEC guidance as well if DNSSEC is enabled.
3. **Add the custom domain in GitHub Pages.** GitHub recommends adding the domain to the repository's Pages settings before configuring provider DNS, to reduce the risk of another site claiming an unverified domain. In the existing repository, open **Settings → Pages** and enter exactly `phuyalbishal.com.np`. The root `CNAME` file must remain unchanged and contain exactly that domain on one line. GitHub may maintain the CNAME when Pages settings are saved; verify the file rather than replacing it with a different hostname.
4. **Prepare the Cloudflare DNS zone carefully, if the registrar permits the nameserver change.** Review existing records before moving DNS management. Copy and preserve unrelated records (for example, email and verification records); do not delete records just because they are not needed for GitHub Pages. Add the following standard GitHub Pages apex records with the name `@`:

   | Type | Name | Value | Cloudflare proxy status during validation |
   | --- | --- | --- | --- |
   | A | `@` | `185.199.108.153` | DNS only |
   | A | `@` | `185.199.109.153` | DNS only |
   | A | `@` | `185.199.110.153` | DNS only |
   | A | `@` | `185.199.111.153` | DNS only |
   | AAAA | `@` | `2606:50c0:8000::153` | DNS only |
   | AAAA | `@` | `2606:50c0:8001::153` | DNS only |
   | AAAA | `@` | `2606:50c0:8002::153` | DNS only |
   | AAAA | `@` | `2606:50c0:8003::153` | DNS only |

   “DNS only” is Cloudflare's gray-cloud setting: it publishes the DNS answer without proxying the website traffic. Keep these records DNS-only while validating GitHub Pages. Cloudflare explains the difference in its [proxy status guide](https://developers.cloudflare.com/dns/proxy-status/). GitHub's [custom-domain DNS guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) lists the official record values. Do not add a `www` record unless a separate `www` setup is intentionally chosen.
5. **Wait for GitHub's checks.** In **Settings → Pages**, wait until GitHub's DNS check and HTTPS certificate status indicate readiness. The timing can vary; do not rely on a fixed propagation promise. If a check fails, compare the records with GitHub's [custom-domain troubleshooting guidance](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/troubleshooting-custom-domains-and-github-pages) and Cloudflare's documentation.
6. **Enable Enforce HTTPS only after GitHub indicates HTTPS is ready.** Use **Settings → Pages → Enforce HTTPS** after the certificate check succeeds. See GitHub's [HTTPS guidance](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https).

This README does not guess whether the `.np` registrar will accept Cloudflare nameservers, and DNS configuration should be done only after checking the current registrar requirements.
