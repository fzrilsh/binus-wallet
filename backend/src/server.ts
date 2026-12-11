import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./infrastructure/prisma.js";

const server = createApp().listen(env.PORT, () => {
  console.log(`API berjalan di http://localhost:${env.PORT}`);
});

function shutdown(signal: string): void {
  console.log(`${signal} diterima, server dimatikan...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
