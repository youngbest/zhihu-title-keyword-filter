# 知乎首页推荐流按标题中关键词屏蔽的油猴脚本

> **中文**：屏蔽知乎首页推荐流中标题包含指定关键词的文章卡片，提供顶栏开关。
>
> **English**: Hide article cards in Zhihu's home feed whose titles contain specified keywords, with a header switch.

## 简介 / Introduction

**中文**

这是一个用于知乎首页推荐流的油猴（Tampermonkey）脚本。它会扫描页面中的文章卡片标题，凡是标题包含预设关键词（默认：`如何评价`）的卡片，都会被自动隐藏。脚本在知乎顶栏左侧提供一个「屏蔽：开 / 关」开关，支持手动开关，状态会被本地记忆，刷新页面后保持设置。

**English**

A Tampermonkey userscript for Zhihu's home feed. It scans the titles of article cards on the page and automatically hides any card whose title contains a preset keyword (default: `如何评价`). A "屏蔽：开 / 关" toggle is placed at the left side of the Zhihu header, letting you switch filtering on or off manually; the state is persisted locally and remains after a page refresh.

## 功能特性 / Features

- 仅作用于知乎首页推荐流，不影响其它页面。
- 标题包含关键词即隐藏整张卡片，干净无残留。
- 顶栏左侧提供开关，点击实时切换，无需刷新。
- 默认开启，开关状态通过 `localStorage` 持久化。
- 自动监听首页动态加载，无限滚动刷出的新卡片也会被处理。

## 安装 / Installation

1. 在浏览器安装 [Tampermonkey](https://www.tampermonkey.net/)（油猴）扩展。
2. 打开 Tampermonkey 管理面板，点击「新建脚本」。
3. 将 [`zhihu-block-keyword-title.user.js`](./zhihu-block-keyword-title.user.js) 的内容完整粘贴进去，保存。
4. 也可以直接把该 `.user.js` 文件拖入浏览器，由 Tampermonkey 自动安装。

## 使用 / Usage

1. 打开知乎首页（`https://www.zhihu.com/`）。
2. 顶栏最左侧会出现「屏蔽：开」按钮，标题包含关键词的推荐卡片会被隐藏。
3. 点击按钮切换为「屏蔽：关」即可查看完整页面；再次点击可重新开启。
4. 刷新页面后，开关状态会保持你上次的选择。

## 配置关键词 / Configuration

在脚本的「配置区」修改关键词列表，即可增删屏蔽规则：

```js
const DEFAULT_KEYWORDS = ['如何评价'];
// 例如：
// const DEFAULT_KEYWORDS = ['如何评价', '广告', '推广'];
```

修改后刷新页面即可生效。匹配规则为「标题包含关键词」，不区分大小写，不做全词匹配。

## 常见问题 / FAQ

**为什么有些标题没有被屏蔽？**

知乎页面结构会不定期改版，标题节点的 class 可能变化。可先用开关关闭，在浏览器开发者工具中检查标题元素的实际 class，再更新脚本中的 `TITLE_SELECTORS`。

**开关找不到了？**

脚本已监听顶栏重渲染并自动重建开关；若长时间未出现，可刷新页面重试。

## 许可证 / License

MIT
