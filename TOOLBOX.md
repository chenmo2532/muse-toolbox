# Muse工具箱 · 画布原型

这是基于 [Aenvo/MuseLink](https://github.com/Aenvo/MuseLink) 的实验性改造版本。原项目采用 MIT 许可证，原作者版权和许可证保留在 `LICENSE` 中。

新增「画布」页：添加文件、任务和结果节点；拖动节点；选择下一步以连线；编辑节点说明；自动保存到本机；导入和导出 JSON。

当前画布仅用于规划工作流，不执行文件操作或命令。原连接器能力沿用上游项目。Windows 安装包使用独立应用标识、图标、`~/.muse-toolbox` 数据目录和 18796 端口，可与原版 MuseLink 并存。此试用版未提供自动更新，也未进行 Windows 代码签名；后续版本请从本仓库 Releases 手动下载安装。

构建前端：`pnpm -C muse-connector install --frozen-lockfile`，然后 `pnpm -C muse-connector build`。
