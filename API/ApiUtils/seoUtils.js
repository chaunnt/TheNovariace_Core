/* Copyright (c) 2022-2023 TORITECH LIMITED 2022 */

/**
 * Created by A on 7/18/17.
 */
'use strict';
require('dotenv').config();

const SEO_SHORT_DESC_LENGTH = 170;
const SEO_TITLE_LENGTH = 65;
const SITE_NAME = `https://${process.env.PROJECT_NAME}`;
const SITE_KEYWORD = [
  'Action',
  'Drama',
  'Fantasy',
  'Manhua',
  'Truyện Màu',
  'Comedy',
  'Manhwa',
  'Adventure',
  'Supernatural',
  'Mystery',
  'Xuyên Không',
  'Historical',
  'Romance',
  'Shoujo',
  'Đam Mỹ',
  'Manga',
  'School Life',
  'Seinen',
  'Slice Of Life',
  'Chuyển Sinh',
  'Shounen',
  'Gender Bender',
  'Cổ Đại',
  'Martial Arts',
  'Harem',
  'Horror',
  'Comic',
  'Soft Yaoi',
  'Yaoi',
  'Sci-Fi',
  'Webtoon',
  'Mature',
  'Josei',
  'Psychological',
  'Tragedy',
  'Sports',
  'Shoujo Ai',
  'Trinh Thám',
  'Soft Yuri',
  'Yuri',
  'Doujinshi',
  'Mecha',
  'Anime',
  'Tạp Chí Truyện Tranh',
  'One Shot',
  'Thiếu Nhi',
  'Cooking',
  'Live Action',
  'Việt Nam',
  'Shounen Ai',
  'Truyện Scan',
];
const SITE_TITLE = 'Trang web đọc truyện miễn phí, cập nhật nhanh nhất';
const SITE_DESCRIPTION = `❶❤️ Bất cứ truyện bạn thích đều có và miễn phí tại ${SITE_NAME}, ❤️ Web đọc truyện tranh online, không quảng cáo và cập nhật nhanh nhất Việt Nam`;
const SITE_IMAGE_URL = `${SITE_NAME}/media/images/Logo.jpg`;

function _getStaticMetatags() {
  let metatags = [];
  metatags.push({
    type: 'meta',
    'http-equiv': 'Content-Type',
    content: 'text/html; charset=utf-8',
  });
  metatags.push({ type: 'meta', 'http-equiv': 'REFRESH', content: '14400' });
  metatags.push({ type: 'meta', name: 'googlebot', content: 'noarchive' });
  metatags.push({ type: 'meta', name: 'robots', content: 'noarchive' });

  //link to Google Webmaster tool

  // metatags.push({
  //   type: "meta",
  //   name: "google-site-verification",
  //   content: "dOtfBRGThzUG9sgr1NI3UNsPQ2FKwL7oaODR9o6lCeI"
  // });

  // FACEBOOK OPEN GRAPH
  // metatags.push({ type:"meta",property:"fb:app_id" ,content:"2034212100232051"});
  metatags.push({
    type: 'meta',
    property: 'og:site_name',
    content: SITE_NAME,
  });
  metatags.push({
    type: 'meta',
    property: 'og:rich_attachment',
    content: 'true',
  });

  // iOS Web App Tags
  metatags.push({
    type: 'meta',
    name: 'viewport',
    content: 'width=device-width,initial-scale=1.0, maximum-scale=1.0, user-scalable=no',
  });

  metatags.push({
    type: 'meta',
    name: 'apple-mobile-web-app-capable',
    content: 'yes',
  });
  metatags.push({
    type: 'meta',
    name: 'apple-mobile-web-app-status-bar-style',
    content: 'black',
  });
  return metatags;
}

function _getFacebookMetadata(title, description, url, imageUrl, keywords, createdAt, updatedAt) {
  let metatags = [];
  /* Optimize for Facebook */
  metatags.push({
    type: 'meta',
    property: 'article:publisher',
    content: SITE_NAME,
  });
  metatags.push({ type: 'meta', property: 'og:type', content: 'article' });
  metatags.push({
    type: 'meta',
    property: 'og:image',
    content: imageUrl,
  });
  // metatags.push({ type: "meta", property: "og:image:width", content: "720" });
  // metatags.push({ type: "meta", property: "og:image:height", content: "330" });

  // FACEBOOK OPEN GRAPH
  metatags.push({
    type: 'meta',
    property: 'article:published_time',
    content: createdAt ? createdAt : new Date().toISOString(),
  });

  metatags.push({
    type: 'meta',
    property: 'article:modified_time',
    content: updatedAt ? updatedAt : new Date().toISOString(),
  });

  metatags.push({
    type: 'meta',
    property: 'og:url',
    content: url,
  });
  metatags.push({
    type: 'meta',
    property: 'og:title',
    content: title,
  });
  metatags.push({
    type: 'meta',
    property: 'og:type',
    content: 'artical',
  });
  metatags.push({
    type: 'meta',
    property: 'og:description',
    content: description.substring(0, SEO_SHORT_DESC_LENGTH),
  });

  metatags.push({ property: 'article:tag', content: 'Website đọc truyện tranh' });
  metatags.push({ property: 'article:tag', content: SITE_NAME });

  for (let i = 0; i < keywords.length; i++) {
    const tag = keywords[i];
    metatags.push({ property: 'article:tag', content: tag });
  }

  return metatags;
}

