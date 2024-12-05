export default [
  "strapi::logger",
  "strapi::errors",
  {
    name: "strapi::security",
    config: {
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          "connect-src": ["'self'", "https:"],
          "img-src": [
            "'self'",
            "data:",
            "blob:",
            "cdn.uyu.vn",
            "open.s3-hcm5-r1.longvan.net",
            "local-media.s3-hcm5-r1.longvan.net",
          ],
          "media-src": [
            "'self'",
            "data:",
            "blob:",
            "open.s3-hcm5-r1.longvan.net",
            "local-media.s3-hcm5-r1.longvan.net",
            "cdn.uyu.vn",
          ],
          upgradeInsecureRequests: null,
        },
      },
    },
  },
  "strapi::cors",
  "strapi::poweredBy",
  "strapi::query",
  {
    name: "strapi::body",
    config: {
      formLimit: "256mb", // modify form body
      jsonLimit: "256mb", // modify JSON body
      textLimit: "256mb", // modify text body
      formidable: {
        maxFileSize: 250 * 1024 * 1024, // multipart data, modify here limit of uploaded file size
      },
    },
  },
  "strapi::session",
  "strapi::favicon",
  "strapi::public",
  { name: "global::cache", resolve: "../src/middlewares/cache", config: {} },
];
