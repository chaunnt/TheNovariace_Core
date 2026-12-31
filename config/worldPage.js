const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const WORLD_FILES_ROOT_DIRECTORY = path.resolve(__dirname, '../public/world');
const WORLD_PAGE_FILE_PATH = path.resolve(__dirname, '../public/thenovariace.html');
const WORLD_CODE_FILE_PATTERN = /\.(js|css)$/;
const WORLD_ASSET_URL_PREFIX = '/public/world/';

function listWorldCodeFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(function (entry) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return listWorldCodeFiles(entryPath);
    return entry.isFile() && WORLD_CODE_FILE_PATTERN.test(entry.name) ? [entryPath] : [];
  });
}

function calculateWorldAssetVersion() {
  const hash = crypto.createHash('sha256');
  for (const filePath of listWorldCodeFiles(WORLD_FILES_ROOT_DIRECTORY).sort()) {
    hash.update(path.relative(WORLD_FILES_ROOT_DIRECTORY, filePath)).update('\0').update(fs.readFileSync(filePath)).update('\0');
  }
  return 'v-' + hash.digest('hex').slice(0, 12);
}

// The CDN keeps CSS and JS in browsers for hours whatever this server says, so the village
// code lives under a URL that changes with its content. Relative imports follow along.
const WORLD_ASSET_VERSION = calculateWorldAssetVersion();
const WORLD_PAGE_HTML = fs
  .readFileSync(WORLD_PAGE_FILE_PATH, 'utf8')
  .replaceAll(WORLD_ASSET_URL_PREFIX, WORLD_ASSET_URL_PREFIX + WORLD_ASSET_VERSION + '/');

function sendWorldPage(req, res) {
  res.set({ 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
  return res.type('html').send(WORLD_PAGE_HTML);
}

module.exports = {
  WORLD_ASSET_VERSION,
  sendWorldPage,
};
