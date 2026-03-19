# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

这是一个 Vue 3 组件库模板项目，用于开发和发布可复用的 Vue 组件。项目使用 Vite 构建，支持 TypeScript 和 Less。

## 常用命令

```bash
npm run dev      # 启动开发服务器（默认端口 5173）
npm run build    # 构建组件库（输出到 build/ 目录）
npm run preview  # 预览构建结果
```

## 项目架构

### 目录结构

```
packages/                # 源码包目录
├── components/          # 组件源码
│   ├── index.ts         # 组件库入口文件（导出所有组件）
│   └── button/          # 组件目录示例
│       ├── Button.vue   # 组件 Vue 文件
│       └── index.ts     # 组件导出入口
├── router/              # 路由配置
│   └── index.ts         # 路由定义文件
├── utils/               # 工具函数
│   └── tool.ts          # withInstall 工具函数
├── main.ts              # 应用入口
└── App.vue              # 根组件

example/                 # 示例页面（用于测试组件）
build/                   # 构建输出目录
```

### 组件开发模式

所有组件使用 `withInstall` 工具函数进行包装，使组件支持 Vue 的 `app.use()` 安装方式：

```ts
// packages/utils/tool.ts
export const withInstall = <T extends Component>(comp: T) => {
  (comp as Record<string, unknown>).install = (app: App) => {
    const compName = comp.name;
    if (!compName) return;
    app.component(compName, comp);
  };
  return comp;
};
```

组件必须使用 `defineOptions` 定义组件名称，这是 `withInstall` 正常工作的前提：

```vue
<script setup lang="ts">
defineOptions({
  name: "BqButton",  // 必须定义组件名称
});
</script>
```

### 组件导出模式

每个组件目录包含两个文件：
- `ComponentName.vue` - 组件实现
- `index.ts` - 组件导出，使用 `withInstall` 包装

```ts
// packages/components/button/index.ts
import Button from "./Button.vue";
import { withInstall } from "../../utils/tool";
export const BqButton = withInstall(Button);
export default BqButton;
```

### 构建配置

- **入口文件**: `packages/components/index.ts`
- **输出目录**: `build/`
- **输出格式**: ES 模块 (`bq-design.es.js`) 和 CommonJS (`bq-design.cjs.js`)
- **外部依赖**: vue、vue-router、element-plus（不打包进组件库）
- **路径别名**: `@` 指向 `packages/` 目录

### 路由配置

开发时使用路由预览组件，路由配置在 `packages/router/index.ts` 中。添加新组件时需要在此添加路由。

### 依赖说明

- **Vue 3**: 核心框架
- **Element Plus**: UI 组件库（中文语言包）
- **Vue Router**: 路由管理
- **Less**: CSS 预处理器
- **TypeScript**: 类型支持

### 开发流程

1. 在 `packages/components/` 下创建新组件目录
2. 创建 `ComponentName.vue` 和 `index.ts`
3. 在 `packages/components/index.ts` 中导出新组件
4. 在 `packages/router/index.ts` 中添加路由（用于开发预览）
5. 在 `example/` 下创建示例页面测试组件
6. 运行 `npm run build` 构建
7. 在示例页面中引入构建产物测试

### 发布前检查

- 修改 `package.json` 中的 `name` 和 `version`
- 修改 `vite.config.ts` 中的 `fileName` 输出文件名
- 确保所有组件都正确导出
- 运行 `npm run build` 确保构建成功
