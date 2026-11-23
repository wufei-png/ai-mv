# 《项虞》细疤历史试稿 v012

**已弃用：** 用户于 2026-11-12 要求去掉所有新增伤痕效果。当前候选为[无伤痕 v013](MOTION-V013.md)，本版本保留用于记录，不用于投稿。

以用户选择的 A 方案为参照，采用同一份内置 imagegen 生成的透明细疤素材，按人物大小和画面角度进行局部合成。静态画面与原场景共享镜头运动；拭手沿用既有视频中的固定脸部；束发、相别和营帐低头按原视频逐帧估计的脸部位置和角度移动细疤，并遵循已有定格时间。原图、原视频、v011 和已审核的动作均不覆盖。

轨迹只在已核验的原视频哈希下适用；更换视频后必须重新跟踪并检查遮挡、飘移和稳定性。完整参数见 `motion-v012.json`、`scar-track-v012.json`；AI 素材提示词与哈希见 `assets/xiang-yu/motion-asset-prompts-v012.json`。本次没有提交新的付费视频生成。

审核对照、局部视频样片和先前不一致试稿位于 Git 忽略的 `.local/xiang-yu/scar-v012/`。最终投稿仍需用户审核标题、简介和封面。

```sh
npm run prepare:xiang-yu-motion-v012
./node_modules/.bin/remotion render engines/remotion/src/index.tsx XiangYuMotionV012 \
  .local/xiang-yu/renders/remotion-motion-v012.mp4 \
  --props=.local/xiang-yu/motion-v008/props.json \
  --public-dir=engines/remotion/public --browser-executable="$AI_MV_BROWSER" \
  --bundle-cache=false --concurrency=6 --codec=h264 --audio-codec=aac --crf=16 \
  --pixel-format=yuv420p --image-format=jpeg --jpeg-quality=100 --color-space=bt709
```
