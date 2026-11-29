# 项虞：半透明书写歌词与加强粒子 v008

在 v007 上新增独立的 `XiangYuMotionV008`，保留原剪辑、音频、歌词文本和逐句时间。歌词使用 Ma Shan Zheng 书写字体，暖白至浅金的字面、细描边和柔和阴影；字幕稳定显示时的整体不透明度为 70%，少量关键词使用朱红色。强调色随整句同步淡入淡出，不表示逐字对齐。字体文件及其 SIL OFL 1.1 版权、许可证和固定来源见 [`assets/fonts/mashanzheng`](../../assets/fonts/mashanzheng/README.md)，不依赖本机安装的字体。当前 32 条歌词中的 178 个不同字符均在字体覆盖范围内；新歌词需重新验证覆盖与换行。

非雨景的空气粒子适度增加，并提高粒子的尺寸与可见度；春景增加花瓣，远征画面增加落叶，营帐中有灯的镜头在灯光附近增加少量暖色微尘。原有的人脸及部分手部区域避让继续生效。冬景的额外雪粒仍限定在窗外，开场不加雨；雨景和披风遮雨遮罩沿用 v007。

效果通过本地程序渲染，不调用付费生图或生视频。人物、用户选定的动作、画面和镜头时序不变。全曲输入和渲染结果仍保留在 Git 忽略的本地目录；v007 不被覆盖。

字幕方向参考[《红袖》古风叙事 MV 的制作复盘](https://liandankeji.com/work/projects/p125/)中白色书写字及关键词标红的做法；字体来自 [Ma Shan Zheng 上游项目](https://github.com/googlefonts/mashanzheng)。本片按照用户选择采用 70% 不透明度，强调位置按本片歌词单独确定。

## 本地重现

```bash
npm run prepare:xiang-yu-motion-v008
./node_modules/.bin/remotion render engines/remotion/src/index.tsx XiangYuMotionV008 \
  .local/xiang-yu/renders/remotion-motion-v008.mp4 \
  --props=.local/xiang-yu/motion-v008/props.json \
  --public-dir=engines/remotion/public --browser-executable="$AI_MV_BROWSER" \
  --concurrency=6 --codec=h264 --audio-codec=aac --crf=16 \
  --pixel-format=yuv420p --image-format=jpeg --jpeg-quality=100 --color-space=bt709
```

准备脚本核对字体及许可证的哈希，并复用 v006 的输入校验。关键词和对应文本只记录在 Git 忽略的 `.local/xiang-yu/motion-v008/emphasis-review.json`；脚本将其校验到当前歌词后生成独立的 `.local/xiang-yu/motion-v008/props.json`。歌词变动后应重新核对关键词及位置，而非沿用旧的高亮范围；如新生成内容与已有 props 不同，脚本会要求先备份或移走旧文件。备份项目时需一并保存这些私有输入。正式使用前应完整观看、听审，并确认音乐使用授权。
