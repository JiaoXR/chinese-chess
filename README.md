# 中国象棋（人机对战版）

轻量级、纯前端的人机对战中国象棋小游戏，基于 React + TypeScript + Vite 实现，内置 Minimax + Alpha-Beta 剪枝 AI，支持步时与总时计时。

## 启动方式（无后端、可离线、无需服务）

- 方式A（开箱即用，纯静态）：
  1) 安装依赖并打包：`npm install && npm run build`
  2) 直接双击打开 `dist/index.html` 即可游玩（无需启动任何服务）
  - 说明：已设置相对路径 `base: './'`，在 file:// 协议下也可运行；AI Worker 在 file 环境下自动降级为同线程计算，保证完全离线可用。

- 方式B（开发模式）：
  1) `npm install`
  2) `npm run dev` 后浏览器访问 `http://localhost:5173`

1. 安装依赖

   npm install

2. 本地运行

   npm run dev

3. 构建与预览（可选）

   npm run build
   npm run preview

## 功能

- 人机对战（玩家红方 vs AI 黑方）
- 难度设置：简单/普通/困难（搜索深度 2/3~4/5~6）
- 步时与总时计时、超时判负
- SVG 棋盘与棋子渲染，点击走子、落点高亮
- 将军/被将提示、悔棋、重开、设置面板

## 目录

参考 `中国象棋（人机对战版）需求文档.md` 中的建议结构：

- `src/components/` 棋盘、棋子、计时、控制与设置组件
- `src/logic/` 规则、AI、对局逻辑
- `src/store/` 游戏全局状态（Zustand）
- `src/styles/` 样式

## 备注

- 当前 AI 评估函数为简化版本，后续可加入更精细的位置分表与特征评估。
- PWA、音效与更多主题可按需扩展。
