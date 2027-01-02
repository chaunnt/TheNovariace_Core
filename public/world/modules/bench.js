// A bench by the lake. Sitting does nothing useful: names and controls fade, and the lake stays. No timer, no record.
const POSITION = { x: 586, y: 392 };
const VIEW_CENTER = { x: 560, y: 325 };
const MAP_CENTER = { x: 500, y: 340 };
const VIEW_SIZE = { width: 540, height: 360 };
const MIN_SCALE = .85;
const MAX_SCALE = 2.3;

// Same { scale, x, y } shape as the village camera in world.js.
export function getSeatView(width, height) {
  const scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, width / VIEW_SIZE.width, height / VIEW_SIZE.height));
  return { scale, x: (MAP_CENTER.x - VIEW_CENTER.x) * scale, y: (MAP_CENTER.y - VIEW_CENTER.y) * scale };
}

export function mountBench(map, { onSit, onStand }) {
  const bench = document.createElement("button");
  bench.type = "button";
  bench.className = "bench";
  bench.style.left = POSITION.x + "px";
  bench.style.top = POSITION.y + "px";
  bench.setAttribute("aria-label", "Ngồi xuống ghế bên hồ");
  bench.innerHTML = '<i class="bench-art"></i>';

  // While seated the whole screen is one button, so any tap stands up and nothing opens by accident.
  const seat = document.createElement("button");
  seat.type = "button";
  seat.className = "seat";
  seat.setAttribute("aria-label", "Đứng dậy");
  seat.innerHTML = "<span>Ngồi bao lâu cũng được. Chạm vào đâu đó để đứng dậy.</span>";

  function sit() {
    document.body.classList.add("sitting");
    document.body.append(seat);
    seat.focus({ preventScroll: true });
    onSit(getSeatView(innerWidth, innerHeight));
  }
  function stand() {
    if (!seat.isConnected) return;
    document.body.classList.remove("sitting");
    seat.remove();
    onStand();
    bench.focus({ preventScroll: true });
  }
  function handleResize() { if (seat.isConnected) onSit(getSeatView(innerWidth, innerHeight)); }
  function handleKey(event) { if (event.key === "Escape") stand(); }

  bench.addEventListener("click", sit);
  seat.addEventListener("click", stand);
  document.addEventListener("keydown", handleKey);
  window.addEventListener("resize", handleResize);
  map.append(bench);
  return () => {
    stand();
    document.removeEventListener("keydown", handleKey);
    window.removeEventListener("resize", handleResize);
    bench.remove();
  };
}
