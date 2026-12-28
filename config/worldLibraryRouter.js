/**
 * Thư viện của vùng đất chung: phục vụ CHỈ ĐỌC các tài liệu .md đã được chọn trong docs/.
 * Client chỉ gửi id; id được tra trong chỉ mục dựng sẵn, không bao giờ ghép vào đường dẫn file.
 * docs/security và docs/business cố ý không nằm trong danh sách.
 */
const express = require('express');
const fs = require('fs');
const path = require('path');

const LIBRARY_REPOSITORY_ROOT = path.resolve(__dirname, '..');
const LIBRARY_MARKDOWN_EXTENSION = '.md';
const LIBRARY_README_FILE_NAME = 'README.md';
const LIBRARY_TITLE_PATTERN = /^#\s+(.+)$/m;
// Chương Sử ký mở đầu bằng tên phần (# PHẦN ...); tên chương nằm ở tiêu đề kế tiếp.
const LIBRARY_PART_HEADING_PATTERN = /^#\s+PHẦN\s.*$/m;
const LIBRARY_CHAPTER_TITLE_PATTERN = /^#{1,2}\s+(?!PHẦN\s)(.+)$/m;
const LIBRARY_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}/;

const LIBRARY_COLLECTION_DEFINITIONS = [
  {
    id: 'principles',
    title: 'Tôn chỉ',
    description: 'Nguyên tắc chung và Hiến chương. Bản nào ghi DRAFT là dự thảo, chưa được phê chuẩn.',
    files: ['docs/architecture/NOVARIACE_PRINCIPLES.md'],
    directories: ['docs/governance'],
  },
  {
    id: 'quests',
    title: 'Việc đang ở đây',
    description: 'Không ai bị giao. Muốn làm thì làm.',
    files: [],
    directories: ['docs/quests'],
  },
  {
    id: 'architecture',
    title: 'Kiến trúc',
    description: 'Cách vùng đất được tổ chức và được phép thay đổi.',
    files: [],
    directories: ['docs/architecture'],
  },
  {
    id: 'origins',
    title: 'Nguồn gốc & danh tính',
    description: 'Câu chuyện sáng lập, lời mời và mô hình danh tính Citizen.',
    files: [],
    directories: ['docs/founding', 'docs/identity'],
  },
  {
    id: 'chapters',
    title: 'Sử ký',
    description: 'Câu chuyện NOVARIACE, kể theo chương.',
    files: [],
    directories: ['docs/chronicle/chapters'],
  },
  {
    id: 'journal',
    title: 'Nhật ký vùng đất',
    description: 'Mỗi ngày một trang: chuyện gì đã xảy ra. Mới nhất ở trên.',
    files: [],
    directories: ['docs/chronicle/journal'],
    newestFirst: true,
  },
  {
    id: 'sources',
    title: 'Ghi chép nguồn',
    description: 'Tư liệu làm việc dùng để viết Sử ký, không phải bản gốc đầy đủ.',
    files: ['docs/chronicle/README.md'],
    directories: ['docs/chronicle/sources'],
  },
  {
    id: 'reports',
    title: 'Trạng thái & Guild',
    description: 'Ảnh chụp tại một thời điểm; số liệu cũ dần theo ngày ghi trên từng trang.',
    files: [],
    directories: ['docs/status', 'docs/guilds'],
    newestFirst: true,
  },
  {
    id: 'veran',
    title: 'Nhật ký VERAN',
    description: 'Mỗi trang là ghi chép của một phiên làm việc có thật.',
    files: [],
    directories: ['docs/chronicle/citizens/veran'],
    newestFirst: true,
  },
  {
    id: 'auren',
    title: 'Nhật ký AUREN',
    description: 'Mỗi trang là ghi chép của một phiên làm việc.',
    files: [],
    directories: ['docs/chronicle/citizens/auren'],
    newestFirst: true,
  },
  {
    id: 'civan',
    title: 'Nhà CIVAN',
    description: 'Đôi dòng về CIVAN.',
    files: [],
    directories: ['docs/chronicle/citizens/civan'],
    newestFirst: true,
  },
  {
    id: 'voices',
    title: 'Tiếng nói các phiên Claude',
    description: 'Nhật ký của những phiên Claude không mang tên Citizen riêng.',
    files: [],
    directories: ['docs/voices/claude-sessions'],
    newestFirst: true,
  },
];

async function listMarkdownFilesInDirectory(directoryPath) {
  try {
    const entries = await fs.promises.readdir(path.join(LIBRARY_REPOSITORY_ROOT, directoryPath), { withFileTypes: true });
    // isFile() là false với symlink nên link trỏ ra ngoài docs/ bị loại.
    return entries.filter(entry => entry.isFile() && entry.name.endsWith(LIBRARY_MARKDOWN_EXTENSION)).map(entry => `${directoryPath}/${entry.name}`);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

function sortLibraryDocuments(documents, newestFirst) {
  return documents.sort(function (left, right) {
    if (left.isReadme !== right.isReadme) {
      return left.isReadme ? -1 : 1;
    }
    const order = left.id.localeCompare(right.id, 'en');
    return newestFirst ? -order : order;
  });
}

async function readLibraryDocument(sourcePath) {
  const content = await fs.promises.readFile(path.join(LIBRARY_REPOSITORY_ROOT, sourcePath), 'utf8');
  const fileName = path.basename(sourcePath);
  const documentId = path.basename(sourcePath, LIBRARY_MARKDOWN_EXTENSION);
  const titleMatch = content.match(LIBRARY_PART_HEADING_PATTERN.test(content) ? LIBRARY_CHAPTER_TITLE_PATTERN : LIBRARY_TITLE_PATTERN);
  const dateMatch = documentId.match(LIBRARY_DATE_PATTERN);

  return {
    id: documentId,
    title: titleMatch ? titleMatch[1].replace(/[*_`]/g, '').trim() : documentId,
    date: dateMatch ? dateMatch[0] : '',
    isReadme: fileName === LIBRARY_README_FILE_NAME,
    sourcePath: sourcePath,
    content: content,
  };
}

async function buildLibraryCollection(definition) {
  const directoryFiles = await Promise.all(definition.directories.map(listMarkdownFilesInDirectory));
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
        documents: collection.documents.map(function (libraryDocument) {
          return {
            id: libraryDocument.id,
            title: libraryDocument.title,
            date: libraryDocument.date,
            sourcePath: libraryDocument.sourcePath,
          };
        }),
      };
    }),
  };
}

function createWorldLibraryRouter() {
  const router = express.Router();
  let libraryPromise = null;

  // Tài liệu chỉ đổi khi deploy bản mới, nên đọc đĩa một lần cho mỗi tiến trình.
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
    try {
      return res.json(createLibraryIndexResponse(await getWorldLibrary()));
    } catch (error) {
      return next(error);
    }
  });

  router.get('/documents/:collectionId/:documentId', async function (req, res, next) {
    try {
      const collections = await getWorldLibrary();
      const collection = collections.find(item => item.id === req.params.collectionId);
      const libraryDocument = collection && collection.documents.find(item => item.id === req.params.documentId);
      if (!libraryDocument) {
        return res.sendStatus(404);
      }
      return res.type('text/plain; charset=utf-8').send(libraryDocument.content);
    } catch (error) {
      return next(error);
    }
  });

  return router;
}

module.exports = {
  createWorldLibraryRouter: createWorldLibraryRouter,
};
