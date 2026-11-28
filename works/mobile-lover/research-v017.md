# 聊天画面工具调研：v017

检索日期：2026-11-28。以下功能均来自项目公开说明，本次没有安装或运行这些工具，也没有使用真实聊天记录。

| 项目 | 与本片相关的能力 | 本次判断 |
| --- | --- | --- |
| [chatgen](https://pypi.org/project/chatgen/) | 声明支持 WeChat 样式、消息逐条出现，以及 MP4、GIF 和 WebM 导出；PyPI 页面标示 MIT。 | 可作为以后批量制作聊天画面的候选；本次需嵌入现有手机透视和 24 fps 时间线，直接复用 Remotion。 |
| [wechat-gen-tool](https://github.com/ldl8818/wechat-gen-tool) | 微信式对话、输入框文字和逐条播放；项目说明中的“生成视频”是生成图片序列后自行剪辑。 | 可参考界面和时序设计；未安装。 |
| [wx-chat-generator](https://github.com/Onsaki/wx-chat-generator) | 微信风格聊天预览和 PNG 图片导出；项目说明为 MIT。 | 更适合静态图，本片需要逐帧动画。 |
| [fakeChatMaker](https://github.com/NavneetNihal/fakeChatMaker) | 项目说明有多种聊天界面、打字延迟和视频导出。 | 可参考逐条出现的交互；本次不依赖其导出。 |

v017 在本地用 Remotion 绘制虚构对话、输入和发送，并投影到新图的手机屏幕上，画面本身是时间线的一部分；不是来自上述项目的成品，也未向任何账号发送消息。浏览器界面是微信风格的戏剧化处理，并不代表微信真实产品界面或真实记录。
