const $ = s => document.querySelector(s);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const defaults = { particles: true, glow: 50, dark: 65, blur: 0, sound: false, compact: false, reduce: calm, sort: "added" };
let opts = { ...defaults };
try { Object.assign(opts, JSON.parse(localStorage.getItem("voqcl-settings-3"))); } catch {}
const save = () => { try { localStorage.setItem("voqcl-settings-3", JSON.stringify(opts)); } catch {} };

// Trophy icons. A picture named in trophyImages (data.js) replaces the drawn one.
const tones = { platinum: ["#fff", "#cfcfcf", "#fff"], gold: ["#f2f2f2", "#999", "#ddd"], silver: ["#bbb", "#5e5e5e", "#999"], bronze: ["#777", "#2c2c2c", "#5a5a5a"] };
document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(tones).map(([k, c]) =>
  `<linearGradient id="g-${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient>`).join("")}</svg>`);

const art = {
  platinum: '<path d="M18 16C12 16 6 12 4 5c5 4 9 4 15 5zM46 16c6 0 12-4 14-11-5 4-9 4-15 5z"/><path d="m32 2 5 7-5 7-5-7z"/><path d="M18 18h28c0 13-5 22-11 24v8h-6v-8c-6-2-11-11-11-24z"/><path d="M22 50h20l3 6H19zM16 57h32v5H16z"/><path class="mark" d="m32 22 3 6 6 3-6 3-3 6-3-6-6-3 6-3z"/>',
  gold: '<path fill-rule="evenodd" d="M16 13H5c0 12 6 18 15 18l-2-5c-5 0-8-4-8-8h7zM48 13h11c0 12-6 18-15 18l2-5c5 0 8-4 8-8h-7z"/><path d="M15 8h34c0 17-6 28-14 30v11h-6V38c-8-2-14-13-14-30z"/><path d="M21 49h22v6H21zM17 56h30v6H17z"/><path class="mark" d="m32 13 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',
  silver: '<path d="M17 14H8c0 10 5 15 12 15v-4c-4 0-8-3-8-7h5zM47 14h9c0 10-5 15-12 15v-4c4 0 8-3 8-7h-5z"/><path d="M17 10h30v14c0 9-6 15-15 15s-15-6-15-15z"/><path d="M29 39h6v12h-6zM20 51h24v10H20z"/><path class="mark" d="m32 16 7 8-7 9-7-9z"/>',
  bronze: '<path d="M14 16h36c0 14-8 23-18 23s-18-9-18-23z"/><path d="M29 39h6v13h-6zM21 52h22v9H21z"/><circle class="mark" cx="32" cy="26" r="5"/>',
};
const images = typeof trophyImages === "undefined" ? {} : trophyImages;
const cup = (kind, extra = "") => images[kind]
  ? `<img class="cup ${extra}" src="${images[kind]}" alt="">`
  : `<svg class="cup ${kind} ${extra}" viewBox="0 0 64 64" fill="url(#g-${kind})" aria-hidden="true">${art[kind]}</svg>`;

// Social icons
[["playstation", "playstation", "PlayStation"], ["instagram", "instagram", "Instagram"], ["youtube", "youtube", "YouTube"],
 ["x", "x-twitter", "X"], ["tiktok", "tiktok", "TikTok"], ["twitch", "twitch", "Twitch"]].forEach(([key, icon, name]) => {
  const a = document.createElement("a");
  a.innerHTML = `<i class="fa-brands fa-${icon}" aria-hidden="true"></i><span>${name}</span>`;
  a.setAttribute("aria-label", name);
  a.title = name;
  if (socials[key]) Object.assign(a, { href: socials[key], target: "_blank", rel: "noopener noreferrer" });
  else a.title = name + " (no link yet)";
  $("#socials").append(a);
});

// Trophies
const kinds = ["platinum", "gold", "silver", "bronze"];
$("#trophies").innerHTML = kinds.map(k => `<li>${cup(k)}<b>${Number(trophies[k]) || 0}</b><span>${k}</span></li>`).join("");
$("#total").textContent = kinds.reduce((sum, k) => sum + (Number(trophies[k]) || 0), 0);

// Games
const byName = (a, b) => a.title.localeCompare(b.title);
const sorts = {
  added: () => 0,
  name: byName,
  percent: (a, b) => b.percent - a.percent || byName(a, b),
  platinum: (a, b) => b.platinum - a.platinum || byName(a, b),
};
function drawGames() {
  const query = $("#search").value.trim().toLowerCase();
  const found = games.filter(g => g.title.toLowerCase().includes(query)).sort(sorts[opts.sort] || sorts.added);
  $("#count").textContent = found.length + (found.length === 1 ? " game" : " games");
  $("#games").replaceChildren(...found.map(g => {
    const pct = Math.min(100, Math.max(0, Number(g.percent) || 0));
    const li = document.createElement("li");
    const label = g.platinum ? "Platinum earned" : "Platinum not earned";
    li.innerHTML = `<div class="info"><div class="row"><span></span><b>${pct}%</b></div><div class="bar" aria-hidden="true"><i style="width:${pct}%"></i></div></div>
      <span role="img" aria-label="${label}" title="${label}">${cup("platinum", g.platinum ? "" : "unearned")}</span>`;
    li.querySelector(".row span").textContent = g.title;
    const icon = document.createElement(g.icon ? "img" : "span");
    icon.className = "icon";
    if (g.icon) {
      Object.assign(icon, { src: g.icon.includes("/") ? g.icon : "icons/" + g.icon, alt: "", loading: "lazy" });
      icon.onerror = () => { const blank = document.createElement("span"); blank.className = "icon"; icon.replaceWith(blank); };
    }
    li.prepend(icon);
    return li;
  }));
  if (!found.length) $("#games").innerHTML = `<li class="empty">${games.length ? "No games match your search." : "Add your first game in data.js."}</li>`;
}
$("#search").oninput = drawGames;
$("#sort").onchange = e => { opts.sort = e.target.value; save(); drawGames(); };

// Particles
const canvas = $("#fx"), ctx = canvas.getContext("2d");
let dots = [], frame = 0;
function resize() {
  canvas.width = innerWidth; canvas.height = innerHeight;
  dots = Array.from({ length: Math.min(90, innerWidth / 14 | 0) }, () => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight,
    r: Math.random() * 1.8 + .4, v: Math.random() * .35 + .08 }));
}
function drift() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(255,255,255,.55)";
  for (const d of dots) {
    d.y -= d.v; d.x += Math.sin(d.y / 60) * .2;
    if (d.y < -4) d.y = canvas.height + 4;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 7); ctx.fill();
  }
  frame = requestAnimationFrame(drift);
}
addEventListener("resize", resize);
resize();

// Settings
const inputs = document.querySelectorAll("[data-key]");
function apply() {
  const root = document.documentElement;
  root.style.setProperty("--glow", opts.glow / 100);
  root.style.setProperty("--dark", opts.dark / 100);
  root.style.setProperty("--blur", opts.blur + "px");
  root.classList.toggle("compact", opts.compact);
  root.classList.toggle("reduce", opts.reduce);
  cancelAnimationFrame(frame);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (opts.particles && !opts.reduce) drift();
  inputs.forEach(i => i.type === "checkbox" ? i.checked = opts[i.dataset.key] : i.value = opts[i.dataset.key]);
  $("#sort").value = opts.sort;
}
inputs.forEach(i => i.oninput = () => {
  opts[i.dataset.key] = i.type === "checkbox" ? i.checked : Number(i.value);
  save(); apply();
});
$("#gear").onclick = () => $("#settings").showModal();
$("#close").onclick = () => $("#settings").close();
$("#settings").onclick = e => { if (e.target === e.currentTarget) { const r = e.currentTarget.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.currentTarget.close(); } };
$("#reset").onclick = () => { opts = { ...defaults }; save(); apply(); drawGames(); };

// Click sound, generated in code
let audio;
addEventListener("click", e => {
  if (!opts.sound || !e.target.closest("a,button,input,select")) return;
  audio ||= new AudioContext();
  const osc = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime;
  osc.frequency.setValueAtTime(880, t);
  osc.frequency.exponentialRampToValueAtTime(440, t + .08);
  gain.gain.setValueAtTime(.08, t);
  gain.gain.exponentialRampToValueAtTime(.001, t + .09);
  osc.connect(gain).connect(audio.destination);
  osc.start(t); osc.stop(t + .1);
});

// Greyscale favicon (keeps the original if the image host blocks this)
const img = new Image();
img.crossOrigin = "anonymous";
img.onload = () => {
  try {
    const c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = c.height = 64;
    g.filter = "grayscale(1)";
    g.beginPath(); g.arc(32, 32, 32, 0, 7); g.clip();
    g.drawImage(img, 0, 0, 64, 64);
    $("#favicon").href = c.toDataURL();
  } catch {}
};
img.src = $("header img").src;

apply();
drawGames();
