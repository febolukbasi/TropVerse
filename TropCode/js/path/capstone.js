/* The final project of the HTML and CSS paths: the learner's own website gets JavaScript and becomes a
   portfolio they can download. It starts from their files (css-p5, which grew from html-p5). */
(function () {
const C = TropPath.ck;

/* model answer, cumulative: each step only adds to the one before */
const page = (button, projects, form) => `<a class="skip" href="#main">Skip to content</a>
<header>
  <h1>Ana Silva</h1>
  <nav>
    <a href="#likes">Likes</a>
    <a href="#work">Work</a>
    <a href="#contact">Contact</a>
  </nav>${button}
</header>
<main id="main">
<section id="likes">
  <h2>Things I like</h2>
  <ul>
    <li>Maps</li>
    <li>Music</li>
    <li>Mountains</li>
  </ul>
</section>
<section id="work">
  <h2>Work</h2>${projects}
</section>
<section id="skills">
  <h2>Skills</h2>
  <table>
    <caption>What I can do</caption>
    <tr><th scope="col">Skill</th><th scope="col">Level</th></tr>
    <tr><th scope="row">HTML</th><td>Confident</td></tr>
    <tr><th scope="row">CSS</th><td>Confident</td></tr>
    <tr><th scope="row">JavaScript</th><td>Growing</td></tr>
  </table>
</section>
<section id="faq">
  <h2>Questions</h2>
  <details>
    <summary>Are you open to projects?</summary>
    <p>Yes, small ones.</p>
  </details>
</section>
<section id="contact">
  <h2>Contact me</h2>
  <form${form ? ' id="contact-form" novalidate' : ""}>
    <label for="name">Name</label>
    <input id="name" name="name" required>
    <label for="email">Email</label>
    <input id="email" name="email" type="email" required>
    <label for="msg">Message</label>
    <textarea id="msg" name="message" required minlength="10"></textarea>
    <button>Send</button>
  </form>${form ? '\n  <p id="form-msg" role="status"></p>' : ""}
</section>
</main>
<footer>
  <p>&copy; Ana Silva. <a href="mailto:ana@example.com">Email me</a></p>
</footer>
`;
const BUTTON = '\n  <button type="button" id="theme" aria-pressed="false">Dark mode</button>';
const LIST = '\n  <ul id="projects"></ul>';
const SEARCH = '\n  <label for="search">Search my projects</label>\n  <input id="search" type="search">\n  <ul id="projects"></ul>';

const DARK = "--bg: #12171a; --card: #1b2328; --ink: #e6ecea; --accent: #6fd3c1;";
const CSS = `:root { --bg: #faf7f2; --card: #ffffff; --ink: #222831; --accent: #1d6f64; }
body { background: var(--bg); color: var(--ink); font-family: system-ui, sans-serif; line-height: 1.6; }
h1 { font-size: clamp(2rem, 6vw, 3.25rem); line-height: 1.2; }
h2 { color: var(--accent); }
a { color: #a23c22; }
main { max-width: 700px; margin: 0 auto; }
section { background: var(--card); border: 1px solid #8884; border-radius: 12px; padding: 20px; margin-bottom: 20px; }
header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; max-width: 700px; margin: 0 auto 20px; }
nav { display: flex; flex-wrap: wrap; gap: 16px; }
main ul { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; }
main li { background: var(--bg); border-radius: 10px; padding: 12px; }
table { border-collapse: collapse; width: 100%; }
th, td { border-bottom: 1px solid #8884; padding: 8px; text-align: left; }
form { display: flex; flex-direction: column; gap: 8px; }
input, textarea { font: inherit; padding: 8px; border: 1px solid #888; border-radius: 8px; }
button { font: inherit; padding: 10px 20px; background: var(--accent); color: var(--bg); border: 0; border-radius: 999px; }
@media (prefers-color-scheme: dark) {
  :root { ${DARK} }
  a { color: #ffb4a2; }
}
:root[data-theme="dark"] { ${DARK} }
:root[data-theme="light"] { --bg: #faf7f2; --card: #ffffff; --ink: #222831; --accent: #1d6f64; }
[data-theme="dark"] a { color: #ffb4a2; }
[data-theme="light"] a { color: #a23c22; }
:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
`;

const JS1 = `const root = document.documentElement;
const themeButton = document.querySelector("#theme");
let dark = matchMedia("(prefers-color-scheme: dark)").matches;
const saved = localStorage.getItem("theme");
if (saved) dark = saved === "dark";

function showTheme() {
  root.dataset.theme = dark ? "dark" : "light";
  themeButton.setAttribute("aria-pressed", String(dark));
}
themeButton.addEventListener("click", () => {
  dark = !dark;
  localStorage.setItem("theme", dark ? "dark" : "light");
  showTheme();
});
showTheme();
`;
const JS2 = JS1 + `
const projects = [
  { title: "This website", about: "Built one lesson at a time." },
  { title: "Tip calculator", about: "Splits a bill between friends." },
  { title: "Quiz game", about: "Five questions about mountains." },
];
const list = document.querySelector("#projects");
for (const p of projects) {
  const item = document.createElement("li");
  const title = document.createElement("h3");
  const about = document.createElement("p");
  title.textContent = p.title;
  about.textContent = p.about;
  item.append(title, about);
  list.append(item);
}
`;
const JS3 = JS2 + `
const search = document.querySelector("#search");
search.addEventListener("input", () => {
  const wanted = search.value.toLowerCase();
  for (const item of list.children) {
    item.hidden = !item.textContent.toLowerCase().includes(wanted);
  }
});
`;
const JS4 = JS3 + `
const form = document.querySelector("#contact-form");
const message = document.querySelector("#form-msg");
form.addEventListener("submit", event => {
  event.preventDefault();
  const name = form.querySelector("#name").value.trim();
  const email = form.querySelector("#email").value.trim();
  const text = form.querySelector("#msg").value.trim();
  if (!name || !email.includes("@") || !text) {
    message.textContent = "Please fill in your name, a real email and a message.";
    return;
  }
  message.textContent = "Thanks, " + name + "! I will write back soon.";
  form.reset();
});
`;

const shown = "const shown = () => t.$$('#projects li').filter(li => li.getClientRects().length); ";
const paint = "const paint = () => getComputedStyle(document.body).backgroundColor + getComputedStyle(document.documentElement).backgroundColor; ";

TropPath.capstone = {
  id: "web-portfolio", title: "Your portfolio website", plain: true, carry: "css-p5", tall: true,
  blurb: "HTML, CSS and JavaScript together: a website about you that you can download.",
  intro: "This is your own site from the HTML and CSS paths (or the example one, if you haven't built yours yet). Add JavaScript in four steps, then download it. The JavaScript path teaches everything used here.",
  steps: [
    { title: "A light and dark button", tab: "js",
      task: ["In HTML, add `<button type=\"button\" id=\"theme\">Dark mode</button>` in your header.",
        "In JavaScript, a click switches between light and dark colours. Set `aria-pressed` to `true` or `false` on the button, and remember the choice with `localStorage`.",
        "In CSS, give the other look its own colours, for example under `:root[data-theme=\"dark\"]` and `:root[data-theme=\"light\"]`."],
      hint: "Keep a `let dark` variable. On click, flip it, set `document.documentElement.dataset.theme` to `dark` or `light`, and save it.",
      sol: JS1, files: { html: page(BUTTON, "", false), css: CSS },
      checks: [C.run("The button switches the colours and back", paint + "const b = t.$('#theme'); t.ok(b && b.tagName === 'BUTTON', 'Add a <button id=\"theme\"> to your page.'); const a = paint(); t.click(b); await t.sleep(600); const c = paint(); t.ok(a !== c, 'Clicking the button should change the page background.'); t.click(b); await t.sleep(600); t.ok(paint() === a, 'A second click should bring the first colours back.');"),
        C.run("The button says whether it is on", "const b = t.$('#theme'); const a = b && b.getAttribute('aria-pressed'); t.ok(a === 'true' || a === 'false', 'Set aria-pressed to true or false on the button.'); t.click(b); t.ok(b.getAttribute('aria-pressed') !== a, 'aria-pressed should flip on each click.');"),
        C.run("The choice is remembered", "t.click('#theme'); t.ok(Object.keys(t.store).length, 'Save the choice with localStorage.setItem.');")] },
    { title: "Projects from a list", tab: "js",
      task: ["In your Work section, add an empty `<ul id=\"projects\"></ul>`.",
        "In JavaScript, make an array of at least three projects, each with a title and a short description. Loop over it and add one `<li>` per project, with an `<h3>` and a `<p>`."],
      hint: "`const projects = [{ title: \"…\", about: \"…\" }]`, then `for (const p of projects) { … list.append(item) }`. Use `textContent` to fill the elements.",
      sol: JS2, files: { html: page(BUTTON, LIST, false) },
      checks: [C.run("The list is filled by JavaScript", "const src = t.doc().querySelector('#projects'); t.ok(src, 'Add <ul id=\"projects\"></ul> to your HTML.'); t.ok(!src.querySelector('li'), 'Leave the list empty in HTML, so JavaScript fills it.'); t.ok(t.$$('#projects li').length >= 3, 'I need at least three projects in the list.');"),
        C.run("Each project has a title and a description", "const items = t.$$('#projects li'); t.ok(items.length && items.every(li => li.querySelector('h3') && li.querySelector('h3').textContent.trim() && li.querySelector('p') && li.querySelector('p').textContent.trim()), 'Give every <li> an <h3> and a <p> with text.');")] },
    { title: "Search your projects", tab: "js",
      task: ["Above the list, add a label and `<input id=\"search\" type=\"search\">`.",
        "While someone types, show only the projects whose text contains what they typed. Capital letters should not matter."],
      hint: "Listen for `input`. For each `<li>`, set `item.hidden` using `toLowerCase()` and `includes`.",
      sol: JS3, files: { html: page(BUTTON, SEARCH, false) },
      checks: [C.run("The search box has a label", "const s = t.$('#search'); t.ok(s, 'Add <input id=\"search\">.'); t.ok(s.labels.length || s.getAttribute('aria-label'), 'Add a <label for=\"search\">.');"),
        C.run("Typing filters the list", shown + "const all = shown().length, word = t.$('#projects h3').textContent.trim(); t.type('#search', word.toUpperCase()); await t.sleep(50); t.ok(shown().length && shown().length < all && shown().every(li => li.textContent.toLowerCase().includes(word.toLowerCase())), 'Searching for \"' + word + '\" should show only the matching projects.'); t.type('#search', 'qqqqzz'); await t.sleep(50); t.ok(!shown().length, 'Nothing should show when nothing matches.'); t.type('#search', ''); await t.sleep(50); t.ok(shown().length === all, 'An empty box should show every project again.');")] },
    { title: "A contact form that answers", tab: "js",
      task: ["Give your form `id=\"contact-form\"` and `novalidate`, and put `<p id=\"form-msg\" role=\"status\"></p>` under it. It needs a name input, an email input and a textarea.",
        "When the form is sent, stop the page from reloading. If something is missing or the email has no `@`, say so in `#form-msg`. Otherwise thank the person by name and empty the form."],
      hint: "Listen for `submit` on the form, call `event.preventDefault()`, read each `.value.trim()`, and finish with `form.reset()`. Nothing is really sent: that needs a server.",
      sol: JS4, files: { html: page(BUTTON, SEARCH, true) },
      checks: [C.run("An empty form gets a helpful message", "t.ok(t.$('#contact-form') && t.$('#form-msg'), 'Add id=\"contact-form\" to the form and a <p id=\"form-msg\"> under it.'); t.submit('#contact-form'); await t.sleep(50); t.ok(t.text('#form-msg'), 'Say what is missing when the form is empty.'); t.ok(!t.errors.length, t.errors[0]);"),
        C.run("A bad email is caught", "const f = t.$('#contact-form'), name = f.querySelector('input:not([type=email])'), mail = f.querySelector('input[type=email]'), area = f.querySelector('textarea'); t.ok(name && mail && area, 'The form needs a name input, an email input and a textarea.'); name.value = 'Robin'; mail.value = 'robin'; area.value = 'Hello there, nice site!'; t.submit('#contact-form'); await t.sleep(50); t.ok(!/robin/i.test(t.text('#form-msg')), 'Don\\'t thank someone whose email has no @.');"),
        C.run("A full form is thanked and emptied", "const f = t.$('#contact-form'), name = f.querySelector('input:not([type=email])'), mail = f.querySelector('input[type=email]'), area = f.querySelector('textarea'); name.value = 'Robin'; mail.value = 'robin@example.com'; area.value = 'Hello there, nice site!'; t.submit('#contact-form'); await t.sleep(50); t.ok(/robin/i.test(t.text('#form-msg')), 'Thank the person by name in #form-msg.'); t.ok(!name.value && !area.value, 'Empty the form afterwards with form.reset().');")] },
  ],
};
})();
