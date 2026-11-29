# 项虞：统一字幕与柔化深色粒子 v009

在 v008 基础上新增独立的 `XiangYuMotionV009`。歌词取消朱红强调，所有字统一使用 v008 普通文字的暖白至浅金渐变；书法字体、稳定显示时 70% 不透明度、字号、位置、文本和时间均沿用 v008。

当前程序粒子中最深的颜色是远征镜头的三种红褐色落叶。仅将这些落叶粒子的原有不透明度乘以 0.7，保留它们的颜色、数量、尺寸、位置与运动轨迹。浅色微尘、月夜光点、花瓣、窗外雪粒、雨景及遮雨遮罩均沿用 v008。字幕重点词数据仍作为私有输入保留，但本版本不使用红色显示。

## 本地重现

```bash
npm run prepare:xiang-yu-motion-v008
./node_modules/.bin/remotion render engines/remotion/src/index.tsx XiangYuMotionV009 \
  .local/xiang-yu/renders/remotion-motion-v009.mp4 \
  --props=.local/xiang-yu/motion-v008/props.json \
  --public-dir=engines/remotion/public --browser-executable="$AI_MV_BROWSER" \
  --concurrency=6 --codec=h264 --audio-codec=aac --crf=16 \
  --pixel-format=yuv420p --image-format=jpeg --jpeg-quality=100 --color-space=bt709
```

本版本复用 v008 的本地字体、歌曲、歌词和准备脚本；无需重新生成图像或视频。v008 成片保留，可用于对照。
