# 《手机恋人》MV

## 当前审核版 v020

v020 是当前经用户审核的版本：完整记录见 [revision-v020.md](revision-v020.md)，B 站发布准备见 [publish-bilibili-plan.md](publish-bilibili-plan.md)。镜头以人物双视角展开，保留三处物件转场及原曲逐句字幕。

仓库保存了 v020 所需的 47 张静帧、两组已验证动效、剪辑配置以及不含歌词的字幕时间修正。源音频、完整歌词、第三方视频和成片留在 Git 之外；[素材清单](../../assets/mobile-lover/v020/manifest.json)记录了外部视频的文件名与 SHA-256。忽略不等于备份，请另行保存原素材和审核版。

重建需要 Node.js、已安装的项目依赖、Chrome、FFmpeg、所选 Hi-Res 歌曲资料目录，以及清单中六个视频或叠层文件。将这些视频文件放在 `.local/mobile-lover/v020/clips/`。准备脚本优先使用本地画面和动效；缺少时会读取仓库中的 v020 素材，并校验静帧哈希。字幕修正优先使用本地文件，缺少时使用仓库中的 v020 时间修正。

```bash
export AI_MV_VERSION=v020
node scripts/prepare-mobile-lover.mjs edit "$MOBILE_LOVER_SOURCE_DIR"
node scripts/render-mobile-lover.mjs edit v020-rebuild
```

此前审核导出保存在 `.local/mobile-lover/v020/renders/`。脚本从用户指定的原 FLAC 编码音轨，不能从仓库独立恢复歌曲或歌词；已有的外部素材与授权记录见 [sources-v016.md](sources-v016.md) 和 [revision-v009.md](revision-v009.md)。

## v008 统一雨向与更多环境动作

重新检查了街景、雨窗和叶片，制作不含固定雨线、水痕或悬滴的新底图。户外雨线使用统一向下的速度方向，雨落在路面的区域加入扩散水纹；室内镜头的水痕限定在窗格内向下流动。湿地反光仍保留为环境材质。原来画死的杯上热气也清除，改用透明热气动画。

沿用人物静帧，在更多适合的镜头加入独立运动：机场地勤车、列车窗外经过的景物、河面波纹、叶尖水滴、城市车灯、灯光变化、手机反光和通话结束后的熄屏。两辆微缩城市汽车及字幕、转场动效继续保留。动画均限制在各自的物体或环境区域，不移动人物画面冒充人物动作。

新底图、提示词、样片、分段和检查记录保存在 `.local/mobile-lover/v008/`。音轨继续使用指定 Hi-Res FLAC，逐句字幕时间沿用 v007；新底图使用内置工具，没有提交新的额外付费生成任务。字幕时间仍需试听复核。

```bash
export AI_MV_VERSION=v008
node scripts/prepare-mobile-lover.mjs edit "$MOBILE_LOVER_SOURCE_DIR"
node scripts/render-mobile-lover.mjs edit v008-rebuild
```

## v007 雨中背影与城市阻隔

门口画面和第一处雨景各保留 108 帧（4.5 秒），对应歌词在两镜之间分为 53 帧和 54 帧；门口的纸片转场缩短为 28 帧。两处雨景分别使用新画面：林晚从背后举起衣服遮雨，画面里没有伞。人物仍是静帧，雨线单独逐帧合成，不将静画平移称为奔跑动作。

间奏的微缩双城加入了横亘两地的道路、六盏路灯和两辆沿相反方向行驶的车。汽车位置、窗灯和路灯变化由 Blender 逐帧渲染。电话界面保留林晚的名字，先显示拨号和波纹，再淡变为「无人接通」。沿用已审核的雨窗、热气、纸片、笔迹和字幕动效。

新画面、生成提示、分段渲染、审阅帧和核验记录保存在 `.local/mobile-lover/v007/`。全片使用指定的 Hi-Res FLAC，输出为 48 kHz 双声道 AAC；逐句字幕沿用上版时间。新画面通过内置工具生成，未提交新的额外付费生成任务。字幕时间仍需实际试听复核。

