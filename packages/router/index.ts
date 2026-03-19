import { createRouter, createWebHistory } from "vue-router";
import type { RouteRecordRaw } from "vue-router";

// 定义路由数组
const routes: Array<RouteRecordRaw> = [
  {
    path: "/",
    name: "testAll",
    component: () => import("../../example/testAll.vue"),
  },
  {
    path: "/single",
    name: "single",
    children: [
      {
        path: "cesiumMap",
        name: "single-cesiumMap",
        component: () => import("../components/cesiumMap/CesiumMap.vue"),
      },
    ],
  },
];

// 创建路由器实例
const router = createRouter({
  history: createWebHistory(), // 或者使用 createWebHashHistory()
  routes,
});

export default router;
