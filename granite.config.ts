import { defineConfig } from "@apps-in-toss/web-framework/config";

export default defineConfig({
  appName: "ringing-diary",
  brand: {
    displayName: "링잉",
    primaryColor: "#4DB6AC", // 화면에 노출될 앱의 기본 색상으로 바꿔주세요.
    icon: "", // 화면에 노출될 앱의 아이콘 이미지 주소로 바꿔주세요.
  },
  navigationBar: {
    withBackButton: true,
    withHomeButton: true,
  },
  web: {
    host: "localhost",
    port: 5173,
    commands: {
      dev: "vite dev",
      build: "vite build",
    },
  },
  permissions: [],
  outdir: "dist",
});
