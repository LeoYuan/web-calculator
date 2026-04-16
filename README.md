# Web Calculator

一个基于 React + TypeScript + Vite 的网页计算器，支持基础四则运算、历史记录、主题切换，并通过 Tauri 打包为桌面应用。

## 功能

- 基础四则运算（加、减、乘、除）
- 连续计算支持
- 键盘输入（支持数字、运算符、Enter、Escape、Backspace）
- 历史记录（本地持久化，可点击复用结果）
- 深色 / 浅色主题切换
- 桌面端应用（Tauri）

## 技术栈

- **前端**：React 19 + TypeScript + Vite
- **测试**：Vitest（单元测试）+ Playwright（e2e 测试）
- **桌面**：Tauri v2

## 开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 运行单元测试
npm run test

# 运行 e2e 测试
npm run e2e

# 启动桌面应用（开发模式）
npm run tauri-dev

# 构建桌面应用
npm run tauri-build
```
