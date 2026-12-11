# LifeSim · 在线街道地图静态展示版

本版本显示**真实街道底图、带编号的事件节点及顺序虚线**，可以缩放、拖动地图并点击节点查看事件。包括 120 位模拟用户、1,200 个事件、8 个领域和 30 段已有对话。

## 直接在线查看

访问 [LifeSim 网页](https://bingbbb928.github.io/lifesim-demo/)。需要先将本版本文件上传并完成 GitHub Pages 发布，网址才会显示新版。

GitHub 仓库的 README 是说明文件；要进入地图界面，请打开 Pages 网址。

## 下载到电脑后打开

1. 在仓库主页点击 **Code → Download ZIP**，下载整个仓库，或下载提供的“在线地图静态版”ZIP。
2. 右键 ZIP → **全部解压缩**。不要直接在压缩包中打开页面。
3. 确认 index.html、style.css、app.js、data.js 放在同一个文件夹。
4. **连接互联网**，双击 index.html，用 Edge 或 Chrome 打开。
5. 选择生活领域及用户，网页自动按经纬度加载街道地图并显示事件节点。点击编号或左侧事件查看正文、意图和已有对话。

## 地图怎么下载？

**不用另外下载地图。** 页面通过 Leaflet 加载 OpenStreetMap 在线地图图片，真实道路、建筑和地名会在打开、缩放和拖动时自动联网加载。网页与事件数据是静态文件，地图底图仍需要互联网，不是离线地图包。

- 地图组件来自 https://unpkg.com/leaflet@1.9.4/ 。
- 街道底图来自 https://tile.openstreetmap.org/ 。
- 访问网络必须能够连接上述两个地址。无需 Python、Conda、服务器后端、模型 API Key 或地图 Key。
- 不要批量下载或预取整座城市的地图图片。本网页仅按当前可见区域加载底图。
- 在线地图依赖第三方服务，无法保证任何网络环境下始终可用。组件无法加载时暂显示轨迹示意图；底图失败时显示提示，仍可浏览事件详情。

## 地图没显示怎么办？

- **只有网格和编号，没有街道**：地图组件未能联网加载，检查网络，关闭阻止请求的扩展，然后 Ctrl+F5 刷新。
- **地图背景空白，但节点可见**：底图网络请求失败，确认能够连接 tile.openstreetmap.org 后刷新。
- **仍提示“离线轨迹示意图”或“无需联网”**：使用的仍是旧版文件，需要更新 index.html、app.js 和 style.css，等待 Pages 部署后强制刷新。
- **用户列表为空**：确认 data.js、app.js 下载完整并与 index.html 同目录。
- **页面没样式**：检查 style.css 是否存在。不要只下载 index.html。
- **在线网址 404**：检查仓库 Settings → Pages 的发布设置，使用其中显示的网址。

## 发布到 GitHub Pages

1. 将本目录的 index.html、style.css、app.js、data.js、README.md、.nojekyll 上传到仓库根目录，覆盖旧文件，不要套一层目录，也不要只上传 ZIP。
2. Settings → Pages → Source: **Deploy from a branch** → Branch: **main** → **/ (root)** → Save。
3. 等待发布完成，再访问 Pages 提供的网址；浏览器按 Ctrl+F5 更新缓存。

网页资源使用相对路径，可在仓库子路径下使用。不要上传原项目 config.yaml、密钥或运行环境。无需配置 GitHub Secrets。

## 内容范围

- 轨迹来自 LifeSim single_session 数据，对话来自本地 pilot 的保存记录；不是实时聊天。
- 用户 154910448、37022754、20517696 有已有对话，其他用户暂无。
- 虚线仅表示事件顺序，**不是道路导航路线**；相同经纬度的节点可能重叠，可用左侧列表逐一切换。
- 原始细分意图可能与事件正文不一致，按来源保留。模拟内容不构成现实生活或医疗建议，也不代表完成论文复现。

原项目：[sii-research/lifesim](https://github.com/sii-research/lifesim)。本页为展示改编，并非作者官方演示。
地图数据 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，地图交互使用 [Leaflet](https://leafletjs.com/)。
