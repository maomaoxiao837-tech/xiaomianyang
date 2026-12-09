# 未完成的世界

MAO / STUDIO 个人 AI 创作展示版。保留素描开场、标题动画、滚动叙事、概念作品档案及粒子实验室；本版本不包含黑猫作品。

## GitHub Pages 发布

1. 在你的 GitHub 账号下新建仓库，例如 `unfinished-world`。GitHub Free 的 Pages 需要使用公开仓库，因此其中的网页源码与图片也会公开。
2. 上传本目录内的文件及 assets 文件夹，确保 index.html 位于仓库根目录，不要只上传 ZIP 文件。
3. 打开仓库 Settings → Pages。
4. Build and deployment 下选择 Deploy from a branch，分支选择 main，目录选择 / (root)，保存。
5. 等待 Pages 部署成功，在该设置页面取得实际网址；项目站通常形如 https://你的用户名.github.io/unfinished-world/。

`.nojekyll` 用于直接发布静态文件。无需 npm、构建工具或数据库。页面使用相对资源路径，可在项目子路径下运行。

这个发布包保留原有 Google Fonts 引用与系统字体回退。GitHub Pages 部署成功不代表中国大陆各运营商网络都稳定可达；对外分享前应使用目标用户网络测试。

官方指南：https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