function _getGoogleSEOMetadata(title, description, keywords, url) {
  let metatags = [];
  metatags.push({
    type: 'title',
    content: title.substring(0, SEO_TITLE_LENGTH),
  });

  metatags.push({
    type: 'meta',
    name: 'description',
    content: description.substring(0, SEO_SHORT_DESC_LENGTH),
  });

  metatags.push({
    type: 'meta',
    name: 'keywords',
    content: keywords.join(','),
  });

  //this must be unique
  metatags.push({
    type: 'link',
    rel: 'canonical',
    href: url,
  });
  return metatags;
}

function getMetatagsForBooks(booksData) {
  let metatags = [];
  let keywords = [];
  if (booksData.booksTagCloud !== null && booksData.booksTagCloud.length > 0) {
    keywords = booksData.booksTagCloud.split(';');
  }
  /* Optimize for Facebook */
  let facebookMetadata = _getFacebookMetadata(
    booksData.booksName,
    booksData.booksName,
    SITE_NAME + booksData.booksUrl,
    booksData.booksAvatar,
    keywords,
    booksData.createdAt,
    booksData.updatedAt,
  );
  metatags = metatags.concat(facebookMetadata);

  /* Optimize for Google Search */
  let googleMetadata = _getGoogleSEOMetadata(booksData.booksName, booksData.booksName, keywords, SITE_NAME + booksData.booksUrl);
  metatags = metatags.concat(googleMetadata);

  let staticMetadata = _getStaticMetatags();
  metatags = metatags.concat(staticMetadata);

  return metatags;
}

function getMetatagsForPages() {
  let metatags = [];

  // /* Optimize for Facebook */
  let facebookMetadata = _getFacebookMetadata(SITE_TITLE, SITE_DESCRIPTION, SITE_NAME, SITE_IMAGE_URL, SITE_KEYWORD);
  metatags = metatags.concat(facebookMetadata);

  /* Optimize for Google Search */
  let googleMetadata = _getGoogleSEOMetadata(SITE_TITLE, SITE_DESCRIPTION, SITE_KEYWORD, SITE_NAME);
  metatags = metatags.concat(googleMetadata);

  let staticMetadata = _getStaticMetatags();
  metatags = metatags.concat(staticMetadata);

  return metatags;
}

function getAnalyticMetatags(title, shortDescription, pageUrl, imageUrl, siteName) {
  const _siteName = siteName || title;
  const PAGE_URL = pageUrl || process.env.WEB_HOST_NAME || 'https://ttdk.com.vn/';
  const IMAGE_URL = imageUrl || `${process.env.WEB_HOST_NAME}/logo.png` || 'https://ttdk.com.vn/logo.png';

  const META_TAGS = `
  <meta name="google-site-verification" content="-dhsoFQadgDKJR7BsB6bc1j5yfqjUpg_b-1pFjr7o3x" />
  <meta name="zalo-platform-site-verification" content="GkRb5eFIKGu5n8DNtBGJRrcWgJErtdfiC3S" />
  <meta http-equiv='expires' content='0'>
  <meta http-equiv='pragma' content='no-cache'>
  <meta http-equiv="Content-Security-Policy"
    content="default-src * gap: data: blob: 'unsafe-inline' 'unsafe-eval' ws: wss:;">
  <title>${title}</title>
  <link rel="canonical" href="${PAGE_URL}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${title}">
  <meta property="og:description"
    content="${shortDescription}">
  <meta property="og:url" content="${PAGE_URL}">
  <meta property="og:site_name" content="${_siteName}">
  <meta property="og:image" content="${IMAGE_URL}">
  <meta property="og:image:width" content="375">
  <meta property="og:image:height" content="375">
  <meta name="_token" content="nYln0E2O4CcSbUnVd2gwDYSkVnCDnuOvJHpYJNl5">
  <link href="./favicon.ico" rel="icon" type="image/x-icon" sizes="64x64">
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-M5N4KH35TB"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag() { dataLayer.push(arguments); }
    gtag('js', new Date());
    gtag('config', 'G-M5N4KH35TB');
  </script>
  <!-- Meta Pixel Code -->
  <script>
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () {
        n.callMethod ?
          n.callMethod.apply(n, arguments) : n.queue.push(arguments)
      };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0';
      n.queue = []; t = b.createElement(e); t.async = !0;
      t.src = v; s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s)
    }(window, document, 'script',
      'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', '989024013240343');
    fbq('track', 'PageView');
  </script>
  <!-- Google Tag Manager -->
  <script>(function (w, d, s, l, i) {
      w[l] = w[l] || []; w[l].push({
        'gtm.start':
          new Date().getTime(), event: 'gtm.js'
      }); var f = d.getElementsByTagName(s)[0],
        j = d.createElement(s), dl = l != 'dataLayer' ? '&l=' + l : ''; j.async = true; j.src =
          'https://www.googletagmanager.com/gtm.js?id=' + i + dl; f.parentNode.insertBefore(j, f);
    })(window, document, 'script', 'dataLayer', 'GTM-P9F4XZQH');</script>
  <!-- Google Tag Manager (noscript) -->
  <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-P9F4XZQH" height="0" width="0"
      style="display:none;visibility:hidden"></iframe></noscript>

  <noscript><img height="1" width="1" style="display:none"
      src="https://www.facebook.com/tr?id=989024013240343&ev=PageView&noscript=1" /></noscript>
  <!-- End Meta Pixel Code -->`;
  return META_TAGS;
}
module.exports = {
  getAnalyticMetatags,
  getMetatagsForBooks,
  getMetatagsForPages,
};
