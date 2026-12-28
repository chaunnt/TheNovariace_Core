import { renderMarkdown } from "./markdown.js";

const REPOSITORY_URL = "https://github.com/chaunnt/TheNovariace_Core/blob/main/";

function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = "room-library__" + className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function createView({ onCollection, onDocument, onBack }) {
  const root = make("div"); root.dataset.room = "library";
  const status = make("p", "status"); status.setAttribute("role", "status");
  const body = make("div");
  root.append(status, body);
  const scrollTop = () => { const box = root.closest(".dialog"); if (box) box.scrollTop = 0; };

  return {
    root,
    status(text) { status.textContent = text; status.hidden = !text; },
    clear() { body.replaceChildren(); },
    shelf(collections, active) {
      const tabs = make("div", "shelves");
      if (collections.length > 1) for (const collection of collections) {
        const tab = make("button", "shelf", collection.title);
        tab.type = "button"; tab.setAttribute("aria-pressed", String(collection === active));
        tab.addEventListener("click", () => onCollection(collection));
        tabs.append(tab);
      }
      const note = make("p", "note", active.description);
      const list = make("ul", "books");
      for (const item of active.documents) {
        const row = make("li"), button = make("button", "book");
        button.type = "button"; button.dataset.document = item.id;
        button.append(make("strong", "", item.title));
        if (item.date) button.append(make("small", "", item.date));
        button.addEventListener("click", () => onDocument(active, item));
        row.append(button); list.append(row);
      }
      body.replaceChildren(tabs, note, active.documents.length ? list : make("p", "note", "Chưa có trang nào ở đây."));
    },
    page(collection, item, source, resolveLink) {
      const bar = make("div", "bar");
      const back = make("button", "back", "← " + collection.title); back.type = "button"; back.addEventListener("click", onBack);
      const origin = make("a", "origin", "Bản gốc trên GitHub");
      origin.href = REPOSITORY_URL + item.sourcePath; origin.target = "_blank"; origin.rel = "noopener noreferrer";
      bar.append(back, origin);
      const page = make("article", "page"); page.append(renderMarkdown(source, resolveLink));
      body.replaceChildren(bar, page); scrollTop(); back.focus({ preventScroll: true });
    },
    focusDocument(id) {
      const button = [...body.querySelectorAll("[data-document]")].find(node => node.dataset.document === id);
      if (button) button.focus();
    },
  };
}

export function repositoryLink(path) { return REPOSITORY_URL + path; }
