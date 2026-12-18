// 用法：node use-pass-token.mjs <passToken> [小米ID]
// 作用：把浏览器的 passToken 写进 mi-service-lite 的登录态缓存 .mi.json，
//      让 MiGPT 跳过密码登录（避免触发小米异地登录风控）。
import fs from "node:fs";
import crypto from "node:crypto";

const token = (process.argv[2] ?? "").trim();
const userId = (process.argv[3] ?? "64871359").trim();

if (!token || token.includes("你的")) {
  console.error("用法：node use-pass-token.mjs <passToken> [小米ID]");
  console.error("passToken 获取：浏览器登录 account.xiaomi.com → F12 → Application → Cookies → passToken");
  process.exit(1);
}

// mi-service-lite 读取的字段：deviceId / userId / password(可选) / sid / pass.passToken
const account = (sid) => ({
  deviceId: "android_" + crypto.randomUUID(),
  userId,
  sid,
  pass: { passToken: token },
});

const store = { miiot: account("xiaomiio"), mina: account("micoapi") };

fs.writeFileSync(".mi.json", JSON.stringify(store, null, 2) + "\n", "utf8");
console.log("✅ 已写入 .mi.json（小米ID %s，passToken %s…%s）", userId, token.slice(0, 6), token.slice(-4));
console.log("👉 下一步：node app.js（或 npm run dev）启动，观察是否还提示异地登录验证。");