```bash
export AI_MV_VERSION=v007
node scripts/prepare-mobile-lover.mjs edit "$MOBILE_LOVER_SOURCE_DIR"
node scripts/render-mobile-lover.mjs edit v007-rebuild
```

## v006 字幕与局部动画

保留 49 镜和逐句时间。字幕使用较轻的宋体字重、微透明暖白色，并在每句开始时轻微上浮、淡入，结束前淡出。两处纸片转场参考 `keepsake-quest` 的 `frontend/cocos/assets/scripts/runtime/lossDissolve.ts`，让原画碎片按行错落脱离，限制位移和旋转，沿途逐渐淡出。

茶杯上的热气和雨窗水痕分别制作了透明动画包，按实际杯沿和窗格放置。女方呼叫时的手机图标增加轻微波纹。笔迹、窗灯和手机光沿用前一版的局部动效。两组动画包的锚帧、透明边缘和编码结果均有独立检查记录。人物使用清晰静帧。

完整版、样片、两组动画包、检查记录与提示词位于 `.local/mobile-lover/v006/`。歌曲使用指定的 Hi-Res FLAC，音轨编码为 48 kHz 双声道 AAC。新增付费生成费用为 ¥0。

```bash
export AI_MV_VERSION=v006
node scripts/prepare-mobile-lover.mjs edit "$MOBILE_LOVER_SOURCE_DIR"
node scripts/render-mobile-lover.mjs edit v006-rebuild
```

## v005 联系人和风中碎片

两位虚构主角取名许舟和林晚。许舟手机上的未接来电、通话结束和片尾对话显示林晚。林晚发起呼叫时，屏幕显示许舟。片尾输入框停在尚未写下第一句话的状态。

纪念册和旧票根的画面沿不规则分块依次掀起，分别随风向右上和左上移出，露出下一镜。另两处转场用玻璃反光衔接。逐镜审核后修整了许舟在通话中的笑、林晚在争执时的眉眼和她在窗前作决定的视线。人物以静帧呈现，49 镜的起止时间记录在 `edit-v005.json`。

成片、样片、表情对照和素材来源位于 `.local/mobile-lover/v005/`。音轨来自指定 Hi-Res FLAC，全曲显示 52 句字幕。新增付费生成费用为 ¥0。

```bash
export AI_MV_VERSION=v005
node scripts/prepare-mobile-lover.mjs edit "$MOBILE_LOVER_SOURCE_DIR"
node scripts/render-mobile-lover.mjs edit v005-rebuild
```

## v004 纪念册与疏剪

全曲剪为 49 镜。镜头间的遮罩揭入、暖光叠化、暗部淡变、纸边和位置承接各自服务于素材的线条、光源或叙事。转场类型、方向、时长和用途记录在 `edit-v004.json`。间奏保留一次纸质双城，人物以静帧呈现。

第一次唱到三百天，用摊开的纪念册和逐日笔迹特写承接。日历采用故事内的 2025 年 9 月 19 日，最后一笔留出可读的停顿。第二次用女方过肩镜头和手机上的「第 300 天」提醒呼应。另外两个看手机的镜头用背面和照到手、脸上的光交代通话。笔迹、亮屏与屏光按出现、完成、停留三个状态在本地合成。素材和提示词见 `.local/mobile-lover/v004/candidates/`，视觉与技术核对见同目录下的 `qa/`。

两段有声样片从全片的帧号 1020–1841 和 3587–4452 直接导出，区间包含起点、排除终点。样片和完整版保存在 `.local/mobile-lover/v004/renders/`。完整导出以指定 Hi-Res FLAC 编码 48 kHz AAC，按原校核时间显示 52 句歌词。新增付费生成费用为 ¥0。

```bash
export AI_MV_VERSION=v004
node scripts/prepare-mobile-lover.mjs edit "$MOBILE_LOVER_SOURCE_DIR"
node scripts/render-mobile-lover.mjs edit v004-rebuild
```

## v003 静帧剪辑

从时间线移除 v002 的 14 段人物动画。全片由 63 个独立静帧镜头和三段纸质微缩城市镜头组成。新增八个静帧镜头，包括机场相见的反打、雨中握手机的近景、放下手机后的反应和片尾书桌的远景。结尾仍停在对话框里尚未写下第一句话的那一刻。

