import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import cesium from "vite-plugin-cesium";
import path from "path";

export default defineConfig({
  plugins: [vue(), cesium()],
  server: {
    host: "0.0.0.0",
    cors: true,
    proxy: {
      "/baseApi": {
        target: "http://192.168.1.180:8080",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/baseApi/, ""),
      },
    },
  },
  build: {
    outDir: "build",
    cssCodeSplit: true,
    rollupOptions: {
      external: ["vue", "vue-router", "element-plus", "cesium"],
      output: {
        globals: {
          vue: "Vue",
          "vue-router": "VueRouter",
          "element-plus": "ElementPlus",
          cesium: "Cesium",
        },
      },
    },
    lib: {
      entry: path.resolve(__dirname, "./packages/components/index.ts"),
      name: "index",
      fileName: (format) => `my-cesium-tools.${format}.js`,
      formats: ["es", "cjs"],
    },
  },
  resolve: {
    alias: [
      {
        find: "@",
        replacement: path.resolve(__dirname, "./packages"),
      },
    ],
  },
});
