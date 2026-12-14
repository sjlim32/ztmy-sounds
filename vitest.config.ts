import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// 순수 로직(데이터 가공·계산)만 테스트한다 — 화면 컴포넌트 테스트는 두지 않는다.
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // 사전 전체(dictionaries/index.ts)의 서버 전용 표시는 테스트(node)에서는 빈 모듈로
      "server-only": fileURLToPath(
        new URL("./node_modules/server-only/empty.js", import.meta.url),
      ),
    },
  },
  test: {
    include: ["src/**/*.test.ts", "scripts/**/*.test.mjs"],
    environment: "node",
  },
});
