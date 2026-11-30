const express = require('express');
const fs = require('fs');
const path = require('path');

const WORLD_SEO_PUBLIC_DIRECTORY = path.resolve(__dirname, '../public');
const WORLD_SEO_LANDING_PATH = '/public/index.html';
const WORLD_SEO_SPLASH_PATH = '/public/LoadingSplash.png';
const WORLD_SEO_XML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };

function getWorldPublicOrigin(req) {
  // Configure PUBLIC_SITE_URL with the public HTTPS origin when running behind a reverse proxy.
  const origin = new URL(process.env.PUBLIC_SITE_URL || `${req.protocol}://${req.get('host')}`);
  if (!['http:', 'https:'].includes(origin.protocol)) {
    throw new Error('Invalid PUBLIC_SITE_URL');
  }
  return origin.origin;
}

function escapeWorldSeoValue(value) {
  return value.replace(/[&<>"']/g, character => WORLD_SEO_XML_ESCAPES[character]);
}

async function sendWorldSeoPage(req, res, absolutePath) {
  const origin = getWorldPublicOrigin(req);
  const canonical = escapeWorldSeoValue(`${origin}${WORLD_SEO_LANDING_PATH}`);
  const image = escapeWorldSeoValue(`${origin}${WORLD_SEO_SPLASH_PATH}`);
  let html = await fs.promises.readFile(absolutePath, 'utf8');
  html = html.replace('href="/public/index.html"', `href="${canonical}"`);
  html = html.replaceAll('content="/public/LoadingSplash.png"', `content="${image}"`);
  html = html.replace('</head>', `    <meta property="og:url" content="${canonical}">\n  </head>`);
  res.set({ 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
  return res.type('html').send(html);
}

function createPublicDiscoveryRouter() {
  const router = express.Router();
  router.get('/llms.txt', function (req, res) {
    return res.sendFile(path.join(WORLD_SEO_PUBLIC_DIRECTORY, 'llms.txt'));
  });
  router.get('/robots.txt', function (req, res, next) {
    try {
      const origin = getWorldPublicOrigin(req);
      return res.type('text/plain').send(`User-agent: *\nAllow: /public/\nAllow: /llms.txt\nAllow: /mcp\nDisallow: /public/asset-manifest.json\nDisallow: /public/loading-worker.js\nSitemap: ${origin}/sitemap.xml\n`);
    } catch (error) {
      return next(error);
    }
  });
  router.get('/sitemap.xml', function (req, res, next) {
    try {
      const url = escapeWorldSeoValue(`${getWorldPublicOrigin(req)}${WORLD_SEO_LANDING_PATH}`);
      return res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url}</loc></url></urlset>`);
    } catch (error) {
      return next(error);
    }
  });
  return router;
}

module.exports = {
  createPublicDiscoveryRouter: createPublicDiscoveryRouter,
  sendWorldSeoPage: sendWorldSeoPage,
};