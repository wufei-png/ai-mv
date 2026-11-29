# 项虞：披风遮雨修订 v006

在 v005 的 `shelter-two` 镜头中，原有特写只显示盔甲、披风和手，人物头部关系不易辨认。根据用户反馈，v006 使用已审核的近景：项羽撑起披风，虞姬抬眸望向他；披风前沿延伸到两人头顶，人物脸部仍可见。

该镜头的程序雨效使用专门的透明遮罩：雨继续出现在披风外的环境中，遮蔽区域内不再叠加雨线。画面上原有的湿润细节和雨滴仍然保留。遮罩与所选图片一一对应，不作用于其他镜头；用户认可的 v005 保留。

## 素材与重现

- 已选图和用于修订的 B 版参考分别为 `assets/xiang-yu/rain-shelter-canopy-v006.png` 和 `assets/xiang-yu/rain-shelter-reference-v006.png`。
- 雨效遮罩为 `assets/xiang-yu/shelter-rain-mask-v006.svg`；提示词、引用关系和用户选择记录在 `assets/xiang-yu/motion-asset-prompts-v006.json`。
- 原有音频、视频生成片段、审核候选及渲染结果仍在 Git 忽略的 `.local/`，需要一并备份。

```bash
npm run prepare:xiang-yu-motion-v006
./node_modules/.bin/remotion render engines/remotion/src/index.tsx XiangYuMotionV006 \
  .local/xiang-yu/renders/remotion-motion-v006.mp4 \
  --props=.local/xiang-yu/full-v001/props.json \
  --public-dir=engines/remotion/public --browser-executable="$AI_MV_BROWSER" \
  --concurrency=4 --codec=h264 --audio-codec=aac --crf=16 \
  --pixel-format=yuv420p --image-format=jpeg --jpeg-quality=100 --color-space=bt709
```

准备脚本核对已审核图片和遮罩的哈希，不调用视频生成服务。最终成片仍需完整播放与听审。
