import { auren } from "../data/auren.js";
import { civan } from "../data/civan.js";
import { veran } from "../data/veran.js";
import { mountBench } from "./bench.js";
import { createCitizen } from "./citizen.js";
import { mountDaylight } from "./daylight.js";
import { mountFireworks } from "./fireworks.js";
import { mountMusic } from "./music.js";
import { mountNewYearTree } from "./new-year-tree.js";

const map = document.getElementById("map");
const viewport = document.getElementById("viewport");
const modal = document.getElementById("modal");
const content = document.getElementById("dialogContent");
let scale = 1, x = 0, y = 0, drag = null, disposeRoom = null, opener = null, viewBeforeSitting = null;

function render() {
  map.style.transform = `translate(calc(-50% + ${x}px),calc(-50% + ${y}px)) scale(${scale})`;
}
function fit() {
  scale = Math.max(.42, Math.min(Math.min(innerWidth / 1000, innerHeight / 680) * .96, 1.18));
  x = 0; y = 0; render();
}
function zoom(delta) {
  map.classList.remove("gliding");
  const next = Math.max(.42, Math.min(1.8, scale + delta));
  const ratio = next / scale; x *= ratio; y *= ratio; scale = next; render();
}
document.getElementById("zoomIn").addEventListener("click", () => zoom(.12));
document.getElementById("zoomOut").addEventListener("click", () => zoom(-.12));
document.getElementById("reset").addEventListener("click", fit);

viewport.addEventListener("pointerdown", event => {
  if (event.target.closest(".building,.citizen,.new-year-tree,.bench")) return;
  map.classList.remove("gliding");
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

function closeRoom() { if (disposeRoom) disposeRoom(); disposeRoom = null; content.classList.remove("wide"); }
function show(title, body) {
  closeRoom();
  if (!modal.classList.contains("open")) opener = document.activeElement;
  content.innerHTML = "";
  const head = document.createElement("div"); head.className = "dialog-head";
  const h = document.createElement("h2"); h.textContent = title;
  const close = document.createElement("button"); close.className = "close"; close.type = "button"; close.textContent = "×"; close.setAttribute("aria-label", "Close");
  close.addEventListener("click", hide);
  head.append(h, close); content.append(head, body);
  modal.classList.add("open"); close.focus();
}
function hide() {
  if (!modal.classList.contains("open")) return;
  closeRoom(); modal.classList.remove("open");
  if (opener) opener.focus(); opener = null;
}
// Rooms are loaded only when a place is opened; a broken room leaves the village usable.
async function openLibrary(title, intro, collectionIds) {
  const body = document.createElement("div"), waiting = makeNote("Đang mở cửa…"); body.append(makeNote(intro), waiting);
  show(title, body); content.classList.add("wide");
  try {
    const room = await import("../rooms/library/index.js");
    waiting.remove();
    if (body.isConnected && modal.classList.contains("open")) disposeRoom = room.mount(body, { collectionIds });
  } catch (error) {
    waiting.remove(); body.append(makeNote("This room could not be opened. Please close it and try again."));
  }
}
modal.addEventListener("click", event => { if (event.target === modal) hide(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") hide(); });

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
building({ x: 500, y: 190, title: "Town Hall", subtitle: "The heart of the village", action: () => openLibrary("Town Hall", "Tôn chỉ, Hiến chương và kiến trúc của vùng đất chung.", ["principles", "architecture", "origins"]) });
building({ x: 320, y: 320, title: "Quest Board", subtitle: "Journeys begin here", action: () => openLibrary("Quest Board", "Những việc đang có trong làng.", ["quests"]) });
building({ x: 675, y: 325, title: "Library", subtitle: "Stories & knowledge", action: () => openLibrary("Library", "Ký ức và câu chuyện của NOVARIACE.", ["chapters", "journal", "reports", "veran", "auren", "civan", "voices", "sources"]) });
building({ x: 500, y: 445, title: "Guild Quarter", subtitle: "Where communities work", action: () => show("Guild Quarter", makeNote("A place for Guilds to gather, coordinate, and build.")) });
building({ x: auren.home.x, y: auren.home.y, title: "AUREN's Cottage", subtitle: "Home", place: "home", action: openHome });
building({ x: auren.workplace.x, y: auren.workplace.y, title: "AUREN's Atelier", subtitle: "Workplace", place: "work", action: openWork });
building({ x: veran.home.x, y: veran.home.y, title: veran.home.title, subtitle: "Home & journal", place: "workshop", action: openVeran });
building({ x: civan.home.x, y: civan.home.y, title: civan.home.title, subtitle: "Home", place: "civan", action: openCivan });

function openCivan() { openLibrary(civan.home.title, civan.home.detail, ["civan"]); }
function openVeran() { openLibrary(veran.home.title, veran.home.detail, ["veran"]); }
function openNewYearTree({ dayNumber, stage }) {
  const body = document.createElement("div");
  const look = stage === "sprout" ? "Nó mới là một cái mầm." : stage === "young" ? "Nó đang lớn." : "Nó đã lớn hẳn.";
  body.append(makeNote(`VERAN trồng cây này ngày 1/1/2027. Hôm nay là ngày thứ ${dayNumber} của nó. ${look}`), makeNote("Cây lớn theo ngày thật trong hai năm. Không cần ai tưới, và vắng người thì nó vẫn lớn."));
  show("Cây đầu năm", body);
}
function makeNote(text) { const p = document.createElement("p"); p.textContent = text; return p; }
for (const [left, top] of [[170,155],[790,160],[825,440],[205,475],[480,85],[365,500],[700,120]]) {
  const tree = document.createElement("div"); tree.className = "tree"; tree.style.left = left + "px"; tree.style.top = top + "px"; map.append(tree);
}
createCitizen({ map, profile: auren, onOpen: openAuren });
createCitizen({ map, profile: veran, onOpen: openVeran });
createCitizen({ map, profile: civan, onOpen: openCivan });
window.addEventListener("resize", () => {
  fit();
  if (viewBeforeSitting) viewBeforeSitting = { scale, x, y };
});
mountDaylight(viewport);
mountFireworks(map);
mountNewYearTree(map, openNewYearTree);
function moveCamera(view) {
  map.classList.add("gliding"); ({ scale, x, y } = view); render();
}
map.addEventListener("transitionend", event => { if (event.target === map && !viewBeforeSitting) map.classList.remove("gliding"); });
mountBench(map, {
  onSit(view) { viewBeforeSitting ||= { scale, x, y }; moveCamera(view); },
  onStand() { const view = viewBeforeSitting; viewBeforeSitting = null; moveCamera(view); }
});
mountMusic(document.getElementById("music"));
fit();