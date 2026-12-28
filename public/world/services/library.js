// Read-only adapter for the world library API. No UI here.
const LIBRARY_ROOT = "/public/library";
let indexRequest = null;

async function request(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Library request failed (${response.status})`);
  return response;
}

export function fetchLibraryIndex() {
  if (!indexRequest) {
    indexRequest = request(`${LIBRARY_ROOT}/index.json`).then(response => response.json());
    indexRequest.catch(() => { indexRequest = null; });
  }
  return indexRequest;
}

export async function fetchLibraryDocument(collectionId, documentId) {
  const url = `${LIBRARY_ROOT}/documents/${encodeURIComponent(collectionId)}/${encodeURIComponent(documentId)}`;
  return (await request(url)).text();
}
