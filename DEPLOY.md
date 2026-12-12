# Putting Orbis on your own domain

Orbis is a set of plain files with no server, database or logins. These steps put it on Cloudflare Pages. Cloudflare copies the files to servers around the world. It costs nothing while nobody visits and copes with a sudden rush without any work from you. It is free; you pay only for the domain.

Cloudflare's screens change from time to time. If a button below has moved, its help pages use the same names. **Do every step that involves a payment or a password yourself.**

---

## 1. Make the accounts safe first

Someone who wanted to spread malware through Orbis would not attack the site itself, because there is no server to attack. They would try to get into **your accounts** and upload their own files. So:

1. **The email account you will sign up with** is the master key, because password resets go there. Give it a strong unique password and a passkey or security key (or at least an authenticator app, not text messages).
2. **Create a Cloudflare account** at dash.cloudflare.com with that email.
   - Use a unique password from a password manager.
   - Turn on two-factor login straight away: My Profile → Authentication. Use a passkey or security key if you can.
   - Save the backup codes somewhere safe and offline.
3. Don't share the login. If someone else ever helps, invite them as a member with limited rights instead.

## 2. Buy the domain

The easiest place is **Cloudflare Registrar** (Domain Registration → Register Domains). It sells at cost, sets up the address records and the anti-forgery protection (DNSSEC) for you, and keeps everything in one well-protected account. If it doesn't sell the ending you want, buy from another well-known registrar and follow its steps to point the domain's "nameservers" to Cloudflare.

Whichever you use:
- Turn on **auto-renew** and pay for **several years**. A domain that lapses can be bought by someone else, and that is a common way sites get hijacked.
- Keep **transfer lock** on. It is on by default at Cloudflare.
- Check the **renewal price** as well as the first year, especially for .io.

## 3. Put the code on GitHub

The Orbis folder is already a git repository with a first commit. Protect your GitHub account like the others: a passkey or security key, and backup codes kept offline (Settings → Password and authentication).

Create the repository on GitHub and push to it (Claude can do this with the `gh` command once you choose public or private). Then, in the repository's **Settings → Branches**, add a rule for `main` that blocks force pushes and deletion, so history can't be rewritten.

## 4. Connect Cloudflare to GitHub

