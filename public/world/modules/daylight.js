// Ambience only: the village follows the clock in Vietnam. Lit windows are not Citizen presence.
const VIETNAM_OFFSET_HOURS = 7;
const DAWN = { start: 5, end: 6.5 };
const DUSK = { start: 17.25, end: 18.75 };

function ramp(hour, { start, end }) {
  const progress = Math.max(0, Math.min(1, (hour - start) / (end - start)));
  return progress * progress * (3 - 2 * progress);
}

// 0 is full day, 1 is full night.
export function getNightAmount(timestamp) {
  const hour = (timestamp / 3600000 + VIETNAM_OFFSET_HOURS) % 24;
  return hour < 12 ? 1 - ramp(hour, DAWN) : ramp(hour, DUSK);
}

export function mountDaylight(viewport) {
  let timer = 0;
  function update() {
    viewport.style.setProperty("--night-amount", getNightAmount(Date.now()).toFixed(3));
  }
  function handleVisibility() {
    clearInterval(timer);
    if (document.hidden) return;
    update();
    timer = setInterval(update, 60000);
  }
  document.addEventListener("visibilitychange", handleVisibility);
  update();
  handleVisibility();
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", handleVisibility);
    viewport.style.removeProperty("--night-amount");
  };
}
