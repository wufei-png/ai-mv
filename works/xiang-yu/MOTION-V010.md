# 项虞：雨伞遮雨候选版 v010

根据用户的新要求，在 v009 基础上将约 01:34 的 `shelter-one` 和约 03:26 的 `shelter-two` 替换为两张新的撑伞镜头：前者低头，后者抬眸；伞面、伞杆和人物持伞关系与江南雨景统一。每个镜头使用单独的雨效遮罩，程序雨线落在伞外，不叠加在伞下的人脸上。两镜使用静态人物画面，保留雨效与原有转场，避免人脸插帧模糊。

镜头时间、音乐、字幕样式、其他画面及粒子沿用 v009。新图尚待用户审核；v009 和它的素材未被覆盖。画面参考和完整提示词见 `assets/xiang-yu/motion-asset-prompts-v010.json`，输入哈希与遮罩映射见 `motion-v010.json`。

```bash
npm run prepare:xiang-yu-motion-v010
./node_modules/.bin/remotion render engines/remotion/src/index.tsx XiangYuMotionV010 \
  .local/xiang-yu/renders/remotion-motion-v010.mp4 \
  --props=.local/xiang-yu/motion-v008/props.json \
  --public-dir=engines/remotion/public --browser-executable="$AI_MV_BROWSER" \
  --concurrency=6 --codec=h264 --audio-codec=aac --crf=16 \
  --pixel-format=yuv420p --image-format=jpeg --jpeg-quality=100 --color-space=bt709
```

投稿封面与待审简介保存在 Git 忽略的 `.local/xiang-yu/publication-v002/`；音乐、歌词和生成视频仍需随本地资料一起备份。提交前等待用户审核新画面和投稿材料。
