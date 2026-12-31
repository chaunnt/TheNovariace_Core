import { fetchLibraryDocument, fetchLibraryIndex } from "../../services/library.js";
import { createView, repositoryLink } from "./view.js";

const STYLES = new URL("./styles.css", import.meta.url).href;

export const manifest = {
  id: "library",
  version: "1.0.0",
  title: "Library",
  mountPoint: "world-overlay",
  permissions: [],
  dataSources: ["/public/library"],
};

function loadStyles() {
  if (document.querySelector(`link[href="${STYLES}"]`)) return;
  const link = document.createElement("link"); link.rel = "stylesheet"; link.href = STYLES;
  document.head.append(link);
}

// Resolves a link written inside a document: to another shelf page when we hold it, otherwise to GitHub.
function createLinkResolver(allCollections, item, openDocument) {
  return target => {
    if (/^https?:\/\//i.test(target)) return { href: target };
    if (!target || target.startsWith("#") || /^[a-z][a-z0-9+.-]*:/i.test(target)) return null;
    const path = decodeURI(new URL(target.split("#")[0], "http://library/" + item.sourcePath).pathname.slice(1));
    for (const collection of allCollections) {
      const found = collection.documents.find(entry => entry.sourcePath === path);
      if (found) return { href: repositoryLink(path), open: () => openDocument(collection, found) };
    }
    return { href: repositoryLink(path) };
  };
}

// Mounts the shelves named in collectionIds. Returns a dispose function.
export function mount(container, { collectionIds }) {
  loadStyles();
  let disposed = false, request = 0, all = [], shown = [], active = null;

  function showShelf(collection) { request += 1; active = collection; view.status(""); view.shelf(shown, collection); }
  async function openDocument(collection, item) {
    const current = ++request;
    view.status("Đang mở trang…");
    try {
      const source = await fetchLibraryDocument(collection.id, item.id);
      if (disposed || current !== request) return;
      view.status("");
      view.page(collection, item, source, createLinkResolver(all, item, openDocument));
      active = shown.includes(collection) ? collection : active;
      view.lastDocument = item.id;
    } catch (error) {
      if (!disposed && current === request) view.status("Chưa mở được trang này. Hãy thử lại sau.");
    }
  }
  const view = createView({
    onCollection: showShelf,
    onDocument: openDocument,
    onBack: () => { showShelf(active); view.focusDocument(view.lastDocument); },
  });
  container.append(view.root);

  view.status("Đang mở thư viện…");
  fetchLibraryIndex().then(index => {
    if (disposed) return;
    all = index.collections;
    shown = collectionIds.map(id => all.find(collection => collection.id === id)).filter(Boolean);
    if (shown.length) showShelf(shown[0]); else view.status("Chưa có trang nào ở đây.");
  }).catch(() => { if (!disposed) view.status("Thư viện chưa mở được. Hãy đóng lại và thử lần nữa."); });

  return () => { disposed = true; view.root.remove(); };
}
