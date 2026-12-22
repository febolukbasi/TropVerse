/* TropCreator money: monetisation checker, sponsorship price and pitch email. Numbers stay in this browser. */
(() => {
  "use strict";
  const TV = window.TropVerse;
  const $ = (id) => document.getElementById(id);
  const KEY = "tropcreator.money";
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  let st = TV.load(KEY, {}) || {};
  st = { goal: "ytfan", stats: {}, niche: "Entertainment and vlogs", ...st };
  const save = () => TV.save(KEY, st);

  /* Rules checked 22 December 2026. Sources are linked in the guide. */
  const LABEL = { subs: "Subscribers", hours: "Watch hours, last 12 months", shorts: "Shorts views, last 90 days", uploads: "Public uploads, last 90 days", followers: "Followers", streamed: "Hours streamed", days: "Days streamed", viewers: "Average viewers", views: "Views, last 30 days" };
  const late = new Date() >= new Date("2027-02-01T00:00:00");
  const GOALS = {
    ytfan: { name: "YouTube: fan funding (memberships, Super Chat)", all: [["subs", 500], ["uploads", 3]], any: [["hours", 3000], ["shorts", 3e6]], note: "You also need an eligible country, two-step verification and a linked AdSense account." },
    ytads: { name: "YouTube: ad revenue", all: [["subs", 1000]], any: late ? [["hours", 8000], ["shorts", 2e7]] : [["hours", 4000], ["shorts", 1e7]], note: late ? "The bar for new applicants from 1 February 2027." : "Until 31 January 2027. From 1 February 2027 new applicants need 8,000 watch hours or 20 million Shorts views." },
    twitch: { name: "Twitch Affiliate (to get paid out)", all: [["followers", 25], ["streamed", 4], ["days", 4], ["viewers", 3]], note: "The 3 average viewers must be reached on 4 different days. Twitch shows your exact progress in the Creator Dashboard." },
    tiktok: { name: "TikTok Creator Rewards", all: [["followers", 10000], ["views", 100000]], note: "You must be 18 or older, with a personal account in good standing, where the programme runs." },
  };
  const fmt = (n) => n.toLocaleString("en-GB");
  function bar(k, need) {
    const have = st.stats[st.goal + k] || 0, box = el("div", "bar"), line = el("div"), p = el("div", "tv-progress"), i = el("i");
    line.append(el("span", "", LABEL[k]), el("b", "", have >= need ? "✅ " + fmt(need) : fmt(have) + " / " + fmt(need)));
    i.style.width = Math.min(100, (have / need) * 100) + "%"; p.append(i); box.append(line, p);
    return box;
  }
  function bars() {
    const g = GOALS[st.goal], has = ([k, n]) => (st.stats[st.goal + k] || 0) >= n;
    const out = g.all.map(([k, n]) => bar(k, n));
    if (g.any) out.push(el("p", "small", "Plus one of these:"), ...g.any.map(([k, n]) => bar(k, n)));
    if (g.all.every(has) && (!g.any || g.any.some(has))) out.push(el("p", "", "🎉 Your numbers meet this bar. The platform still reviews your account."));
    $("bars").replaceChildren(...out);
  }
  function goal() {
    const g = GOALS[st.goal];
    $("fields").replaceChildren(...g.all.concat(g.any || []).map(([k]) => {
      const lab = el("label", "tv-field"), n = el("input", "tv-input");
      n.type = "number"; n.min = 0; n.inputMode = "numeric"; n.value = st.stats[st.goal + k] || "";
      n.addEventListener("input", () => { st.stats[st.goal + k] = Math.max(0, Number(n.value) || 0); save(); bars(); });
      lab.append(el("span", "tv-label", LABEL[k]), n);
      return lab;
    }));
    $("goalNote").textContent = g.note;
    bars();
  }
  if (!GOALS[st.goal]) st.goal = "ytfan";
  Object.entries(GOALS).forEach(([k, g]) => $("goal").append(new Option(g.name, k)));
  $("goal").value = st.goal;
  $("goal").addEventListener("change", () => { st.goal = $("goal").value; save(); goal(); });

  /* dollars per 1,000 views: https://1of10.com/blog/youtube-sponsorship-rates/ */
  const NICHES = { "Finance and investing": [35, 50], "Software and tech": [30, 50], "Business and marketing": [25, 40], "Education": [20, 35], "Health and fitness": [18, 30], "Beauty and fashion": [15, 25], "Food and cooking": [12, 22], "Travel": [12, 20], "Gaming": [10, 20], "Entertainment and vlogs": [8, 15] };
  function price() {
    const v = Math.max(0, Number(st.views) || 0), [a, b] = NICHES[st.niche];
    const d = (n) => "$" + fmt(Math.round((v / 1000) * n));
    $("price").textContent = v ? `${d(a)} to ${d(b)}${b === 50 ? "+" : ""}` : "–";
  }
  Object.keys(NICHES).forEach((k) => $("niche").append(new Option(k, k)));
  if (!NICHES[st.niche]) st.niche = "Entertainment and vlogs";
  $("niche").value = st.niche; $("views").value = st.views || "";
  $("views").addEventListener("input", () => { st.views = $("views").value; save(); price(); pitch(); });
  $("niche").addEventListener("change", () => { st.niche = $("niche").value; save(); price(); });

  const FIELDS = ["pName", "pLink", "pNiche", "pBrand", "pIdea"];
  function pitchText() {
    const v = (id, d) => (st[id] || "").trim() || d, brand = v("pBrand", "[brand]"), views = Number(st.views) || 0;
    const subject = `Video idea for ${brand}`;
    const body = `Hi ${brand} team,\n\nI'm ${v("pName", "[your name]")}, and I make ${v("pNiche", "[what you make]")}: ${v("pLink", "[channel link]")}\n\n` +
      (views ? `My videos usually get about ${fmt(views)} views.\n\n` : "") +
      `An idea for you: ${v("pIdea", "[one specific idea that shows their product doing something]")}\n\nIf that sounds interesting, I can send audience numbers, timing and a price.\n\nThanks for reading,\n${v("pName", "[your name]")}`;
    return { subject, body };
  }
  function pitch() {
    const { subject, body } = pitchText();
    $("pitch").textContent = `Subject: ${subject}\n\n${body}`;
    $("mail").href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
  FIELDS.forEach((id) => { $(id).value = st[id] || ""; $(id).addEventListener("input", () => { st[id] = $(id).value; save(); pitch(); }); });
  $("copyPitch").onclick = () => navigator.clipboard.writeText($("pitch").textContent).then(() => TV.toast("Copied"), () => TV.toast("Couldn't copy. Select the text instead."));
  goal(); price(); pitch();
})();
