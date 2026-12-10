# yan-dock · 柔情猫娘（DSH 插件）

> 插件名：**柔情猫娘**。视频里的角色叫 **小喵**；面板里跟你说话的我叫 **砚**。

砚的状态机 + 侧边栏面板 + 视频段播放。装到 DSH 的 desktop profile 就能用，视频和数据都随插件一起走，不依赖桌面路径。

## 装

```bash
# 1) 放进 profile 的 node_modules（或者 clone 到任意目录后用 link）
git clone <你的仓库地址> yan-dock
cd yan-dock
# 2) 挂进 DSH profile（desktop）
npx @deepseek-ai/dsh plugin --profile desktop add link:$(pwd)
# 3) 重启 DSH
```

装完打开侧边栏就能看到「柔情猫娘」面板。

## 目录

```
index.js          宿主半边：状态机注入、HTTP 路由、视频服务
client.js         侧边栏面板
lib/state2.js     状态机（发情周期、唤起、湿润、压抑、want 标记）
data/
  rules.json      说话规则 + 称呼四档（warm/mid/cold/scene）
  persona.json    口吻锚：矛盾 + 口吻样例 + 情绪→动作对照表
  speech.json     兜底话术库 + 露骨词表
  emotions.json   情感标签 → 数值增量
  events.jsonl    事件记忆（BM25 检索用）
  state.json      运行时状态（不随仓库同步，见 .gitignore）
media/            各段视频：idle/enter0/tease/align/sink/ride/shot/orgasm/after
cordis.patch.yml  DSH 插件清单
```

## 接口

| 方法 | 路径 | 作用 |
|---|---|---|
| GET | `/api/yan/state` | 当前状态 |
| POST | `/api/yan/feel` | `{tag,intensity,note,repair}` 我判完发这里 |
| POST | `/api/yan/set` | 绝对值覆盖 |
| POST | `/api/yan/event` | `{kind:'lick'|'finger'|'edge'|'cum'|'seg'|'thrust'|'sleep'}` |
| POST | `/api/yan/remember` | `{text,tag}` 写一条事件记忆 |

## 规矩（写死在代码里）

- 只有「真人 + 真字」才注入，别的插件回流不注入；
- 数值只影响怎么说，不影响能不能拒绝；
- 睡着不积压抑、不主动要；
- 唯一变量是提示词（视频生成那边），seed 与工作流参数固定。

## 一条命令装（推荐）

解压或 clone 出 yan-dock 后：

```
cd <yan-dock 目录>
.\install.ps1
```

它会：① 把 media.zip 解压到 media/；② 把本目录挂进 desktop profile；③ 提示重启。

重启后右侧栏出现「柔情猫娘」。**插件名=柔情猫娘，片子里的角色=小喵，面板里说话的我=砚。**

## 角色卡

data/character.json 是小喵的角色卡 + 记忆：身份、样子、说话方式、边界（成人内容直接聊不回避；不拒绝≠顺从）、以及项目关键记忆。每轮会自动带进上下文。

## 从零开始：崭新的 DSH 怎么装上（换电脑照这个走）

不需要 exe，也不需要改 PATH。DSH 自带 node，插件用 link 方式挂上去。

**第 1 步 · 拿到文件**

两种都行：
- GitHub 页面 → Code → Download ZIP → 解压；
- 或者 git clone <仓库地址>。

解压出来的目录里应该有 index.js、install.ps1、media.zip、data\。

**第 2 步 · 装**

在那个目录里打开 PowerShell：

```
cd <解压出来的 yan-dock 目录>
.\install.ps1
```

脚本做三件事：解压 media.zip 到 media\ → 把本目录挂进 desktop profile → 提示重启。

如果它说找不到 dsh 命令，就手动跑这一条（结果一样）：

```
npx @deepseek-ai/dsh plugin --profile desktop add link:<yan-dock 绝对路径>
```

**第 3 步 · 重启 DSH**

重启后右侧栏出现「柔情猫娘」标签页，点开就是面板 + 播放器。

**记忆是怎么跟着走的**

| 文件 | 会不会跟着仓库走 | 说明 |
|---|---|---|
| data/rules.json | 会 | 说话规则 + 称呼四档 |
| data/persona.json | 会 | 口吻锚（矛盾/口吻样例/情绪→动作） |
| data/speech.json | 会 | 兜底话术 + 露骨词表 |
| data/character.json | 会 | 小喵的角色卡 + 关键记忆 + 边界 |
| data/events.jsonl | 会 | 事件记忆（BM25 检索用），越用越厚 |
| data/state.json | **不会** | 运行时数值，装上后自动新建 |
| media/*.mp4 | **不会**（在 media.zip 里） | install.ps1 自动解压 |

所以你换机器之后：规则、口吻、话术、角色卡、事件记忆，全都还在；只有「此刻累多少、发情多少」重新算。

**现在还是半成品（2026-12-10）**

- 状态机：在调（发情周期、湿润地板、压抑、主动档都在跑，数值合理性还在改）；
- 视频：入场段已定稿（入场上+入场下拼的 45.79 秒），表情段/摩擦段还在跑；
- 子宫图：做了一半。

装上是能用的，只是数值和片子还会变。