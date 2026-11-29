# 项虞：首批 Seedance 镜头试剪 v004

本地试剪沿用 v003 的全曲、字幕、其余画面和转场，只将首批三条已下载的 Seedance 视频接入时间线，并使用此前审核通过的项羽近景 A；相别视频以已选的 B 图为首帧。生成视频和私有音乐均保存在被 Git 忽略的 `.local/`，不会随项目提交。

- 执绸相别：使用生成视频，按原速播放，随后进入原有红绸近景。
- 营帐束发：仅使用原视频开头约 1.5 秒；画面在转场中短暂保持最后一个可信帧，再依次切至束发后的项羽近景和此前认可的江边红绸动态，接回牵马。不会使用发带明显拉长的后段。
- 营帐低头：调整前后镜头切点，按原速播放生成视频，留出约 1.3 秒的低头停顿后再开始下一镜。

三条 Seedance 素材保留提供方的可见 AI 标识，不对人物动作做插帧或加速；新镜头外的 v003 片段仍保留各自原有的生成方式和局限。生成成功不等于动作质量、音画同步或完整作品已通过人工审核。

## 本地重现

需要先准备 v003 的全部本地素材和完整歌曲输入，并保留 `.local/xiang-yu/seedance-v004/jobs.json` 和其中记录的三条原始视频。准备脚本核对选图记录、视频哈希和编码参数；它只复制已有文件，不会重新调用付费模型。

```bash
npm run check:full-inputs
npm run prepare:xiang-yu-motion-v004
./node_modules/.bin/remotion render engines/remotion/src/index.tsx XiangYuMotionV004 \
  .local/xiang-yu/renders/remotion-motion-v004.mp4 \
  --props=.local/xiang-yu/full-v001/props.json \
  --public-dir=engines/remotion/public --browser-executable="$AI_MV_BROWSER" \
  --concurrency=4 --codec=h264 --audio-codec=aac --crf=16 \
  --pixel-format=yuv420p --image-format=jpeg --jpeg-quality=100 --color-space=bt709
```

预览与整片均应在播放中检查动作、转场和歌词对应关系；特别留意束发后切至近景与红绸是否自然。费用以平台账单为准。
