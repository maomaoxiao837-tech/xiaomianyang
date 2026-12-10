# 《未完成的世界》· MAO / STUDIO

本版本在原 GitHub Pages 展馆上增量加入文字档案。原始黑猫项目与旧展示包在本地独立保留，仓库维护当前无黑猫展示版本。

网站：https://maomaoxiao837-tech.github.io/xiaomianyang/

文章列表：https://maomaoxiao837-tech.github.io/xiaomianyang/writings/index.html

当前包含约 4.9 秒四幕入口开场、三个展区入口、首页与独立页面的横向文章展廊、临界阻尼弹簧和卡片跟随高光，以及两篇完整的静态阅读页。没有引入前端框架、数据库或后台服务。访问者不需要安装任何东西。

## 先看本地预览

在本目录打开终端。已安装 Node.js 20 或更高版本时：

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd run preview
```

首次下载仓库后先运行 `npm.cmd ci` 安装生成依赖；以后修改文章，通常只需要重新 `npm.cmd run build`，然后刷新浏览器。依赖只用于本地生成，线上网页无需 Node.js。

- 首页：http://127.0.0.1:8775/xiaomianyang/
- 首页文字区：http://127.0.0.1:8775/xiaomianyang/#writings
- 全部文章：http://127.0.0.1:8775/xiaomianyang/writings/index.html
- 精选文章：http://127.0.0.1:8775/xiaomianyang/writings/who-decides-what-i-want/index.html
- 第二篇：http://127.0.0.1:8775/xiaomianyang/writings/doubao-did-not-say/index.html

预览服务故意带 `/xiaomianyang/`，模拟 GitHub Pages 项目路径。它也支持根路径预览。服务只监听本机，手机端检查使用浏览器设备模拟；手机不能直接打开电脑的 `127.0.0.1` 地址。按 Ctrl+C 关闭服务。

## 文件分工

| 文件 | 用途 |
| --- | --- |
| `content/articles.json` | 所有文章的元数据，列表的顺序也在此维护 |
| `content/*.md` | 原始 Markdown 正文，两份用户素材逐字节保留 |
| `assets/writings/doubao-original.png` | 用户原始封面，未裁切、重绘或覆盖原文件 |
| `templates/home.html` | 原首页的小范围修改：四项导航、文字预览插槽、关于编号 04 |
| `templates/archive.html` | 独立文字列表模板 |
| `templates/article.html` | 通用手稿阅读页模板 |
| `scripts/build.mjs` | 读取资料表及 Markdown，统一生成首页、列表、文章与目录 |
| `writings.css` | 新文字栏目、手稿、手机与打印样式；只调整原首页导航以容纳第四项 |
| `writings.js` | 列表手机菜单、阅读进度、目录当前章节；不负责加载正文 |
| `app.js` | 相比原版仅在导航高亮检测数组中加入 `writings` |
| `index.html` | 生成后的完整首页，不手工编辑 |
| `writings/index.html` | 生成后的完整文章列表 |
| `writings/<slug>/index.html` | 每篇可独立分享、刷新和阅读的完整 HTML |
| `writings/generated.json` | 生成文件登记；删除/改名文章后清理旧生成页面 |
| `scripts/serve.mjs` | 本地静态预览服务，无路由重写 |
| `scripts/package.mjs` | 生成待上传文件夹，不进行任何远程发布 |
| `package.json` / `package-lock.json` | 命令与锁定版本；唯一生成依赖是 Marked |
| `qa/` | 本次本地检查脚本、截图及结果，不上传 |

`styles.css`、`sketch.css`、`integration.css`、`sketch.js`、`story.js`、`works.js`、`hands.png` 和原作品 SVG 保持原内容。

## 内容怎样变成网页

```text
content/articles.json（标题、日期、封面等）
             +
content/*.md（正文）
             ↓ npm run build
scripts/build.mjs + templates/*.html
             ↓
index.html + writings/index.html + writings/<slug>/index.html
             ↓ 浏览器直接读取静态文件
完整正文 + CSS 排版 + 少量 JS 阅读辅助
```

生成器用 Marked 将 Markdown 转换成标题、段落、引用、列表、图片和链接。参考文献仍是原文的段落及 DOI 链接，没有增删研究材料。二、三级标题自动获得目录锚点。没有章节标题的文章不会被擅自拆成新章节。

第一篇 Markdown 自带的标题、副标题移到页面抬头显示一次，标点和强调语义保留；原始 Markdown 文件本身完全不变。第二篇源文件只有正文，页面标题采用你指定的《豆包没有讲》，并不修改原文中的“豆包好像没有讲”。

第一篇 `date: null`，界面显示“日期待补充”，不推测创作时间；第二篇日期是你指定的 `2026-11-28`。正文开头 `2026年11月19日下午` 是叙述事件，保持原样。首页/列表的摘录均摘自原文。

访客不在浏览器里解析 Markdown，也不通过接口等待文章加载。禁用 JavaScript 仍可阅读、通过链接进入文章和返回。阅读进度与目录高亮属于辅助功能；不拦截滚动、不做分页动画。

## 独立添加新文章：日常只改两处

1. 把正文保存成 UTF-8 Markdown，放入 `content/`，例如 `content/my-new-essay.md`。
2. 在 `content/articles.json` 数组末尾新增一条记录。以下是格式示例，不会自动发布成文章：

```json
{
  "id": "003",
  "slug": "my-new-essay",
  "title": "填写真实标题",
  "subtitle": "",
  "date": null,
  "categories": ["填写分类"],
  "excerpt": "填写摘要或原文摘录，也可留空",
  "featured": false,
  "cover": null,
  "coverAlt": "",
  "source": "content/my-new-essay.md"
}
```

3. 有封面时，将图片放入 `assets/writings/`，把 `cover` 改成 `assets/writings/文件名.png`，并填写 `coverAlt`。没有封面时使用 `null`，不需要制作占位图片。文件路径错误时生成器会提示“封面待补充”，页面退回文字排版。
4. 执行 `npm.cmd run build`，刷新预览。首页和独立展廊均显示真实文章，精选优先。

字段规则：`id` 是唯一档案编号；`slug` 是唯一英文小写 URL 标识，可以带短横线，发布后尽量保持稳定；`date` 使用真实的 `YYYY-MM-DD`，未知用 `null`；`featured` 为 `true` 时使用大排版。新增文章不需要编辑 HTML/CSS。

Markdown 可以包含一个 `# 标题`，它须与资料表标题一致；也可以像第二篇一样直接写正文。使用 `## 章节`、`### 小节`、`> 引用`、`- 列表`、`1. 有序列表`、`**强调**` 和 `[文字](https://...)`。

正文图片示例：

```markdown
![真实的图片说明](../assets/writings/my-image.png)
```

本地链接相对于 Markdown 文件所在目录解析，再转换为文章页相对路径；以 `/assets/...` 写入的站内路径也会转换为项目内路径。两篇文章之间可写 `[相关文章](who-decides-what-i-want.md)`。纯 HTML 按文本显示，避免原文中的 HTML 影响页面结构；需要图片/链接时使用 Markdown 语法。

修改原有标题不必改 URL。确需更换 `slug` 时旧链接会失效，更新外部分享地址；生成器会清理此前登记的旧 HTML，不删除原稿。

## 以后怎样更新 GitHub Pages

仓库使用 `main` 分支根目录发布，保留现有 Pages 配置。修改 Markdown 后必须生成并提交对应 HTML；只上传 Markdown 不会自动更新网页。

确认视觉、正文和日期后：

```powershell
npm.cmd run package
```

它先重新生成，再在 `release/时间戳/` 中整理可上传文件。此命令本身没有联网发布动作。上传包包含源 Markdown、资料表、模板和生成器，方便以后维护；不含 `node_modules`、测试截图或旧发布包。

在仓库 `maomaoxiao837-tech/xiaomianyang` 的 Code 页面选择 Add file → Upload files，把这个时间戳文件夹**内部的文件与子目录**上传到仓库根目录，提交到 `main`。不要把整个时间戳文件夹或 ZIP 当作网站根目录上传。已有 Pages 的 `main / (root)` 配置保持不变；然后到 Actions 检查绿色成功状态。

如果浏览器批量上传未包含隐藏文件 `.nojekyll` 和 `.gitignore`，保留仓库已经存在的 `.nojekyll` 即可。若以后删除或重命名文章，也在远端删除相应旧 `writings/<旧slug>/index.html`；网页上传不会自动替你删除远端文件。

上线后独立地址为：

- `https://maomaoxiao837-tech.github.io/xiaomianyang/writings/index.html`
- `https://maomaoxiao837-tech.github.io/xiaomianyang/writings/who-decides-what-i-want/index.html`
- `https://maomaoxiao837-tech.github.io/xiaomianyang/writings/doubao-did-not-say/index.html`

相对路径和真实文件保证直接访问与刷新，不依赖服务器路由重写。每次提交后，到 Actions 确认对应提交的 Pages 部署成功，再检查正式页面。

如果使用 Git 而不是网页上传，在仓库克隆目录完成预览后执行：

```powershell
npm.cmd run build
git status --short
git diff --stat
git add content assets/writings writings templates scripts index.html app.js sketch.js writings.css writings.js entrance.css entrance.js spotlight.css spotlight.js gallery.css gallery.js gallery-spring.js transition.js package.json package-lock.json README.md .gitignore .nojekyll
git diff --cached --stat
git commit -m "Update writings archive"
git push origin main
```

提交前查看变更清单，不上传 `.env`、凭据、临时测试文件或 `node_modules`。原正文、图片、资料表和生成后的 HTML 需要一起保留。源文件和生成器在仓库中，换电脑也可以继续维护。

## 本次检查

部署前已检查原文/封面哈希、正文显示逐字比对、直接访问/刷新/返回、目录/进度、无封面、桌面/手机/平板/横屏、原滚动叙事/详情/筛选/粒子实验/动效开关以及 JS/HTTP 错误。手机模拟覆盖 320、390 像素宽度，另检查 768 像素平板和 844×390 横屏。使用本机 Edge 的无界面浏览器模拟；未在真实 iPhone 或 Safari 中实测。检查记录和截图只保存在开发电脑的 `qa/`，不上传到仓库。

修改正文后运行 `npm.cmd run build`；模板和资料表才是可维护源文件，不直接手改生成 HTML。

## 开场与展廊维护

- entrance.js / entrance.css：四幕开场、入口的临界阻尼错峰、重播/跳过、再次访问和减少动效。
- gallery-spring.js：展廊物理参数集中在开头；质量 1、刚度 105、阻尼比 1，阻尼系数自动计算约 20.4939，边界恢复系数 0.45，最大越界为卡片间距的 26%。
- gallery.js / gallery.css：横向展品与阅读页顶部导航，记录来源和浏览位置；首页进入则返回首页文字区，独立展廊进入则返回独立展廊。
- transition.js：绘制前配置共享元素转场，兼容浏览器的转场取消。
- spotlight.js / spotlight.css：鼠标跟随高光、局部边框和触摸反馈，不拦截拖动和点击。
- hands.png 保留原始图片，通过首页 SVG 蒙版引用原图分层运动。

本地旧版本分别保留在原目录。维护当前版本请使用最新目录或重新下载 GitHub 仓库，不要拿旧展示包覆盖。预览文档及 qa 检查材料留在开发电脑，不包含在发布包内。
