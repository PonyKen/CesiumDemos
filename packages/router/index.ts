import { createRouter, createWebHistory } from "vue-router";
import type { RouteRecordRaw } from "vue-router";

// 定义路由数组
const routes: Array<RouteRecordRaw> = [
  {
    path: "/",
    name: "button",
    component: () => import("../components/button/Button.vue"),
  },
  {
    path: "/example",
    name: "example",
    children: [
      {
        path: "button",
        name: "example-button",
        component: () => import("../../example/button.vue"),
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
