const express = require('express');
const fs = require('fs');
const path = require('path');

const PUBLIC_FILES_ROOT_DIRECTORY = path.resolve(__dirname, '../public');
const PUBLIC_FILE_NAME_PATTERN = /^[^.\/\\\0][^\/\\\0]*$/;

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