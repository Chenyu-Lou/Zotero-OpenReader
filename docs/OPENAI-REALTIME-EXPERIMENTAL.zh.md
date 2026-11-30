<!-- translated-from: OPENAI-REALTIME-EXPERIMENTAL.md sha256:c071d9c930ae -->
# 实验性 OpenAI Realtime 支持

这个分支新增了可选的 Realtime 适配器，适用于模型 ID 以
`gpt-realtime`、`gpt-4o-realtime` 或 `gpt-4o-mini-realtime` 开头的模型。
现有 Speech API 模型和设置不变。

## 试用方法

1. 运行 `npm ci`、`npm run typecheck`、`npm test` 和 `npm run build` 构建插件。
2. 在 Zotero 中安装 `build/Zotero-OpenReader.xpi` 并重启。请先备份设置，
   妥善保管备份，因为其中包含 API 密钥。
3. 在 OpenReader 的 OpenAI 设置中，必要时先停用服务商，填入 API 密钥，
   将模型设置为 `gpt-realtime-2.1-mini`（如果你的账户可以使用该模型），
   自定义语音留空。测试连接后启用。
4. 选择 marin 或 cedar，先试听一小段文字。

密钥需要具备列出模型和创建 Realtime 客户端密钥的权限。
请求通过官方 HTTPS 接口获取短期密钥，并用它认证 WebSocket 连接。
Realtime 返回 PCM 音频，适配器将其封装为 WAV 供现有播放器播放。
不提供逐词时间戳。适配器要求模型逐字朗读原文，但 Realtime 是生成式模型，
朗读内容可能偏离原文。检测到转录文本不一致时会记录提示，
但不保证能够发现或纠正所有偏差。Realtime 的计费方式与旧版 TTS 不同。
不要将任何密钥提交到仓库。

## 验证状态

实验性功能：包含模拟单元测试，但尚未在开发环境中执行这些测试。
正式使用前仍需验证真实 API 认证、模型可用性、Zotero WebSocket 握手、
音频播放、延迟和计费情况。本分支并非已经发布或经过测试的 XPI 安装包。

## 更新

通过 GitHub 的 Sync fork，使你的 Fork 的 main 分支与上游 main 保持一致。
然后将 main 合并到 feature/openai-realtime，解决可能出现的冲突，
重新运行测试并构建。如果希望 main 始终作为上游的镜像，
不要把实验性分支合并到 main。
