const LIBRARY_ROOT = "/public/world/library/";
const STYLE_URL = "/public/world/places/town-hall/town-hall.css";

function ensureStyles() {
  if (document.querySelector('link[data-town-hall-style="true"]')) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = STYLE_URL;
  link.dataset.townHallStyle = "true";
  document.head.append(link);
}

export function createTownHall() {
  ensureStyles();
  const root = document.createElement("section");
  root.className = "town-hall";
  root.setAttribute("aria-label", "Town Hall knowledge center");
  root.innerHTML = '<div class="town-hall__bar"><span class="town-hall__eyebrow">THE COMMON GROUND</span><span class="town-hall__status">Tri thức chung của vùng đất</span></div><div class="town-hall__content" aria-live="polite"><p>Đang mở cánh cửa tri thức...</p></div>';
  const content = root.querySelector(".town-hall__content");

  async function openPage(url, pushState = true) {
    content.setAttribute("aria-busy", "true");
    try {
      const response = await fetch(url, { credentials: "same-origin" });
      if (!response.ok) throw new Error("Không thể mở trang này.");
      const source = await response.text();
      const parsed = new DOMParser().parseFromString(source, "text/html");
      const article = parsed.querySelector("article");
      const main = parsed.querySelector("main");
      content.innerHTML = "";
      if (article) {
        const back = document.createElement("button");
        back.className = "town-hall__back";
        back.type = "button";
        back.textContent = "← Trở về trung tâm";
        back.addEventListener("click", () => openIndex());
        content.append(back, article.cloneNode(true));
      } else if (main) {
        content.append(...Array.from(main.childNodes).map(node => node.cloneNode(true)));
      } else {
        throw new Error("Trang không có nội dung HTML hợp lệ.");
      }
      if (pushState) root.dataset.currentPage = url;
    } catch (error) {
      content.innerHTML = "";
      const message = document.createElement("p");
      message.className = "town-hall__error";
      message.textContent = error.message || "Đã xảy ra lỗi khi mở nội dung.";
      const retry = document.createElement("button");
      retry.className = "town-hall__back";
      retry.textContent = "Thử lại";
      retry.addEventListener("click", () => openPage(url));
      content.append(message, retry);
    } finally {
      content.removeAttribute("aria-busy");
    }
  }

  function openIndex() {
    return openPage(LIBRARY_ROOT + "index.html");
  }

  content.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (!link) return;
    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin || !url.pathname.startsWith(LIBRARY_ROOT)) return;
    event.preventDefault();
    openPage(url.pathname + url.search + url.hash);
  });

  openIndex();
  return root;
}
