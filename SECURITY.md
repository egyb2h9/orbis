# Security

Orbis is a static website: plain files, with no accounts. The only server code is a small Cloudflare Worker (`worker/index.js`) that receives the anonymous feedback form and stores the message, without anything about the sender.

## Reporting a problem

If you find a security problem (for example, a way to make the site run someone else's code, or a weakness in how it is hosted), please **report it privately** using GitHub's **Report a vulnerability** button on this repository's [Security tab](../../security/advisories/new). Please don't open a public issue for security problems.

Mistakes in facts, maps or borders aren't security problems: please open an ordinary issue for those. They are very welcome.

## What is in place

- A strict Content Security Policy: browsers run only Orbis's own files, never inline or outside scripts.
- HTTPS only (HSTS), no framing by other sites, no MIME sniffing.
- Nothing is loaded from other websites: no analytics, ads, fonts or scripts from third parties.
- On GitHub: secret scanning with push protection, Dependabot alerts and security updates, CodeQL code scanning, and a protected main branch.
