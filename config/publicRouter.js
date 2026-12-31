const express = require('express');
const fs = require('fs');
const path = require('path');
const { createWorldLibraryRouter } = require('./worldLibraryRouter');
const { WORLD_ASSET_VERSION, sendWorldPage } = require('./worldPage');

const PUBLIC_FILES_ROOT_DIRECTORY = path.resolve(__dirname, '../public');
const PUBLIC_FILE_NAME_PATTERN = /^[^.\/\\\\\0][^\/\\\\\0]*$/;

async function sendPublicFile(req, res) {
  const fileName = req.params.fileName;

  if (!PUBLIC_FILE_NAME_PATTERN.test(fileName)) {
    return res.sendStatus(404);
  }

  try {
    // lstat rejects symlinks, including links to files outside public.
    const fileStats = await fs.promises.lstat(path.join(PUBLIC_FILES_ROOT_DIRECTORY, fileName));
    if (!fileStats.isFile()) {
      return res.sendStatus(404);
    }

    return res.sendFile(
      fileName,
      {
        root: PUBLIC_FILES_ROOT_DIRECTORY,
        dotfiles: 'deny',
        headers: { 'X-Content-Type-Options': 'nosniff' },
      },
      function (error) {
        if (error) {
          if (res.headersSent) {
            return res.destroy();
          }
          return res.sendStatus(404);
        }
      },
    );
  } catch (error) {
    return res.sendStatus(404);
  }
}

function createPublicRouter() {
  const router = express.Router();

  // An open page or a rolling deploy can still ask for another version; answer it, but never let that answer be cached.
  router.use('/world/:assetVersion(v-[0-9a-f]{12})', function (req, res, next) {
    const isCurrentVersion = req.params.assetVersion === WORLD_ASSET_VERSION;
    return express.static(path.join(PUBLIC_FILES_ROOT_DIRECTORY, 'world'), {
      dotfiles: 'deny',
      index: false,
      fallthrough: false,
      cacheControl: false,
      setHeaders: function (response) {
        response.setHeader('X-Content-Type-Options', 'nosniff');
        response.setHeader('Cache-Control', isCurrentVersion ? 'public, max-age=31536000, immutable' : 'no-store');
      },
    })(req, res, next);
  });

  // World assets are served from a dedicated, confined directory. express.static
  // handles URL decoding and traversal protection; no public root is exposed.
  router.use('/world', express.static(path.join(PUBLIC_FILES_ROOT_DIRECTORY, 'world'), {
    dotfiles: 'deny',
    index: false,
    fallthrough: false,
    setHeaders: function (res) {
      res.setHeader('X-Content-Type-Options', 'nosniff');
    },
  }));

  router.use('/library', createWorldLibraryRouter());

  router.get('/thenovariace.html', sendWorldPage);
  router.get('/:fileName', sendPublicFile);
  router.use(function (req, res) {
    return res.sendStatus(404);
  });
  router.use(function (error, req, res, next) {
    if (res.headersSent) {
      return res.destroy();
    }
    return res.sendStatus(404);
  });

  return router;
}

module.exports = {
  createPublicRouter,
};
