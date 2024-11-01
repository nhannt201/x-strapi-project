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
    case "HIT":
      return `\x1b[32m${status}\x1b[0m`; // Xanh lá
    case "MISS":
      return `\x1b[33m${status}\x1b[0m`; // Vàng
    case "SET":
      return `\x1b[34m${status}\x1b[0m`; // Xanh dương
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

export default () => {
  return async (ctx, next) => {
    const startTime = Date.now();

    // Bỏ qua cache cho /api/users/me
    if (ctx.request.url === "/api/users/me") {
      console.log(
        `[${formatDate()}] ${colorizeCache("cache")}: SKIP ${ctx.request.method} ${ctx.request.url}`
      );
      await next();
      return;
    }

    // Xác định cacheKey cho các yêu cầu GET
    const cacheKey = `cache:${ctx.request.url}`;

    // Kiểm tra cache cho các yêu cầu GET
    if (ctx.request.method === "GET" && ctx.request.url.startsWith("/api")) {
      const cachedResponse = await redis.get(cacheKey);

      if (cachedResponse) {
        const duration = Date.now() - startTime;
        console.log(
          `[${formatDate()}] ${colorizeCache("cache")}: ${colorizeStatus("HIT")} ${ctx.request.method} ${ctx.request.url} (${duration} ms) 200`
        );
        ctx.body = JSON.parse(cachedResponse);
        return;
      }

      console.log(
        `[${formatDate()}] ${colorizeCache("cache")}: ${colorizeStatus("MISS")} ${ctx.request.method} ${ctx.request.url}`
      );
    }

    await next();

    const duration = Date.now() - startTime;

    // Lưu vào cache nếu là yêu cầu GET và trả về thành công
    if (
      ctx.response.status === 200 &&
      ctx.request.method === "GET" &&
      ctx.request.url.startsWith("/api")
    ) {
      await redis.set(cacheKey, JSON.stringify(ctx.body), "EX", 600); // TTL 600 giây
      console.log(
        `[${formatDate()}] ${colorizeCache("cache")}: ${colorizeStatus("SET")} ${ctx.request.method} ${ctx.request.url} (${duration} ms) 200`
      );
    }

    // Xóa cache khi có yêu cầu POST, PUT hoặc DELETE cho các endpoint khác
    if (
      ["POST", "PUT", "DELETE"].includes(ctx.request.method) &&
      ctx.request.url.startsWith("/api")
    ) {
      await redis.del(cacheKey); // Xóa cache cho URL này
      console.log(
        `[${formatDate()}] ${colorizeCache("cache")}: ${colorizeStatus("CLEAR")} ${ctx.request.method} ${ctx.request.url} (${duration} ms) ${ctx.response.status}`
      );
    }
  };
};