以 A 母版为人物参考，分别处理皮肤、布料、玻璃和地面的笔触。减轻散落的白色小亮点与碎笔触，保留眼神光、灯光、窗外雨痕和纸上绘画的质感。起初以机场同框、雨中通话和办公室三个镜头试修，再以缩略图和原尺寸局部检查整组静帧。办公室空镜的窗灯以独立遮罩渐暗，沿用 `animated-sticker-maker` 的关键状态、停留和确定性合成思路。

当前导出默认为 v003，剪辑规格在 `edit-v003.json` 和 `sample-v003.json`。样片、成片、静帧与来源记录在 `.local/mobile-lover/v003/`。两次导出都从原指定 Hi-Res FLAC 编码音轨。全片逐句字幕采用 v002 的时间校核数据。额外付费生成费用为 ¥0。

```bash
node scripts/prepare-mobile-lover.mjs sample "$MOBILE_LOVER_SOURCE_DIR"
node scripts/render-mobile-lover.mjs sample

node scripts/prepare-mobile-lover.mjs edit "$MOBILE_LOVER_SOURCE_DIR"
node scripts/render-mobile-lover.mjs edit
```

## v002 动画剪辑

以用户选定的 A 角色母版制作。两位原创年轻成年人在机场见面，第一轮跟随男方，间奏从微缩双城转到女方，第二轮补上她的等待和决定。片尾回到两人分开后的当下，最后停在戴着戒指的手与写不下去的对话框。

人物采用半写实插画。电话文字与简洁的双城模型在本地合成。连续表演来自本地 Wan 候选。保留的动作区间及原片哈希记录在本地，部分镜头在动作落点停留。三段纸质双城由 Blender 实际渲染出摄影机与窗灯的变化。

### 本地素材与审阅

选定的角色母版、原始生图、分镜图的裁切记录、动作候选及其取舍、完整歌词和源音频都在 Git 忽略的位置。生图使用已有的内置工具，动作和合成使用现有本地工具，本次额外付费生成预算为零。

- `.local/mobile-lover/character-master/master-a-v2.png` 是获确认的 A 母版。
- `.local/mobile-lover/v002/source/` 保存指定的网易云 Hi-Res FLAC 校验副本、原时间戳歌词与时间核对记录。
- `.local/mobile-lover/v002/boards/` 保存生图图集、逐图提示、来源及裁切坐标。
- `.local/mobile-lover/v002/qa/` 保存样片和完整版的输入、选片、关键帧和技术验证记录。
- `.local/mobile-lover/v002/renders/` 保存有声样片和全曲审核版。音频来自指定 Hi-Res 文件，审核 MP4 使用 48 kHz 双声道 AAC。

### 本地重现

需要本仓库已安装的 Remotion、Chrome 和 FFmpeg，以及上面记录的私有源素材、选定画面和本地生成片段。准备脚本校验源素材，展开完整逐句字幕并复制渲染需要的运行资源。原歌词的起点经本地语音识别、时间戳和音频信号交叉检查，间奏及尾奏明确留白。精确听感仍以播放审核为准。

```bash
export AI_MV_VERSION=v002
node scripts/prepare-mobile-lover.mjs sample "$MOBILE_LOVER_SOURCE_DIR"
node scripts/render-mobile-lover.mjs sample v002-rebuild

node scripts/prepare-mobile-lover.mjs edit "$MOBILE_LOVER_SOURCE_DIR"
node scripts/render-mobile-lover.mjs edit v002-rebuild
```

也可按全片帧号分段生成。准备和分段命令都接受包含起点、排除终点的帧区间。有声成片在拼接后从完整源音频编码一次。

```bash
export AI_MV_VERSION=v002
node scripts/prepare-mobile-lover.mjs edit "$MOBILE_LOVER_SOURCE_DIR" 0-881
node scripts/render-mobile-lover.mjs part 0-881
# 准备并渲染其余连续区间后，按顺序传给 join。
node scripts/render-mobile-lover.mjs join v002-rebuild 0-881 881-1987 1987-3500 3500-4547 4547-5661 5661-6087 6087-6404 6404-6671
```
