# TropCreator: the old key-based Worker (not used)

The site no longer calls this Worker. All AI on TropVerse goes through your own Claude chat, so there is
nothing to set up. The files are kept in case you ever want a one-tap version; the steps below are the old ones,
and the site code would need changing to use it again.

## Old setup steps

TropCreator works without this. These steps switch on the "AI ideas" switch and "Get feedback" in the Studio.
The API key goes into Cloudflare as a Secret. It never goes into the website, the repo or a chat.

**Cost:** an API key is paid separately from a Claude Pro plan. The Worker uses Claude Haiku 5.5
($0.10 per million input tokens, $0.50 per million output tokens when this was written), so one request is around
a tenth of a cent or less, and it stops at 200 requests a day.

1. **Get a key.** Sign in at <https://platform.claude.com>, add a little credit under **Billing**
   (and set a low monthly spend limit), then **API keys → Create key**. Copy it.
2. **Create the Worker from GitHub.** At <https://dash.cloudflare.com>: **Workers & Pages → Create application**,
   choose **GitHub** (sometimes "Import a repository") and pick `TropVerse`.
3. In the settings shown before deploying:
   - **Project / Worker name:** `tropcreator` (exactly this)
   - **Root directory** (may be under "Advanced settings", or called "Path"): `dev/tropcreator/worker`
   - Leave the deploy command as `npx wrangler deploy`.
4. Press **Save and Deploy** and wait for it to finish.
5. **Add the key.** Open the `tropcreator` Worker → **Settings → Variables and Secrets → Add**.
   Type **Secret**, name `ANTHROPIC_API_KEY`, paste the key as the value, then **Deploy**.
6. **Check.** Open <https://tropcreator.troperianofficial.workers.dev>. You should see `{"ok":true,"ready":true}`.
   If your Worker's address is different, send that address (not the key) to Claude, or edit `WORKER` at the top of `TropCreator/app.js`.
7. Open TropCreator, switch on **AI ideas** and press **Shuffle**. Then try **Studio → Ask Claude**.

Already made the Worker before a code change? It redeploys by itself when `dev/tropcreator/worker/` changes on GitHub.

Change the limits in `worker/wrangler.toml` (`PER_MINUTE`, `PER_DAY`, `DAILY_MAX`).
If the key is ever exposed, delete it at platform.claude.com and make a new one.
