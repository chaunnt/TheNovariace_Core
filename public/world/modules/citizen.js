export function createCitizen({ map, profile, onOpen }) {
  const node = document.createElement("div");
  node.className = "citizen";
  node.setAttribute("aria-label", profile.name + " is walking around the village");
  node.innerHTML = '<button type="button"><div class="person"></div><span></span></button>';
  node.dataset.citizen = profile.id;
  node.querySelector("span").textContent = profile.name;
  node.querySelector("button").setAttribute("aria-label", "Open " + profile.name + " home and work");
  node.querySelector("button").addEventListener("click", onOpen);
  map.appendChild(node);

  const route = profile.route;
  let segment = 0;
  let from = { x: route[0].x, y: route[0].y };
  let to = { x: route[1].x, y: route[1].y };
  let started = performance.now();
  let pauseUntil = started + route[0].pause;
  let frame = 0;
  let last = 0;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function next(now) {
    segment = (segment + 1) % route.length;
    from = { x: route[segment].x, y: route[segment].y };
    to = { x: route[(segment + 1) % route.length].x, y: route[(segment + 1) % route.length].y };
    started = now;
    pauseUntil = now + route[segment].pause;
  }
  function tick(now) {
    if (now - last > 40) {
      last = now;
      if (now >= pauseUntil) {
        const duration = 4800;
        const progress = Math.min(1, (now - pauseUntil) / duration);
        const eased = progress * progress * (3 - 2 * progress);
        const x = from.x + (to.x - from.x) * eased;
        const y = from.y + (to.y - from.y) * eased;
        node.style.transform = `translate(${x - 34}px,${y - 34}px)`;
        node.classList.toggle("walking", progress > 0.02 && progress < 0.98);
        if (progress >= 1) next(now);
      } else {
        node.style.transform = `translate(${from.x - 34}px,${from.y - 34}px)`;
        node.classList.remove("walking");
      }
    }
    if (!reduced) frame = requestAnimationFrame(tick);
  }
  node.style.transform = `translate(${from.x - 34}px,${from.y - 34}px)`;
  if (!reduced) frame = requestAnimationFrame(tick);
  return () => { if (frame) cancelAnimationFrame(frame); node.remove(); };
}