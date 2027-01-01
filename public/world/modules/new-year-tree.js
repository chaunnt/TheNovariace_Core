// A tree planted on 1 January 2027. Its size comes from its real age in Vietnam days, so nobody has to tend it.
const PLANTED_AT = Date.parse("2027-01-01T00:00:00+07:00");
const DAY_MS = 24 * 3600000;
const SPROUT_DAYS = 30;
const GROWN_DAYS = 730;
const POSITION = { x: 500, y: 612 };

// dayNumber is 1 on planting day; progress goes from 0 (planted) to 1 (fully grown after two years).
export function getTreeAge(timestamp) {
  const elapsedDays = Math.max(0, Math.floor((timestamp - PLANTED_AT) / DAY_MS));
  return {
    dayNumber: elapsedDays + 1,
    stage: elapsedDays < SPROUT_DAYS ? "sprout" : elapsedDays < GROWN_DAYS ? "young" : "grown",
    progress: Math.min(1, elapsedDays / GROWN_DAYS)
  };
}

export function mountNewYearTree(map, onOpen) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "new-year-tree";
  button.style.left = POSITION.x + "px";
  button.style.top = POSITION.y + "px";
  button.setAttribute("aria-label", "Cây trồng ngày 1/1/2027");
  button.innerHTML = '<i class="new-year-tree-plant"></i>';
  function update() {
    const age = getTreeAge(Date.now());
    button.dataset.stage = age.stage;
    button.style.setProperty("--growth", age.progress.toFixed(3));
    return age;
  }
  button.addEventListener("click", () => onOpen(update()));
  document.addEventListener("visibilitychange", update);
  update();
  map.append(button);
  return () => {
    document.removeEventListener("visibilitychange", update);
    button.remove();
  };
}
