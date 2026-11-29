# 《手机恋人》v020：物件转场、双视角与素材筛选

本轮基于 v019，先制作并抽帧检查局部小样，再制作完整审核版。镜头边界、52 条字幕时间、50 个镜头所用的原素材、原 FLAC 和既有真人手部镜头保持不变；没有新增付费生成，也没有把本轮搜索素材放进成片。

## 已做的调整

- **0:55 左右**：纪念册页沿装订侧翻动，下一景先从纸页原位置显露；册子和原场景保留到转场后段，减轻页面独自悬浮在新画面前的感觉。
- **3:33 左右**：晒干的票根沿原方向滑开，回忆先在票根轮廓处显现，再过渡为完整的咖啡馆画面。
- **4:05 左右**：旧票根以同类方法引出戴戒指的手，原桌面保留更长时间。三处都使用既有照片形状、柔和边缘阴影和各自的移动或旋转，不放大抽屉。
- **1:04 左右与 1:23—1:28**：微调两端手机光的出现节奏和强度，取消男方一处周期性脉动，让视线、屏幕光更连贯。脸和手仍是原来的画面，没有把光效说成人物动作。

这是一种纸面揭示下一景的剪辑手法，并非实拍翻页；仍可能带有有意设计的叠化感。局部预览均包含从原 FLAC 截取后重新编码的同期声音：

- [纪念册与门口，0:54—0:56.5](../../.local/mobile-lover/v020/renders/v020-preview-album.mp4)
- [女生收信与男方回应，1:03—1:07.5](../../.local/mobile-lover/v020/renders/v020-preview-reply.mp4)
- [双视角屏幕光，1:22.5—1:28](../../.local/mobile-lover/v020/renders/v020-preview-conflict.mp4)
- [晒干的票根与回忆，3:32—3:35](../../.local/mobile-lover/v020/renders/v020-preview-memory.mp4)
- [旧票根与戒指，4:05—4:07.5](../../.local/mobile-lover/v020/renders/v020-preview-ring.mp4)

## 真人素材查找

2026-11-28 至 29 搜索了 Pexels、Mixkit、Coverr 及其他索引。本轮实际下载并以多时点抽帧检查了 20 个候选：15 个 Pexels 和 5 个 Mixkit；其中 Pexels 6651431 与 5081435、Mixkit 14101 额外检查了间隔 0.5—1 秒的画面序列。没有直接连续观看原素材，候选本身或其音轨均未加入 MV。

| 候选 | 观察与用途判断 |
| --- | --- |
| [Pexels 6651431：手持手机](https://www.pexels.com/video/man-using-his-mobile-phone-6651431/) | 有手部实拍和戒指，但衣服为粉色、手表明显，戒指与本片男主所戴的手和颜色也不一致；连续抽帧主要是操作手机，不是明确停下的动作。暂不替换结尾。 |
| [Pexels 5081435：桌面手机](https://www.pexels.com/video/a-person-is-holding-a-phone-on-a-wooden-table-5081435/) | 有手靠近桌面手机的真实动作，白色衣袖、桌面与本片有差异，未在抽帧中识别到对应戒指；可作动作参考，不能直接认定为同一人物。 |
| [Mixkit 14101：桌面绿幕手机](https://mixkit.co/free-stock-video/hands-using-mobile-phone-on-the-desk-14101/) | 俯拍桌面构图接近最终镜头，但手臂、戒指和桌面物件不匹配，手机绿幕需要合成；免费版本是 720p，页面标为仅个人用途的 Restricted License。若今后采用，先确认具体公开分享用途符合该素材许可并审合成小样。 |
| [Pexels 5310849：雨街奔跑](https://www.pexels.com/video/a-woman-running-on-the-street-5310849/) | 白天街道远景，人物较远且未举衣挡雨，和本片夜景、服装及行为不匹配。 |
| [Pexels 5713058：雨中奔跑](https://www.pexels.com/video/woman-running-in-the-rain-5713058/) | 竖屏田野、人物发型服装与场景不同，也没有举衣挡雨。 |
| [Pexels 15779187：举衣挡雨](https://www.pexels.com/video/a-man-covering-his-head-with-his-jacket-on-a-rainy-day-15779187/) | 有真实举衣奔跑，但人物是男性，白天场景和运动方向也不同；只能作物理动作参考。 |

素材页与 SHA-256、格式及取样时间见本地[第一组索引](../../.local/mobile-lover/v020/qa/candidate-sources.json)、[第二组索引](../../.local/mobile-lover/v020/qa/candidate-sources-2.json)、[雨景索引](../../.local/mobile-lover/v020/qa/candidate-source-rain.json)及 [Mixkit 索引](../../.local/mobile-lover/v020/qa/candidate-sources-mixkit.json)。[Pexels 许可](https://www.pexels.com/license/)允许免费使用和修改；Mixkit 的授权需看具体素材页面，不能把站点中不同类型的免费许可视为相同。

因此 **4:26—4:30 手部衣袖、手表与前后戒指的不连贯，以及 2:45—2:51 静态奔跑姿态仍未解决**。本轮没有找到足以可靠替换这两处的免费素材，保留原画面供后续继续寻找或制作样片。

## 验证与边界

- 整片为 1920×1080、24 fps、6671 帧；完整解码、帧时间连续、源 FLAC 哈希与 52 条字幕时间均通过检查。音轨数据与 v019 一致，原先测得的 AAC 峰值风险仍需听审。
- `npm run check` 通过 27 项测试及 TypeScript 检查。完整视频每两秒抽一帧共 139 帧，另检查了三处转场和两组双视角的局部画面。
- 全片帧变化扫描仅提示第 6473 帧；其所在分段与 v019 完全相同，抽查相邻帧为原真人手部动作，没有发现孤立闪帧。自动扫描不能排除所有视觉问题。
- 审核视频及验证记录见[完整版](../../.local/mobile-lover/v020/renders/mobile-lover-review-v020.mp4)和[验证记录](../../.local/mobile-lover/v020/qa/review-verification.json)。旧版、原素材和来源保留。

本环境无法直接听到歌曲，也没有在真实手机上连续播放；抽帧和数值检查不能替代视听审片。
