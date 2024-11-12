import Redis from "ioredis";

const redis = new Redis({
  host: process.env.REDIS_HOST || "127.0.0.1",
  port: Number(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
});

// Hàm định dạng ngày giờ theo yêu cầu
function formatDate() {
  return new Date().toISOString().replace("T", " ").replace("Z", "");
}

// Hàm để lấy màu cho trạng thái
function colorizeStatus(status: string) {
  switch (status) {
    case "CLEAR":
      return `\x1b[31m${status}\x1b[0m`; // Đỏ
    default:
      return status;
  }
}

// Hàm thêm màu cho từ "cache"
function colorizeCache(text: string) {
  return `\x1b[35m${text}\x1b[0m`; // Màu tím cho "cache"
}

// Hàm sử dụng SCAN để xóa các khóa theo mẫu
async function deleteKeysByPattern(pattern: string) {
  let cursor: string = "0";
  do {
    const result = await redis.scan(cursor, "MATCH", pattern, "COUNT", 100);
    cursor = result[0];
    const keys = result[1];
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } while (cursor !== "0");
}

export default () => {
  return async (ctx, next) => {
    const startTime = Date.now();

    // Xử lý các phương thức POST, PUT, DELETE trên các endpoint bắt đầu bằng /api/content-manager
    if (
      ["POST", "PUT", "DELETE"].includes(ctx.request.method) &&
      ctx.request.url.startsWith("/content-manager/")
    ) {
      try {
        // Xóa tất cả các khóa bắt đầu bằng "next:"
        await deleteKeysByPattern("next:*");
        const duration = Date.now() - startTime;
        console.log(
          `[${formatDate()}] ${colorizeCache("cache")}: ${colorizeStatus("CLEAR")} Đã xóa tất cả các khóa bắt đầu bằng "next:" (${duration} ms)`
        );
      } catch (error) {
        const duration = Date.now() - startTime;
        console.error(
          `[${formatDate()}] ${colorizeCache("cache")}: Lỗi khi xóa các khóa bắt đầu bằng "next:" - ${error.message} (${duration} ms)`
        );
      }
    }

    await next();
  };
};