1. In Cloudflare: **Workers & Pages → Create → Import a repository** (Cloudflare now sets new sites up as "Workers"; the repository's `wrangler.jsonc` tells it to publish the `site` folder as plain files).
2. Allow Cloudflare's GitHub app, and give it access to **only the Orbis repository**, not all repositories.
3. Choose the repository and set:
   - Project name: `orbis` (must match `name` in `wrangler.jsonc`)
   - Build command: `node tools/build-site.mjs`
   - Deploy command: `npx wrangler deploy`
   - **Enable Preview builds: off.** Changes go straight to `main`, so previews of other branches aren't needed.
   - **Protect with Cloudflare Access: off.** That puts a login in front of preview addresses, which are switched off.
4. Press **Deploy**. After a minute or two it is live at an address like `orbis.<your-subdomain>.workers.dev`. Open it and play a round to check.

From then on, every push to `main` rebuilds and publishes the site by itself.

To try the website copy on your computer first, exactly as Cloudflare will serve it: `node tools/build-site.mjs`, then `node tools/serve-site.mjs`, and open http://localhost:5191. Never edit the `site` folder by hand; it is rebuilt each time and isn't stored in git.

## 5. Connect your domain

1. Open the **orbis** Worker → **Settings → Domains & Routes → Add → Custom domain**. Add the domain and its `www.` address.
2. Cloudflare sets up the records and the HTTPS certificate within a few minutes.
3. List both addresses under `routes` in `wrangler.jsonc` (orbisglobe.com and www.orbisglobe.com already are) and set `"workers_dev": false`, so only your domain serves the site.

## 6. Security settings (one time)

Under your domain in the Cloudflare dashboard:

- **SSL/TLS → Edge Certificates:** turn on **Always Use HTTPS**, and set **Minimum TLS Version** to 1.2. On the same page, Cloudflare's own **HSTS** setting replaces the one in `_headers`: enable it with **Max Age 12 months**, **No-Sniff on**, and leave **Preload off** (preload is very hard to undo).
- **DNS → Settings:** make sure **DNSSEC** is on. It is on already if Cloudflare Registrar sold you the domain.
- **DNS → Records:** add these, so nobody can send email pretending to be your domain (Orbis sends none):
  - Type `TXT`, name `@`, content `v=spf1 -all`
  - Type `TXT`, name `_dmarc`, content `v=DMARC1; p=reject;`
  - If you later set up **Email Routing** to receive mail at your domain (for example hello@yourdomain), Cloudflare adds its own SPF record when you turn it on. A domain may have only one SPF record, so delete the `v=spf1 -all` one at that point. Keep the DMARC record.
- **Notifications:** turn on alerts for your account, so you hear about logins and changes.

The security headers are already in `site/_headers`, and Cloudflare sends them with every page:
- **Content Security Policy:** only Orbis's own files may run or load, and no inline scripts are allowed. Even if someone slipped a script into the page, browsers would refuse to run it.
- **HSTS:** browsers will only ever use HTTPS for your domain.
- **Frame blocking:** other sites can't show Orbis inside theirs to trick people.
- **No sniffing:** browsers won't treat a data file as a script.

To check them after launch, enter your address at **securityheaders.com** or **developer.mozilla.org/en-US/observatory**. They should score A or better.

Optional, later: a CAA record limits which companies may issue HTTPS certificates for your domain. If you add one, check afterwards under SSL/TLS → Edge Certificates that your certificate is still active. Cloudflare adds the certificate authorities it needs automatically.

## 7. Know if something goes wrong

Set up a free uptime monitor, such as UptimeRobot. Use a **keyword** check that looks for the word `Orbis` on your home page every 5 minutes and emails you if it disappears. You will find out quickly if the site goes down or is replaced.

## 8. Updating the site

1. Change `index.html` (or ask Claude to), and test it locally.
2. Commit and push to `main`. Cloudflare rebuilds and publishes it in a minute or two.

Every deployment is kept. If something is wrong, open the Worker's **Deployments** tab, find the last good version and choose **Rollback**. It takes seconds. Fix the problem in git afterwards, because the next push publishes whatever is on `main`.

## 9. Reading feedback

The "Send feedback" and "Report a problem" forms save messages in a Cloudflare D1 database called `orbis-feedback` (nothing about the sender is stored). To read them, in the Orbis folder:

```
node tools/feedback.mjs            # new messages
node tools/feedback.mjs done 3 4   # mark 3 and 4 as dealt with
node tools/feedback.mjs all        # everything
```

Or ask Claude to "check the Orbis feedback". You can also browse them in the Cloudflare dashboard under **Storage & databases → D1 → orbis-feedback → Console**.

The Worker refuses messages from other websites and limits each connection to 5 a minute; it accepts at most 1,000 messages a day in total. If spam ever gets through, Cloudflare's free rate-limiting rule (Security → WAF → Rate limiting rules, on the path `/api/feedback`) can tighten this further.

## 10. Things to remember

- **Credits and licences:** the Data panel lists every source and must stay there. Several sources require credit, including the Wikimedia Commons photos and historical-basemaps. CShapes, used for the 1900–1990 maps, allows **non-commercial use only**. That fits "never monetized", but it rules out ads, paid features or sponsorship unless those maps are replaced.
- **Don't add outside scripts.** No analytics, ad, chat or font services. The About panel promises no tracking and nothing loaded from other sites, and the security policy would block them anyway.
- **The claude.ai version** can stay. Its daily challenge shares the claude.ai link; the website shares its own address.
- **Cost:** Cloudflare Pages is free for this. The only bill is the domain.
