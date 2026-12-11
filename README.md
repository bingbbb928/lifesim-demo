# LifeSim 静态展示页

包括 120 位用户、1200 个预设事件、8 个领域，以及本地 pilot 的 30 段对话。无需 Python 或 API Key；可直接双击 index.html。轨迹图为本地 SVG 绘制，无在线地图、外部脚本或网络请求，完全断网也可浏览。图中坐标用于相对位置展示，连线代表事件顺序，不代表实际道路；重合节点会略微错开。正文保留源数据英文，导航为中文。

## 发布到 GitHub Pages

1. 在 GitHub 新建一个仓库，例如 lifesim-demo。
2. 上传本目录中的 index.html、style.css、app.js、data.js、.nojekyll 到仓库根目录。上传的是文件，不要额外套一层文件夹。
3. 打开仓库 Settings → Pages，Source 选择 Deploy from a branch，Branch 选 main，目录选 / (root)，点击 Save。
4. 等部署完成后，访问 https://你的用户名.github.io/lifesim-demo/ 。真实网址以 Pages 页面显示的为准。

也可以下载提供的 zip，解压后将里面文件一起上传。不要上传原项目的 config.yaml、环境目录或 API Key。

所有资源路径使用相对路径，适用于仓库子路径。没有模型调用、后端接口和密钥。无需在 GitHub 配置任何 Secret。

## 数据与限制

轨迹来自 LifeSim single_session；对话来自本地 logs_pilot。记录不是实时生成，且有些原始细分意图可能与正文不一致，页面明确区分并展示。静态包不包含修订分支数据，也不宣称复现论文分数。模拟内容不作为现实建议。

原项目：https://github.com/sii-research/lifesim

发布前请确认原项目代码与数据的许可、署名及再分发要求。这个包是静态展示改编，不能当作作者官方演示。
