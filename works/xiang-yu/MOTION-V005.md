# 项虞：清晰人物与夜间骑马试剪 v005

本地试剪在 v004 基础上，将用户截图指出的洗衣、缝补、查看伤痕、避雨与江南画面改回已选的清晰静帧，并处理同一模糊视频在其他位置的复用。拭手镜头采用用户审核通过的局部动作：人脸不参与补帧，仅手与布在原图局部运动；动作结束后保持最后姿态。其他旧的人脸动态也优先改回静帧；保留已选的三条 Seedance 片段。人物静帧固定机位，雨雪和环境动效仍按画面语境保留。

“我只怕没来得及”两次出现时，使用用户明确选定的月夜骑马离去图；这两处目前是静帧，不声称马匹已有连续动作。晨光策马则使用此前选定的无正脸逐帧马匹素材，不使用旧的模糊视频。

开场保留无雨月夜；移除通用的圆形水波，换成仅在保守水面区域出现的轻微水平波光，避免岸上出现水圈。雨中镜头继续使用已有雨景；不对全片统一添加雨。用户喜欢的江边红绸逐帧动态保留。

拭手关键帧按用户审核的样片制作：将一张原图与一张 AI 关键帧的手部区域在本地用 RIFE 插帧，输出无音频的 68 帧片段；原图人物脸部不参与处理。批准的关键帧及生成记录保存在 `assets/xiang-yu/`；经审核的无声片段保存在 Git 忽略的 `.local/xiang-yu/motion-v005/clips/`，需随其他本地生成素材备份。

如需从已记录的原图、关键帧和 RIFE v4.6 重建，可安装 Pillow 并按 v003 文档准备 RIFE，然后运行 `python3 scripts/build-spring-hands-v005.py --output .local/xiang-yu/motion-v005/rebuild`。脚本只写入新的目录并核对最终哈希；不同机器生成的文件如有差异，必须重新审核，不能冒充已批准片段。

## 本地重现

准备 v004 的全部本地输入，并保留用户选择的 `assets/xiang-yu/departure-riding-v005.png`：

```bash
npm run check:full-inputs
npm run prepare:xiang-yu-motion-v005
./node_modules/.bin/remotion render engines/remotion/src/index.tsx XiangYuMotionV005 \
  .local/xiang-yu/renders/remotion-motion-v005.mp4 \
  --props=.local/xiang-yu/full-v001/props.json \
  --public-dir=engines/remotion/public --browser-executable="$AI_MV_BROWSER" \
  --concurrency=4 --codec=h264 --audio-codec=aac --crf=16 \
  --pixel-format=yuv420p --image-format=jpeg --jpeg-quality=100 --color-space=bt709
```

渲染前脚本校验已选图片、已审核的拭手片段和已有本地视频的哈希，不会调用付费视频生成。全曲音频、歌词、候选帧和渲染结果保留在 Git 忽略的 `.local/`。最终效果仍需播放与听审。
