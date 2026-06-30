# 🎸 电吉他即兴 Solo 练习器

帮助电吉他初学者在 **C 调 1645 和弦进行（C - Am - F - G）** 下练习即兴 Solo 的纯前端 Web 应用。

第一版聚焦 C 大调 **la 指型**，自动生成符合和弦音规则的 4 小节 Solo，并展示音名、级数、和弦音标记、六线谱、指板位置与解释说明，支持 MIDI 播放与 BPM 控制。

## 功能

- 自动生成 4 小节 Solo，每小节对应一个和弦
- 每个音标注音名、级数、是否和弦音、角色（根/三/五/经过/邻音）
- 六线谱（TAB）展示
- la 指型指板高亮（当前音 / 和弦音 / 根音 C）
- 五声 / 七声音阶切换
- Tone.js MIDI 播放，BPM 60–140，播放时同步高亮

## 生成规则

- 每小节首尾音必为当前和弦的可用和弦音
- 所有音来自所选音阶（七声 C D E F G A B / 五声 C D E G A）
- 非和弦音仅作经过音或邻音，避免大跳

## 开发

```bash
npm install
npm run dev      # 本地开发
npm run build    # 生产构建到 dist/
```

## 技术栈

React 18 · TypeScript · Vite · TailwindCSS · Tone.js
