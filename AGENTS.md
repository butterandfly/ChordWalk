# ChordWalk 项目规范

## 文案与语言风格（必须遵守）
- **极简克制，拒绝啰嗦与重复**：界面上的每一段文字都必须传递新信息；标题已经说明的内容，不再重复写副标题、补充解释或操作废话。
- **Todo 与提示单行优先**：打卡项（Todo）保持简短一行（如 `慢速含左手版（75%）`），避免“主标题 + 重复描述副标题”的堆砌。
- **教学内容直击重点**：知识点与指法建议只保留核心规则和关键手位锚点，不写客套寒暄、不重复描述页面结构或按钮位置。
- **按钮文案统一简短**：翻页按钮统一使用 `← 上一页` / `下一页 →`，控制栏文案保持 2–4 字。

## 交互与乐谱规范
- **目标设备**：优先适配 iPad 竖屏（Portrait）练琴场景，最大化白底乐谱区域，低频高级选项（速度、布局、缩放、混音、alphaTex）统一收纳在可折叠设置抽屉中。
- **学习单元（`LearningUnit`）与 Hash 路由**：
  - 一级导航为 `我的练琴（#/home）`、`全部单元（#/catalog）`、`曲目库（#/library）`，单元详情为 `#/unit/:unitId`，Node 专注页为 `#/unit/:unitId/node/:nodeId/:pageId`（兼容离线 PWA）。
  - **显式加入机制**：仅点击「加入学习」才将单元加入「我的练琴」；预览目录或打开 Node 不自动加入，移出时保留全部打卡进度。
- **乐队版谱面默认设置**：多轨乐队合奏版默认**只显示钢琴（第 1 轨）乐谱**，吉他/Bass/鼓默认仅参与音频播放；用户可在「设置 → 声部混音」中按需勾选显示其他乐器谱。
- **Node 标准 6 页流程**（自由跳转，无强制解锁，复选框全局实时同步）：
  1. 知识点
  2. 含左手版（降低默认 BPM + 勾选框）
  3. 指法建议（轻量无音频 alphaTab 片段，不引入 `abcjs`；**每个指法片段必须关闭默认自动小节号，并用 `\section ("m.X")` 标注对应原曲的真实小节号**）
  4. Fake Book 原版（正常 BPM + 勾选框）
  5. 乐队版（含一键「钢琴音轨 开/关」+ 勾选框）
  6. 总结页（同步全部勾选框 + 100% 进度条与祝贺提示）
- **数据格式**：Node 按 `LearningUnit` 编排在 `src/content/curriculum.ts` 的 `CURRICULUM_UNITS` 中；乐谱以独立 `.atex` 文件存放在 `src/content/` 下，用户进度保存在 `localStorage`（`chordwalk.progress.v1`）。

## 音源、混音与性能规范
- **定制音色库**：使用 `public/soundfont/chordwalk-band.sf2`（~8.4 MB，GeneralUser GS v2.0.3 子集，含 `0:0` 钢琴、`0:4` 电钢、`0:24` 尼龙吉他、`0:25` 钢弦吉他、`0:32` 原声贝斯、`0:33` 指弹电贝斯、`0:48` 弦乐、`128:0` 标准鼓组）；如需增减乐器，使用 `scripts/trim-soundfont.py` 重新生成，体积控制在 16 MB 内以兼顾 iPad 内存与 PWA 预缓存。
- **持久化播放器复用**：通过 `src/utils/practicePlayerPool.ts` 复用唯一 `AlphaTabApi` 与 `.score-stage` 容器，避免切页重复加载音源与内存抖动。
- **乐队版钢琴主角混音基准**：在所有 `*.full-band.atex` 的 `\track (...) { ... }` 属性块设置默认音量与声像（不要写独立的 `\volume`/`\balance` 行）：
  - Piano：`{ volume 16 balance 8 }`
  - Acoustic Guitar：`{ volume 12 balance 11 }`
  - Electric Bass：`{ volume 10 balance 6 }`
  - Drums：`{ volume 11 balance 8 }`

## Vercel 部署与仓库规范
- Vercel 自动执行 `npm run build` 并发布 `dist/`（Hash 路由无需额外 rewrite）。
- `public/soundfont/chordwalk-band.sf2`、`chordwalk-band.LICENSE.txt`、`chordwalk-band.README.md` 必须随仓库提交；`public/font/` 与 `sonivox.*` 由 `@coderline/alphatab-vite` 构建时自动复制并已在 `vite.config.ts` 中排除 PWA 预缓存；`local_assets/` 严禁提交。

## PDF 转谱与准确率保障流程（导入新曲目必须执行）
1. **高清放大裁切读图**：禁止只看整页低清缩图转谱。必须先用 `node scripts/render-pdf.mjs <pdf> <page> <outDir> --width=2200 --crop=<top,bottom>` 导出高分辨率乐谱裁剪图（临时 `<outDir>` 优先放在 `local_assets/.crops/` 或会话 `scratch/` 目录，避免使用需要额外权限的外部目录），再逐小节核对调号、拍号、弱起小节、延音线、附点、休止符与临时升降号。
2. **强制脚本校验**：写完 `.atex` 后必须运行 `npm run verify:atex`，确保：
   - 0 alphaTex 语法/语义诊断；
   - 每小节总时值精确等于拍号（弱起小节用 `\ac` 标记或与尾小节时值互补）；
   - 歌词音节数与非延音可演奏拍数一致；
   - 复核脚本输出的全部调外音（out-of-key notes），确认是否为原谱真实临时记号而非读谱误判。
3. **听觉终审提示**：交付新曲目后，提醒用户在页面中播放试听 30 秒做最终人工核对。

## 个人练习设计
设计课程前先读本地 Music/README.md 与 Music/piano-profile.md，按本人近期表现、教材和伴奏目标决定难度。资料不足影响设计时先问本人。每项提供乐队合奏、拍速单位和可复测目标。个人录像、能力侧写和教材原件留在本地。
