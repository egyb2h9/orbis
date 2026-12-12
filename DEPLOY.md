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

## 3. Build the website copy

In a terminal, in the Orbis folder:

```
node tools/build-site.mjs
```

This creates the `site` folder: the game, its data, a favicon and the security settings file (`_headers`). Never edit `site` by hand; it is rebuilt from `index.html` each time.

To try it first exactly as Cloudflare will serve it, run `node tools/serve-site.mjs` and open http://localhost:5191.

## 4. Upload it

1. In Cloudflare: **Workers & Pages → Create → Pages → Upload assets**.
2. Name the project (for example `orbis`) and drag the whole **`site`** folder onto the page.
3. Press **Deploy**. After a minute it is live at an address like `orbis-xyz.pages.dev`. Open it and play a round to check.

If Cloudflare offers "Workers" instead of "Pages" for new projects, choose its static-site option: it reads the same `_headers` file.

## 5. Connect your domain

1. In the project: **Custom domains → Set up a custom domain**. Enter your domain, for example `orbisglobe.com`.
2. Add **`www.`** too, so both addresses work.
3. Cloudflare sets up the records and the HTTPS certificate. Allow a few minutes for the padlock to appear.

## 6. Security settings (one time)

Under your domain in the Cloudflare dashboard:

- **SSL/TLS → Edge Certificates:** turn on **Always Use HTTPS**, and set **Minimum TLS Version** to 1.2.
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
2. Run `node tools/build-site.mjs`.
3. In the Pages project: **Create deployment** → drag the new `site` folder.

Every upload is kept. If something is wrong, go to **Deployments**, find the last good one and choose **Rollback**. It takes seconds.

(Later, if you'd like a full history of changes, the project can deploy from a private GitHub repository instead. Protect that account the same way as in step 1.)

## 9. Things to remember

- **Credits and licences:** the Data panel lists every source and must stay there. Several sources require credit, including the Wikimedia Commons photos and historical-basemaps. CShapes, used for the 1900–1990 maps, allows **non-commercial use only**. That fits "never monetized", but it rules out ads, paid features or sponsorship unless those maps are replaced.
- **Don't add outside scripts.** No analytics, ad, chat or font services. The About panel promises no tracking and nothing loaded from other sites, and the security policy would block them anyway.
- **The claude.ai version** can stay. Its daily challenge shares the claude.ai link; the website shares its own address.
- **Cost:** Cloudflare Pages is free for this. The only bill is the domain.
