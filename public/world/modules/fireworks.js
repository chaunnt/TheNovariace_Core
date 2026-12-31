// Ambience only: fireworks over the lake on New Year's Eve, Vietnam time. Nobody has to be awake to light them.
const VIETNAM_OFFSET_MS = 7 * 3600000;
const DAY_MS = 24 * 3600000;
const EVE_START_HOUR = 20;
const NIGHT_END_HOUR = 1;
const MIDNIGHT_SHOW_MINUTES = 15;
const IDLE_CHECK_MS = 15000;
const SPARK_COUNT = 28;
const COLORS = ["#ffd978", "#f2a08a", "#a8d8b6", "#a9c8f0", "#cdb7f0"];

// "off" outside the night, "eve" while waiting, "midnight" for the first minutes of the year.
export function getFireworksPhase(timestamp) {
  const date = new Date(timestamp + VIETNAM_OFFSET_MS);
  const month = date.getUTCMonth(), day = date.getUTCDate(), hour = date.getUTCHours();
  if (month === 11 && day === 31) return hour >= EVE_START_HOUR ? "eve" : "off";
  if (month === 0 && day === 1 && hour < NIGHT_END_HOUR) {
    return hour === 0 && date.getUTCMinutes() < MIDNIGHT_SHOW_MINUTES ? "midnight" : "eve";
  }
  return "off";
}

function launch(map) {
  const burst = document.createElement("div");
  burst.className = "firework";
  burst.setAttribute("aria-hidden", "true");
  // Follow the slanted lake in map coordinates, then rise above the water.
  const x = 220 + Math.random() * 540;
  const water = 340 - (x - 490) * .3;
  const rise = 130 + Math.random() * 110;
  burst.style.left = x + "px";
  burst.style.top = water - rise + "px";
  burst.style.setProperty("--rise", rise + "px");
  burst.style.color = COLORS[Math.floor(Math.random() * COLORS.length)];
  const reach = 62 + Math.random() * 40;
  for (let index = 0; index < SPARK_COUNT; index++) {
    // Every other spark stops halfway, so a burst reads as two rings.
    const spark = document.createElement("i");
    spark.style.setProperty("--angle", index / SPARK_COUNT * 360 + "deg");
    spark.style.setProperty("--reach", (index % 2 ? reach * .55 : reach) + "px");
    burst.append(spark);
  }
  // Pseudo-elements also report the burst as target, so check which animation ended.
  burst.addEventListener("animationend", event => { if (event.animationName === "firework-life") burst.remove(); });
  map.append(burst);
}

export function mountFireworks(map) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  let timer = 0;
  function tick() {
    const phase = getFireworksPhase(Date.now());
    if (phase !== "off") launch(map);
    const wait = phase === "midnight" ? 500 + Math.random() * 500 : phase === "eve" ? 3500 + Math.random() * 4000 : IDLE_CHECK_MS;
    const untilMidnight = DAY_MS - (Date.now() + VIETNAM_OFFSET_MS) % DAY_MS;
    timer = setTimeout(tick, Math.min(wait, untilMidnight));
  }
  function handleVisibility() {
    clearTimeout(timer);
    if (!document.hidden) tick();
  }
  document.addEventListener("visibilitychange", handleVisibility);
  handleVisibility();
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", handleVisibility);
    for (const burst of map.querySelectorAll(".firework")) burst.remove();
  };
}
