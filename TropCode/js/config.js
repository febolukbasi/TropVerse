/* TropCode configuration.
   ─────────────────────────────────────────────────────────────────────────────
   By default TropCode stores progress in the browser (localStorage) and supports
   several players on one device. To enable real accounts, friends across devices
   and a shared leaderboard on your own hosting (e.g. GitHub Pages), create a free
   Firebase project and paste its web config below. See README.md, "Online accounts".

   When TropCode runs inside Claude (as a Claude artifact) it uses Claude accounts
   automatically and ignores this file. */
window.TROP_CONFIG = {
  firebase: null
  // firebase: {
  //   apiKey: "YOUR_API_KEY",
  //   authDomain: "your-project.firebaseapp.com",
  //   projectId: "your-project",
  //   appId: "1:000000000000:web:0000000000000000"
  // }
};
