// ==UserScript==
// @name         知乎标题关键词屏蔽
// @namespace    http://tampermonkey.net/
// @version      0.1.0
// @description  屏蔽知乎首页推荐流中标题包含指定关键词的卡片，并提供顶栏开关
// @author       youngbest
// @match        https://www.zhihu.com/
// @downloadURL  https://raw.githubusercontent.com/youngbest/zhihu-title-keyword-filter/main/zhihu-title-keyword-filter.user.js
// @updateURL    https://raw.githubusercontent.com/youngbest/zhihu-title-keyword-filter/main/zhihu-title-keyword-filter.user.js
// @grant        none
// @run-at       document-idle
// @license      MIT
// ==/UserScript==

(function () {
  'use strict';

  /* ===================== 配置区 ===================== */
  // 开关状态在 localStorage 中的键名
  const STORAGE_KEY = 'zhihu-title-blocker-enabled';

  // 默认关键词列表：标题包含其中任意一个即被屏蔽
  // 可自行增删，例如：['如何评价', '广告', '推广']
  const DEFAULT_KEYWORDS = ['如何评价'];

  /* ===================== 状态 ===================== */
  let keywords = DEFAULT_KEYWORDS.slice();

  // 默认开启；localStorage 中记录为 '0' 时才视为关闭
  let enabled = localStorage.getItem(STORAGE_KEY) !== '0';

  /* ===================== 匹配逻辑 ===================== */
  // 知乎首页推荐流中标题节点的候选选择器（覆盖问题 / 文章标题）
  const TITLE_SELECTORS = [
    'a.ContentItem-title',
    '.ContentItem-title a',
    'h2.ContentItem-title a',
    'h2.ContentItem-title',
    'h2 a[href*="/question/"]',
    'h2 a[href*="/p/"]',
    '.Title a',
    'h2 a'
  ].join(',');

  // 从标题向上寻找最近的卡片级祖先，避免误伤页面其它区域
  const CARD_SELECTORS = [
    'div.Card',
    'div.List-item',
    'article',
    'div[class*="Card-"]',
    'div[class*="List-item"]'
  ];

  function normalize(text) {
    return (text || '').toLowerCase().trim();
  }

  function isTitleMatch(text) {
    const t = normalize(text);
    if (!t) return false;
    return keywords.some(function (k) {
      const kw = normalize(k);
      return kw && t.indexOf(kw) !== -1;
    });
  }

  function findCard(titleEl) {
    let node = titleEl;
    while (node && node.nodeType === 1 && node !== document.body) {
      for (let i = 0; i < CARD_SELECTORS.length; i++) {
        if (node.matches && node.matches(CARD_SELECTORS[i])) {
          return node;
        }
      }
      node = node.parentElement;
    }
    return null;
  }

  function hideCard(card) {
    if (card) {
      card.style.setProperty('display', 'none', 'important');
      card.setAttribute('data-zb-blocked', '1');
    }
  }

  function unhideCard(card) {
    if (card) {
      card.style.removeProperty('display');
      card.removeAttribute('data-zb-blocked');
    }
  }

  function processCards() {
    const titles = document.querySelectorAll(TITLE_SELECTORS);
    titles.forEach(function (titleEl) {
      const card = findCard(titleEl);
      if (!card) return;

      const hit = enabled && isTitleMatch(titleEl.textContent);
      if (hit) {
        hideCard(card);
      } else {
        unhideCard(card);
      }
    });
  }

  /* ===================== 开关按钮 ===================== */
  function injectStyle() {
    if (document.getElementById('zb-style')) return;
    const style = document.createElement('style');
    style.id = 'zb-style';
    style.textContent = [
      '.zb-switch {',
      '  flex: 0 0 auto;',
      '  margin: 6px 0 6px 12px;',
      '  padding: 4px 10px;',
      '  font-size: 13px;',
      '  line-height: 1.4;',
      '  color: #666;',
      '  background: #f6f6f6;',
      '  border: 1px solid #e8e8e8;',
      '  border-radius: 14px;',
      '  cursor: pointer;',
      '  user-select: none;',
      '  transition: background .15s, color .15s;',
      '}',
      '.zb-switch:hover { background: #ebebeb; color: #333; }',
      '.zb-switch-off { color: #999; background: #f0f0f0; }'
    ].join('\n');
    document.head.appendChild(style);
  }

  function syncSwitch(btn) {
    if (!btn) return;
    btn.textContent = enabled ? '屏蔽：开' : '屏蔽：关';
    btn.classList.toggle('zb-switch-off', !enabled);
  }

  function buildSwitch() {
    const header = document.querySelector('div[class="css-lgijre"]');
    if (!header) return;
    if (document.querySelector('.zb-switch')) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'zb-switch';
    syncSwitch(btn);

    btn.addEventListener('click', function () {
      enabled = !enabled;
      localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0');
      syncSwitch(btn);
      processCards();
    });

    // 放在顶栏最左侧：插到第一个子元素之前
    header.prepend(btn);
  }

  /* ===================== 初始化与监听 ===================== */
  let ticking = false;

  function handleMutations() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      // 顶栏被知乎重渲染时，开关可能丢失，需要重建
      if (!document.querySelector('.zb-switch')) {
        buildSwitch();
      }
      processCards();
    });
  }

  function init() {
    injectStyle();
    buildSwitch();
    processCards();

    const observer = new MutationObserver(handleMutations);
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
