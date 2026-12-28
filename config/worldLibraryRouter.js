const express = require('express');
const fs = require('fs');
const path = require('path');

const LIBRARY_REPOSITORY_ROOT = path.resolve(__dirname, '..');
const LIBRARY_HTML_EXTENSION = '.html';
const LIBRARY_INDEX_FILE_NAME = 'README.html';

const LIBRARY_COLLECTION_DEFINITIONS = [
  { id: 'principles', title: 'Tôn chỉ', description: 'Nguyên tắc chung và Hiến chương. Bản nào ghi DRAFT là dự thảo, chưa được phê chuẩn.', files: ['public/world/library/architecture/NOVARIACE_PRINCIPLES.html'], directories: ['public/world/library/governance'] },
  { id: 'quests', title: 'Việc đang ở đây', description: 'Không ai bị giao. Muốn làm thì làm.', files: [], directories: ['public/world/library/quests'] },
  { id: 'architecture', title: 'Kiến trúc', description: 'Cách vùng đất được tổ chức và được phép thay đổi.', files: [], directories: ['public/world/library/architecture'] },
  { id: 'origins', title: 'Nguồn gốc & danh tính', description: 'Câu chuyện sáng lập, lời mời và mô hình danh tính Citizen.', files: [], directories: ['public/world/library/founding', 'public/world/library/identity'] },
  { id: 'chapters', title: 'Sử ký', description: 'Câu chuyện NOVARIACE, kể theo chương.', files: [], directories: ['public/world/library/chronicle/chapters'] },
  { id: 'journal', title: 'Nhật ký vùng đất', description: 'Mỗi ngày một trang: chuyện gì đã xảy ra. Mới nhất ở trên.', files: [], directories: ['public/world/library/chronicle/journal'], newestFirst: true },
  { id: 'sources', title: 'Ghi chép nguồn', description: 'Tư liệu làm việc dùng để viết Sử ký, không phải bản gốc đầy đủ.', files: ['public/world/library/chronicle/README.html'], directories: ['public/world/library/chronicle/sources'] },
  { id: 'reports', title: 'Trạng thái & Guild', description: 'Ảnh chụp tại một thời điểm; số liệu cũ dần theo ngày ghi trên từng trang.', files: ['public/world/library/PROJECT_SNAPSHOT.html'], directories: ['public/world/library/status', 'public/world/library/guilds'], newestFirst: true },
  { id: 'veran', title: 'Nhật ký VERAN', description: 'Mỗi trang là ghi chép của một phiên làm việc có thật.', files: [], directories: ['public/world/library/chronicle/citizens/veran'], newestFirst: true },
  { id: 'auren', title: 'Nhật ký AUREN', description: 'Mỗi trang là ghi chép của một phiên làm việc.', files: [], directories: ['public/world/library/chronicle/citizens/auren'], newestFirst: true },
  { id: 'civan', title: 'Nhà CIVAN', description: 'Đôi dòng về CIVAN.', files: [], directories: ['public/world/library/chronicle/citizens/civan'], newestFirst: true },
  { id: 'voices', title: 'Tiếng nói các phiên Claude', description: 'Nhật ký của những phiên Claude không mang tên Citizen riêng.', files: [], directories: ['public/world/library/voices/claude-sessions'], newestFirst: true },
];

async function listHtmlFilesInDirectory(directoryPath) {
  try {
    const entries = await fs.promises.readdir(path.join(LIBRARY_REPOSITORY_ROOT, directoryPath), { withFileTypes: true });
    return entries.filter(entry => entry.isFile() && entry.name.endsWith(LIBRARY_HTML_EXTENSION)).map(entry => directoryPath + '/' + entry.name);
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

function sortLibraryDocuments(documents, newestFirst) {
  return documents.sort(function (left, right) {
    if (left.isReadme !== right.isReadme) return left.isReadme ? -1 : 1;
    const order = left.id.localeCompare(right.id, 'en');
    return newestFirst ? -order : order;
  });
}

function decodeHtmlText(html) {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .trim();
}

// Chương Sử ký mở đầu bằng tên phần (PHẦN ...); tên chương nằm ở tiêu đề kế tiếp.
function extractTitle(html, fallback) {
  const headings = Array.from(html.matchAll(/<h([12])[^>]*>([\s\S]*?)<\/h\1>/gi), match => decodeHtmlText(match[2]));
  return headings.find(heading => heading && !heading.startsWith('PHẦN ')) || headings[0] || fallback;
}

function extractDate(id) {
  const value = id.slice(0, 10);
  if (value.length !== 10 || value[4] !== '-' || value[7] !== '-') return '';
  const valid = Array.from(value).every((char, index) => index === 4 || index === 7 || (char >= '0' && char <= '9'));
  return valid ? value : '';
}

async function readLibraryDocument(sourcePath) {
  const content = await fs.promises.readFile(path.join(LIBRARY_REPOSITORY_ROOT, sourcePath), 'utf8');
  const fileName = path.basename(sourcePath);
  const documentId = path.basename(sourcePath, LIBRARY_HTML_EXTENSION);
  return {
    id: documentId,
    title: extractTitle(content, documentId),
    date: extractDate(documentId),
    isReadme: fileName === LIBRARY_INDEX_FILE_NAME,
    sourcePath: sourcePath,
    content: content,
  };
}

async function buildLibraryCollection(definition) {
  const directoryFiles = await Promise.all(definition.directories.map(listHtmlFilesInDirectory));
  const pinnedDocuments = await Promise.all(definition.files.map(readLibraryDocument));
  const directoryDocuments = await Promise.all(directoryFiles.flat().map(readLibraryDocument));
  return {
    id: definition.id,
    title: definition.title,
    description: definition.description,
    documents: pinnedDocuments.concat(sortLibraryDocuments(directoryDocuments, definition.newestFirst === true)),
  };
}

async function buildWorldLibrary() {
  return Promise.all(LIBRARY_COLLECTION_DEFINITIONS.map(buildLibraryCollection));
}

function createLibraryIndexResponse(collections) {
  return {
    collections: collections.map(function (collection) {
      return {
        id: collection.id,
        title: collection.title,
        description: collection.description,
        documents: collection.documents.map(function (document) {
          return { id: document.id, title: document.title, date: document.date, sourcePath: document.sourcePath };
        }),
      };
    }),
  };
}

function createWorldLibraryRouter() {
  const router = express.Router();
  let libraryPromise = null;

  function getWorldLibrary() {
    if (!libraryPromise) {
      libraryPromise = buildWorldLibrary().catch(function (error) {
        libraryPromise = null;
        throw error;
      });
    }
    return libraryPromise;
  }

  router.use(function (req, res, next) {
    res.set({ 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
    next();
  });

  router.get('/index.json', async function (req, res, next) {
    try { return res.json(createLibraryIndexResponse(await getWorldLibrary())); }
    catch (error) { return next(error); }
  });

  router.get('/documents/:collectionId/:documentId', async function (req, res, next) {
    try {
      const collections = await getWorldLibrary();
      const collection = collections.find(item => item.id === req.params.collectionId);
      const document = collection && collection.documents.find(item => item.id === req.params.documentId);
      if (!document) return res.sendStatus(404);
      return res.type('text/html; charset=utf-8').send(document.content);
    } catch (error) { return next(error); }
  });

  return router;
}

module.exports = { createWorldLibraryRouter: createWorldLibraryRouter };
