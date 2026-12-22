# Meaning Engine · 意义引擎

[English](https://meaning.psyverse.fun/) · [简体中文](https://meaning.psyverse.fun/zh) · [Psyverse](https://psyverse.fun/)

Start with [After Dinner](https://meaning.psyverse.fun/#after-dinner), a short fictional phone call, or write about a moment of your own. The five exercises help you map a story, choose up to five of sixteen values, notice recurring labels, inspect a narrative score and compare three interpretations. The [scoring method](https://meaning.psyverse.fun/#method) includes a worked example. The score describes your entries. Only you can judge what they mean to you.

从虚构小记[《晚饭以后》](https://meaning.psyverse.fun/zh#after-dinner)读起，也可以用自己的话写一段经历。五个练习包括记录章节、选择个人价值、观察标签重复的模式、了解叙事分数，以及从生物学、社会学和哲学重读一通家庭电话。[计算方法](https://meaning.psyverse.fun/zh#method)给出了具体示例。数字反映你写了几章、怎样标注和选词，经历有什么意义由你判断。

## Privacy · 隐私

The site runs in your browser with inline CSS and JavaScript. It has no external runtime dependencies or analytics. Fictional examples and your entries are separate. The current tab can keep drafts in session storage across reloads. Turn off draft storage to remove the saved copy and work in memory until you refresh. The language switch saves a preference in local storage when available.

[草稿与隐私](https://meaning.psyverse.fun/zh#privacy)说明了如何关闭暂存。禁用浏览器存储后，刷新会清空输入。前往[个人主权](https://sovereignty.psyverse.fun/?lang=zh#choice)的链接只携带语言和章节位置，原话、选词和分数留在原页面。

## Build and preview · 本地预览

Use a current Node.js release and Python 3. No package installation is needed.

```sh
node scripts/build.mjs && python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [English](http://127.0.0.1:8000/) or [中文](http://127.0.0.1:8000/zh.html) directly. The simple local file server uses the .html extension. Production resolves /zh and the two legacy /?lang=zh#after-dinner and /?lang=en#after-dinner links on Vercel.

## Editing and publishing · 编辑与发布

- Edit public English copy and its paired data-zh attributes in index.html. Keep translated elements separate so they can be swapped without changing a draft.
- Edit page metadata in scripts/build.mjs. Run `node scripts/build.mjs --sync` after changing metadata, then commit the updated index.html alongside the build script.
- The build checks translated elements, canonical URLs, the sitemap, article anchors and companion links. Only the generated dist files are served. The Chinese and English text, method and privacy notes remain readable with JavaScript disabled.
- Vercel builds the main branch. After a release, check both language pages, [robots.txt](https://meaning.psyverse.fun/robots.txt), [sitemap.xml](https://meaning.psyverse.fun/sitemap.xml) and the [bilingual reading guide](https://meaning.psyverse.fun/llms.txt). Confirm that language switching keeps drafts separate from examples and preserves the story location.
