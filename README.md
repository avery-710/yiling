# 壹零 · Yi Ling

React + Vite 单页作品集。使用 [0kzh/glisse](https://github.com/0kzh/glisse) 的 `Button` 和 `Glass`，版本锁定为 1.0.2。照片、视频、字体和图标随项目提供。打开公众号和微信视频号作品需要联网。

## 本地运行

建议使用 Node.js 22.12+ 或 24 LTS，安装时需要连接 npm。解压后在含有 package.json 的目录打开终端。

```sh
npm ci
npm run dev
```

打开终端显示的本地网址。开发时修改 `src/` 下的代码即可刷新预览。第一次安装已包含 glisse，无需另装。

## 测试与发布

- `npm test` 先比较 Glisse 原版和修改版在 1、2、3 倍像素密度下的边缘像素，再构建生产版本，用 jsdom 检查目录、模卡、文章、视频号、相册、手势、菜单和本地资源。它不会访问外站，也不模拟实际 GPU 折射。
- `npm run build` 生成静态站点到 `dist/`。构建时这个目录会被重建，请把原始素材放在 `public/` 下。
- `npm run preview` 用本地 HTTP 服务检查生产版本。直接双击 index.html 无法启动 React 模块。
- 如需自行托管，上传 `dist/` 里的全部内容。相对路径支持子目录部署，分类使用 URL 的哈希片段。

**隐私提醒**　模卡和证书中包含个人信息。原站仅本人可见，源码包不携带平台权限设置。转发源码或另行公开部署之前，请检查照片、证件、手机号码及素材使用权。网页的 noindex 指令不提供访问控制。

## 文件和内容维护

| 文件或目录 | 用途 |
| --- | --- |
| index.html | 网页标题、资源预加载、应用入口 |
| src/main.jsx | 首页、六瓣花、导航、模卡、分类和查看器。Motion 负责视频号折叠与展开 |
| src/collection.js | 五组双语模卡名、作品分组、摄影顺序、证书和外链 |
| src/site.css | 响应式布局、玉石背景、排版和 Glisse 参数 |
| public/assets | 首页与栏目图片、横版模卡、自我介绍视频、字形和授权说明 |
| public/media | 项目图片、视频、摄影、证书和预览图 |
| vite.config.js、package-lock.json | Vite 构建配置和依赖锁 |
| scripts/glisse-rim.mjs、src/continuous-rim.js | Vite 构建补丁与整圈边缘绘制 |
| scripts/test-rim.mjs、test.cjs | 像素与交互测试 |

在 `src/collection.js` 中把 `bilibili` 的 null 换成带引号的 B 站个人空间完整网址，就能启用入口。视频号的两个地址在 `channels`，文章标题和链接在 `essays`。变更内容后同步维护测试中的预期数量与链接。

模卡按 `cards` 数组顺序读取 `public/assets/card-1.webp` 到 `card-5.webp`。项目条目按「项目名、媒体编号…」组织。数字 50 对应 50.webp，字符串 v40 对应 40.mp4。列表首图或视频海报以 t 开头，例如 t40.webp。摄影原图和预览图分别采用 p17.webp 和 tp17.webp 这样的命名。中文衬线字体为子集，新增文字如缺字会回退到设备字体。

## 玻璃材质

`src/site.css` 里的 `--tint-clear`、`--tint-forest` 和 `--tint-pearl` 控制面层着色。基础色层的不透明度约 16% 至 21%，文字和照片保持原本的不透明度。实际通透感还取决于底图、显示设备和浏览器的折射支持。

网站使用 Glisse 的 Button 和 Glass。开发和构建时，Vite 在内存中修改 glisse@1.0.2 的绘制函数。无需手动修改 node_modules。升级依赖前请复核上游绘制逻辑与 scripts/glisse-rim.mjs 中的文件校验值。

高光和半像素细边按同一轮廓合成到一张位图上。静止和尺寸变化时都使用整个控件的实际宽高，圆角不会被水平截断。保留 Glisse 的折射、色散、按压反馈和高光参数。在 #motion 展开或收起视频号时，外圈由同一个 Glass 绘制，内部只保留分隔线。可在首页检查圆形和长条按钮，在 #words 检查文章列表。
