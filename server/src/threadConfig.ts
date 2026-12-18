// Apply thread-pool ceilings early before libuv, V8, or sharp/libvips initialize.
if (!process.env.UV_THREADPOOL_SIZE) {
  process.env.UV_THREADPOOL_SIZE = "2";
}
if (!process.env.VIPS_CONCURRENCY) {
  process.env.VIPS_CONCURRENCY = "1";
}
if (!process.env.SHARP_CONCURRENCY) {
  process.env.SHARP_CONCURRENCY = "1";
}

try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const sharp = require("sharp") as {
    concurrency?: (limit?: number) => number;
  };
  if (typeof sharp?.concurrency === "function") {
    sharp.concurrency(1);
  }
} catch {
  // Sharp may be internal to Next.js or absent during CLI-only tasks; VIPS_CONCURRENCY handles it.
}
