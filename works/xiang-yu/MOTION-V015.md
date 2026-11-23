# 《项虞》封面题字片头 v015

在已审核的 v014 方形粒子版本上，删除片头左上角的旧标题及副标题，改为从已选封面提取原有“项虞”题字，以逐笔蒙版显现后停留、淡出。题字源文件的哈希和位置记录在 `motion-v015.json`；蒙版的路径和时间由 `xiang-yu-title-v015.tsx` 控制。生成的视频不会改变原有素材，v014 仍保留。

三段 Seedance 体验中心视频的提供方 AI 标识仍保留。本版本仅用于本地体验和审核：截至 2026-11-12，[火山方舟体验中心规则](https://console.volcengine.com/ark/region:cn-beijing/docs/volcengine-ark-experience-center-terms-and-disclaimer)对标识处理及体验内容的第三方传播有限制，公开发布前须向提供方核实权限或替换素材。[方舟平台专用条款 3.7.14–3.7.15](https://console.volcengine.com/ark/region:cn-beijing/docs/volcengine-ark-platform-terms)区分 API 生成内容与体验中心内容，订购模型并在体验中心使用仍适用体验服务规则。歌曲使用同意并不自动覆盖该三段视频素材的服务使用条件。

10 秒有声片头样片位于 `.local/xiang-yu/intro-v015/intro-preview-v2.mp4`；4 分 10.667 秒的本地完整试剪位于 `.local/xiang-yu/renders/remotion-motion-v015.mp4`。完整文件 1920×1080、30 fps、7520 帧，已完整解码，其 AAC 音轨哈希与 v014 一致；SHA-256 `35bf66be7cfe76bd9470b221c3d9aa14ede0e5809c1e5a02ed715af8d1e9a8f2`。片头尚待用户审核。

用户明确不接受再次计费。另以三个已审核的输入原图制作了零新增费用静帧备选：执绸相别、营帐束发和营帐相望按原时间线和音乐分别试剪，并拼成 `.local/xiang-yu/intro-v015/still-review-three-shots-v2.mp4`。第一版试看片混入随机的重复分块帧和短暂空画面，已废弃；v2 使用 `--concurrency=1 --gl=swangle` 分别重渲三段，再以短叠化拼接。三段及合并样片均通过完整解码，自动检测未发现第一版中那类单帧异常或短暂暗场；自动检测有范围限制，不等同于完整人工播放审核。完整 v015 的同类检测也未报异常。

2026-11-13 用户反馈仍看到重复分块，并指出前两秒有两次。增加针对平铺重复画面的逐帧启发式检查后，首版样片在 0.567、1.667、1.767 秒等位置检出对应异常；此前 v2 合并样片全部 342 帧以及 v015 全片 7520 帧均未检出同类平铺特征。为避免旧文件或播放器缓存造成混淆，又以 `--concurrency=1 --gl=swangle --image-format=png` 串行独立重渲了三段，合成为 `.local/xiang-yu/flash-fix-20261113/xiangyu-three-shot-review-v3.mp4`；v3 完整解码，三段及合并样片均未检出同类平铺或突变单帧异常。前两秒的四倍慢放和新旧异常帧对照也保存在该目录。上述检查只覆盖检测规则能够识别的缺陷，v3 尚待用户播放审核。

静帧备选丢失三处人物动作，特别是第二次低头，不代表用户已同意替换；原动态完整试剪未被覆盖。没有新提交视频生成任务。
