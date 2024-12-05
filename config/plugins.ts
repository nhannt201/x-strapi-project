export default ({ env }) => ({
  email: {
    config: {
      provider: "nodemailer",
      providerOptions: {
        host: env("SMTP_HOST"),
        port: env("SMTP_PORT"),
        auth: {
          user: env("SMTP_USERNAME"),
          pass: env("SMTP_PASSWORD"),
        },
        pool: true,
        logger: true,
        debug: true,
        maxConnections: 10000,
        tls: {
          rejectUnauthorized: false, // Bỏ qua xác thực chứng chỉ
        },
      },

      settings: {
        defaultFrom: env("DEFAULT_EMAIL"),
        defaultReplyTo: env("DEFAULT_EMAIL"),
      },
    },
  },
  "users-permissions": {
    config: {
      jwt: {
        expiresIn: "7d",
      },
    },
  },
  redis: {
    config: {
      settings: {
        debug: false,
        enableRedlock: true,
      },
      connections: {
        default: {
          connection: {
            host: env("REDIS_HOST", "127.0.0.1"),
            port: env.int("REDIS_PORT", 6379),
            db: env.int("REDIS_DB", 0),
          },
          settings: {
            debug: false,
          },
        },
      },
    },
  },
  upload: {
    config: {
      sizeLimit: 250 * 1024 * 1024, // 256mb in bytes
      provider: "aws-s3",
      providerOptions: {
        // baseUrl: env("CDN_URL"),
        // rootPath: env("CDN_ROOT_PATH"),
        s3Options: {
          credentials: {
            accessKeyId: env("S3_ACCESS_KEY"),
            secretAccessKey: env("S3_SECRET_KEY"),
          },
          endpoint: env("S3_ENDPOINT"), // Ví dụ: 'https://s3.longvan.net'
          region: env("S3_REGION"), // Ví dụ: 'ap-southeast-1'
          s3ForcePathStyle: true, // Bắt buộc cho dịch vụ tương thích S3
        },
        params: {
          Bucket: env("S3_BUCKET"),
          ACL: "private", // <== set ACL to private
          signedUrlExpires: env("AWS_SIGNED_URL_EXPIRES", 15 * 60),
        },
      },
      actionOptions: {
        upload: {},
        uploadStream: {},
        delete: {},
      },
    },
  },
});
