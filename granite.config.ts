import { defineConfig } from "@apps-in-toss/web-framework/config";

export default defineConfig({
  appName: "ringing-diary",
  brand: {
    displayName: "숲속 친구들",
    primaryColor: "#4DB6AC", // 화면에 노출될 앱의 기본 색상으로 바꿔주세요.
    icon: "https://static.toss.im/appsintoss/43565/9c95c72e-c31c-4a5e-8d7f-b27e9364bc0c.png",
  },
  navigationBar: {
    withBackButton: true,
    withHomeButton: true,
  },
  web: {
    host: "172.30.1.72",
    port: 5173,
    commands: {
      dev: "vite dev --host 0.0.0.0",
      build: "vite build",
    },
  },
  permissions: [],
  outdir: "dist",
  webViewProps: {
    type: "partner",
  },
});
