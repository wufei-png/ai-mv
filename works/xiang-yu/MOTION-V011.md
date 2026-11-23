# 项虞：伞沿雨水修订候选版 v011

在 v010 的两个撑伞镜头中，原图将许多水滴画成长线悬挂在伞沿。v011 以原图为参考生成修订图，去掉固定长线，保留贴近伞沿的小水珠；在左右外沿添加少量错时动态水滴，以先附着、脱落再向下加速的运动表现积水滴落。落点避开人物面部，伞下雨线遮罩、原有字幕及其他镜头沿用 v010。效果是克制的视觉模拟，不是流体求解。

原有 v010 文件和图片保留。两张新图、输入与生成提示词见 `assets/xiang-yu/motion-asset-prompts-v011.json`；输入哈希和镜头映射见 `motion-v011.json`。新版封面及待审投稿材料位于 Git 忽略的 `.local/xiang-yu/publication-v003/`。此版本待用户审核。

```bash
npm run prepare:xiang-yu-motion-v011
./node_modules/.bin/remotion render engines/remotion/src/index.tsx XiangYuMotionV011 \
  .local/xiang-yu/renders/remotion-motion-v011.mp4 \
  --props=.local/xiang-yu/motion-v008/props.json \
  --public-dir=engines/remotion/public --browser-executable="$AI_MV_BROWSER" \
  --concurrency=6 --codec=h264 --audio-codec=aac --crf=16 \
  --pixel-format=yuv420p --image-format=jpeg --jpeg-quality=100 --color-space=bt709
```
