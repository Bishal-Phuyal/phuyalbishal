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

## Keep the portfolio accurate

The page identifies Bishal Phuyal as a Bachelor of Civil Engineering (BCE) student at Purwanchal Campus, Tribhuvan University (TU), Nepal. It lists six confirmed tools and a completed 10-day survey camp. It has no project showcase because the earlier project titles were examples, not verified work.

Before adding more information:

- Add a project only after Bishal confirms it is real and approves its description, tools, dates, and results.
- Do not add grades, dates, proficiency ratings, workshops, certifications, or other details unless they are confirmed.
- Add public contact details only with Bishal's approval. The display name is “Bishal Phuyal”; the surname-first form is “Phuyal, Bishal.”
- Preview the page in a browser and remove any internal editing notes before publishing.

## CV

The current CV control is intentionally disabled. Do not link the placeholder text file as a résumé.

When the real, approved PDF is ready:

1. Add it at `assets/docs/Bishal_Phuyal_CV.pdf`.
2. In `index.html`, replace the disabled **Download CV** button and its unavailable message with a link to `./assets/docs/Bishal_Phuyal_CV.pdf`, using the `download` attribute and the visible link text “Download CV.”
3. Preview the page and check that the download opens the correct PDF.

Do not create a pretend or sample CV PDF.

## Contact

No public email address or Web3Forms access key is present in the repository, so the Contact section is intentionally minimal and has no nonfunctional form controls.

To make Contact functional, Bishal can provide either:

- A public email address to add as a `mailto:` link; or
- A Web3Forms public access key and approval to add a form. The key is visible in a static site and is not a private password. Form submissions would be sent to Web3Forms, so review its [installation instructions](https://docs.web3forms.com/getting-started/installation) and [privacy policy](https://web3forms.com/privacy) before enabling the form. Never place a private account password or secret API credential in the website.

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
