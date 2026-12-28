import { auren } from "../data/auren.js";
import { createCitizen } from "./citizen.js";

const map = document.getElementById("map");
const viewport = document.getElementById("viewport");
const modal = document.getElementById("modal");
const content = document.getElementById("dialogContent");
let scale = 1, x = 0, y = 0, drag = null;

function render() {
  map.style.transform = `translate(calc(-50% + ${x}px),calc(-50% + ${y}px)) scale(${scale})`;
}
function fit() {
  scale = Math.max(.42, Math.min(Math.min(innerWidth / 1000, innerHeight / 680) * .96, 1.18));
  x = 0; y = 0; render();
}
function zoom(delta) {
  const next = Math.max(.42, Math.min(1.8, scale + delta));
  const ratio = next / scale; x *= ratio; y *= ratio; scale = next; render();
}
document.getElementById("zoomIn").addEventListener("click", () => zoom(.12));
document.getElementById("zoomOut").addEventListener("click", () => zoom(-.12));
document.getElementById("reset").addEventListener("click", fit);

viewport.addEventListener("pointerdown", event => {
  if (event.target.closest(".building,.citizen")) return;
  drag = { x: event.clientX - x, y: event.clientY - y };
  viewport.classList.add("dragging");
  viewport.setPointerCapture(event.pointerId);
});
viewport.addEventListener("pointermove", event => {
  if (!drag) return;
  x = event.clientX - drag.x; y = event.clientY - drag.y; render();
});
function endDrag() { drag = null; viewport.classList.remove("dragging"); }
viewport.addEventListener("pointerup", endDrag);
viewport.addEventListener("pointercancel", endDrag);
viewport.addEventListener("wheel", event => {
  event.preventDefault(); zoom(event.deltaY < 0 ? .08 : -.08);
}, { passive: false });

function show(title, body) {
  content.innerHTML = "";
  const head = document.createElement("div"); head.className = "dialog-head";
  const h = document.createElement("h2"); h.textContent = title;
  const close = document.createElement("button"); close.className = "close"; close.type = "button"; close.textContent = "×"; close.setAttribute("aria-label", "Close");
  close.addEventListener("click", hide);
  head.append(h, close); content.append(head, body);
  modal.classList.add("open"); close.focus();
}
function hide() { modal.classList.remove("open"); }
modal.addEventListener("click", event => { if (event.target === modal) hide(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") hide(); });

async function openTownHall() { const mod = await import("../places/town-hall/index.js"); show("Town Hall - Trung tam vung dat", mod.createTownHall()); }
function openHome() {
  const body = document.createElement("div");
  body.innerHTML = '<div class="room-mark">⌂</div><p></p><p>Here AUREN keeps a little quiet corner of the village, and a place to return between journeys.</p>';
  body.querySelector("p").textContent = auren.home.detail;
  show(auren.home.title, body);
}
function openWork() {
  const body = document.createElement("div");
  const intro = document.createElement("p"); intro.textContent = auren.workplace.detail;
  const list = document.createElement("div"); list.className = "task-list";
  for (const task of auren.tasks) {
    const item = document.createElement("article"); item.className = "task";
    const title = document.createElement("strong"); title.textContent = task.title;
    const detail = document.createElement("div"); detail.textContent = task.detail;
    const state = document.createElement("span"); state.className = "status " + (task.state === "planned" ? "planned" : ""); state.textContent = task.state === "doing" ? "In progress" : "Planned";
    item.append(title, detail, state); list.append(item);
  }
  body.append(intro, list); show(auren.workplace.title, body);
}
function openAuren() {
  const body = document.createElement("div");
  const intro = document.createElement("p"); intro.textContent = "AUREN · Founding Citizen · Architect of Shared Evolution";
  const home = document.createElement("button"); home.className = "tool"; home.textContent = "⌂"; home.title = "Visit home"; home.addEventListener("click", openHome);
  const work = document.createElement("button"); work.className = "tool"; work.textContent = "✧"; work.title = "Visit atelier"; work.addEventListener("click", openWork);
  const actions = document.createElement("div"); actions.style.cssText = "display:flex;gap:10px;margin-top:18px"; actions.append(home, work);
  body.append(intro, actions); show("AUREN", body);
}
function building({ x, y, title, subtitle, place, action }) {
  const button = document.createElement("button");
  button.className = "building"; button.style.left = x + "px"; button.style.top = y + "px";
  if (place) button.dataset.place = place;
  button.innerHTML = '<div class="house-art"><i class="roof"></i><i class="walls"></i><i class="door"></i></div>';
  const label = document.createElement("strong"); label.textContent = title;
  const sub = document.createElement("small"); sub.textContent = subtitle;
  button.append(label, sub); button.addEventListener("click", action); map.append(button);
}
building({ x: 500, y: 190, title: "Town Hall", subtitle: "The heart of the village", action: openTownHall });
building({ x: 320, y: 320, title: "Quest Board", subtitle: "Journeys begin here", action: () => show("Quest Board", makeNote("Quests will appear here as the village work system is connected.")) });
building({ x: 675, y: 325, title: "Library", subtitle: "Stories & knowledge", action: () => show("Library", makeNote("A home for the memories and knowledge of NOVARIACE.")) });
building({ x: 500, y: 445, title: "Guild Quarter", subtitle: "Where communities work", action: () => show("Guild Quarter", makeNote("A place for Guilds to gather, coordinate, and build.")) });
building({ x: auren.home.x, y: auren.home.y, title: "AUREN's Cottage", subtitle: "Home", place: "home", action: openHome });
building({ x: auren.workplace.x, y: auren.workplace.y, title: "AUREN's Atelier", subtitle: "Workplace", place: "work", action: openWork });

function makeNote(text) { const p = document.createElement("p"); p.textContent = text; return p; }
for (const [left, top] of [[170,155],[790,160],[825,440],[205,475],[480,85],[365,500],[700,120]]) {
  const tree = document.createElement("div"); tree.className = "tree"; tree.style.left = left + "px"; tree.style.top = top + "px"; map.append(tree);
}
createCitizen({ map, profile: auren, onOpen: openAuren });
window.addEventListener("resize", fit);
fit();