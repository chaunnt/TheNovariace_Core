// Small Markdown-to-DOM renderer. It only creates known elements and text nodes,
// so raw HTML inside a document is shown as text and never executed.
const INLINE = /(`+)([\s\S]+?)\1|!?\[((?:[^\[\]]|\[[^\]]*\])*)\]\(([^()\s]*(?:\([^()\s]*\)[^()\s]*)*)(?:\s+"[^"]*")?\)|\*\*([\s\S]+?)\*\*|(?<![\p{L}\p{N}*])\*(?!\s)([^*\n]+?)\*(?![\p{L}\p{N}*])|(?<![\p{L}\p{N}_])_(?!\s)([^\n]+?)_(?![\p{L}\p{N}_])|<?(https?:\/\/[^\s<>)\]]*[^\s<>)\].,;:!?"'*_`])>?/u;

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function appendInline(parent, source, resolveLink) {
  let rest = source;
  while (rest) {
    const match = INLINE.exec(rest);
    if (!match) break;
    if (match.index) parent.append(rest.slice(0, match.index));
    if (match[1]) {
      parent.append(element("code", match[2].trim()));
    } else if (match[3] !== undefined) {
      appendLink(parent, match[4], node => appendInline(node, match[3], resolveLink), resolveLink);
    } else if (match[8]) {
      appendLink(parent, match[8], node => node.append(match[8]), resolveLink);
    } else {
      const node = element(match[5] !== undefined ? "strong" : "em");
      appendInline(node, match[5] ?? match[6] ?? match[7], resolveLink);
      parent.append(node);
    }
    rest = rest.slice(match.index + match[0].length);
  }
  if (rest) parent.append(rest);
}

function appendLink(parent, target, fill, resolveLink) {
  const link = resolveLink(target);
  const node = element(link ? "a" : "span");
  if (link) {
    node.href = link.href;
    if (link.open) {
      node.addEventListener("click", event => { event.preventDefault(); link.open(); });
    } else {
      node.target = "_blank";
      node.rel = "noopener noreferrer";
    }
  }
  fill(node);
  parent.append(node);
}

function splitRow(line) {
  const cells = [];
  let cell = "", inCode = false;
  const text = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === "\\" && text[i + 1] === "|") { cell += "|"; i += 1; continue; }
    if (text[i] === "`") inCode = !inCode;
    if (text[i] === "|" && !inCode) { cells.push(cell.trim()); cell = ""; } else cell += text[i];
  }
  cells.push(cell.trim());
  return cells;
}

const FENCE = /^\s*(```|~~~)/;
const HEADING = /^(#{1,6})\s+(.*?)\s*#*$/;
const RULE = /^\s*([-*_])(\s*\1){2,}\s*$/;
const QUOTE = /^\s*>\s?/;
const ITEM = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
const TABLE_RULE = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;

function isTableStart(lines, i) {
  return lines[i].includes("|") && lines[i + 1] !== undefined && lines[i + 1].includes("-") && lines[i + 1].includes("|") && TABLE_RULE.test(lines[i + 1]);
}
function startsBlock(lines, i) {
  const line = lines[i];
  return FENCE.test(line) || HEADING.test(line) || RULE.test(line) || QUOTE.test(line) || ITEM.test(line) || isTableStart(lines, i);
}

function renderTable(lines, start, resolveLink) {
  const wrap = element("div"); wrap.className = "room-library__table"; wrap.tabIndex = 0;
  const table = element("table");
  const row = (line, tag) => {
    const tr = element("tr");
    for (const text of splitRow(line)) { const cell = element(tag); appendInline(cell, text, resolveLink); tr.append(cell); }
    return tr;
  };
  const head = element("thead"); head.append(row(lines[start], "th"));
  const body = element("tbody");
  let i = start + 2;
  while (i < lines.length && lines[i].trim() && lines[i].includes("|")) { body.append(row(lines[i], "td")); i += 1; }
  table.append(head, body); wrap.append(table);
  return [wrap, i];
}

function renderList(lines, start, resolveLink) {
  const first = ITEM.exec(lines[start]);
  const indent = first[1].length;
  const ordered = /\d/.test(first[2]);
  const list = element(ordered ? "ol" : "ul");
  if (ordered) list.start = parseInt(first[2], 10);
  let i = start;
  while (i < lines.length) {
    const match = ITEM.exec(lines[i]);
    if (!match || match[1].length > indent + 1 || match[1].length < indent || /\d/.test(match[2]) !== ordered) break;
    const inner = [match[3]];
    const contentIndent = lines[i].length - match[3].length;
    i += 1;
    while (i < lines.length) {
      const line = lines[i];
      const depth = line.length - line.trimStart().length;
      if (!line.trim()) {
        const next = lines[i + 1];
        if (next === undefined || !next.trim() || next.length - next.trimStart().length <= indent) break;
        inner.push(""); i += 1; continue;
      }
      if (depth <= indent && startsBlock(lines, i)) break;
      inner.push(line.slice(Math.min(depth, contentIndent))); i += 1;
    }
    const item = element("li");
    renderBlocks(item, inner, resolveLink, true);
    list.append(item);
    let peek = i;
    while (peek < lines.length && !lines[peek].trim()) peek += 1;
    if (peek > i && peek < lines.length && ITEM.test(lines[peek])) i = peek;
  }
  return [list, i];
}

function renderBlocks(parent, lines, resolveLink, tight = false) {
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i += 1; continue; }
    if (FENCE.test(line)) {
      const fence = FENCE.exec(line)[1];
      const code = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith(fence)) { code.push(lines[i]); i += 1; }
      i += 1;
      const pre = element("pre"); pre.tabIndex = 0; pre.append(element("code", code.join("\n"))); parent.append(pre);
      continue;
    }
    const heading = HEADING.exec(line);
    if (heading) {
      const node = element("h" + Math.min(6, heading[1].length + 2));
      appendInline(node, heading[2], resolveLink); parent.append(node); i += 1; continue;
    }
    if (RULE.test(line)) { parent.append(element("hr")); i += 1; continue; }
    if (QUOTE.test(line)) {
      const quoted = [];
      while (i < lines.length && QUOTE.test(lines[i])) { quoted.push(lines[i].replace(QUOTE, "")); i += 1; }
      const quote = element("blockquote"); renderBlocks(quote, quoted, resolveLink); parent.append(quote);
      continue;
    }
    if (isTableStart(lines, i) || ITEM.test(line)) {
      const [node, next] = isTableStart(lines, i) ? renderTable(lines, i, resolveLink) : renderList(lines, i, resolveLink);
      parent.append(node); i = next; continue;
    }
    const text = [line.trim()];
    i += 1;
    while (i < lines.length && lines[i].trim() && !startsBlock(lines, i)) { text.push(lines[i].trim()); i += 1; }
    const target = tight ? parent : element("p");
    appendInline(target, text.join(" "), resolveLink);
    if (!tight) parent.append(target);
  }
}

export function renderMarkdown(source, resolveLink) {
  const root = document.createDocumentFragment();
  renderBlocks(root, source.replace(/\r\n?/g, "\n").split("\n"), resolveLink);
  return root;
}
