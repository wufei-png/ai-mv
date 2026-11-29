# 项虞：分场景氛围粒子 v007

以 v006 为基础，单独增加 `XiangYuMotionV007`，保留 v006 作为对照。画面、音乐、字幕、镜头时序及已审核的人物动作沿用原剪辑。

- 春日户外增加缓慢飘落的花瓣和细小光点；远景战旗前的有树画面点缀少量落叶。
- 营帐使用暖色微尘，月夜江边使用较冷的细小光点，结尾适当减少密度以保留留白。
- 冬景的新增雪粒限制在人物身后的窗外区域，室内保留少量暖色微尘。
- 雨景沿用原有效果和 v006 披风遮雨遮罩；无雨的开场不添加雨线或雨滴。水面效果保持 v006 的限定区域。
- 粒子速度、大小、透明度和飘动方向各有变化，按镜头固定种子生成；人物脸部及部分手部动作区域通过渐隐减少遮挡。仍需结合完整播放检查具体镜头。

这些效果由本地程序渲染，不调用生图或生视频服务。音乐、原歌词、视频片段与渲染结果仍保留在 Git 忽略的本地目录；此前的 v006 成片不会被覆盖。

## 本地重现

```bash
npm run prepare:xiang-yu-motion-v006
./node_modules/.bin/remotion render engines/remotion/src/index.tsx XiangYuMotionV007 \
  .local/xiang-yu/renders/remotion-motion-v007.mp4 \
  --props=.local/xiang-yu/full-v001/props.json \
  --public-dir=engines/remotion/public --browser-executable="$AI_MV_BROWSER" \
  --concurrency=4 --codec=h264 --audio-codec=aac --crf=16 \
  --pixel-format=yuv420p --image-format=jpeg --jpeg-quality=100 --color-space=bt709
```

检查雨景时应避开两镜头转场：转场中的上一镜头可以包含新增粒子。发布前仍需完整播放与听审，并确认音乐使用授权。
