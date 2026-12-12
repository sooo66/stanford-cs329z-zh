# 第 1 讲：导论——What Are Agentic Systems?

> <strong>导读与承上启下</strong>

> 作为全书开篇，本讲为我们搭建整门 <strong>AI 智能体工程（Engineering AI Agents）</strong> 的全局坐标系。在过去的自然语言处理课程中，我们习惯站在<strong>建模视角（Modeling Perspective）</strong>思考问题：大语言模型如何预训练、如何对齐、如何通过提示词提升单次问答质量；而在真实的软件生产环境中，<mark style="background-color:rgba(255,246,122,0.8);color:#222">单靠一个孤立的模型权重文件无法交付可靠的产品</mark>，我们还必须引入<strong>系统工程视角（Systems Perspective）</strong>——设计工具接口、管理外部环境、控制长程状态、隔离安全风险并构建严密的评测闭环。

> 本讲沿着四条脉络展开：首先回溯智能体跨越六十年的思想演进，看清<mark style="background-color:rgba(255,246,122,0.8);color:#222">大语言模型究竟解锁了哪些过去强化学习难以企及的通用能力</mark>；接着拆解现代智能体的五大核心组件（LLM 核心、规划与推理、记忆、工具、环境）；随后将视野拉高到工业界广泛落地的复合 AI 系统（Compound AI Systems），厘清工作流（Workflow）与智能体（Agent）的工程边界，并给出贯穿全书的<strong>“系统—数据—评测”三层架构</strong>；最后直面可靠性、长程上下文、隐私与多智能体串谋等前沿挑战。学完本讲后，你将拥有一张清晰的工程地图，为第 2 讲深入大语言模型底层机制（解码、长上下文注意力与受限解码）做好准备。

---

## 1. 为什么要研究“智能体工程”？

在构建大语言模型应用时，团队里往往坐着两类背景截然不同的工程师：

- <strong>模型背景的研究者</strong><strong> </strong>熟悉预训练（Pretraining）、后训练（Post-Training）、提示工程（Prompting）、对齐（Alignment）与基准评测，擅长让模型在给定输入下生成更准确、更合规的文本；
- <strong>系统背景的工程师</strong><strong> </strong>则关注如何构建<mark style="background-color:rgba(255,246,122,0.8);color:#222">高可靠的软件基础设施</mark>：API 契约、沙箱环境、容错重试、权限边界与延迟成本控制。

<mark style="background-color:rgba(255,246,122,0.8);color:#222">智能体工程（Agent Engineering）恰恰处在这两个世界的交汇点上。</mark> 当我们要求 AI 不再只是“回答一个问题”，而是“花两小时排查代码仓库里的线上故障并提交修复补丁”时，单靠更强的基座模型不够，单靠传统的确定性微服务编排也不够——模型能力决定了系统的上限，而围绕模型搭建的<strong>智能体运行框架（Agent Harness）</strong>与系统工程决定了它的可用程度和下限。

在正式进入技术架构之前，主讲人 Diyi Yang 教授专门分享了两组发人深省的实证研究，揭示了智能体时代的“技能退化隐忧（Skills Erode）”：

1. <strong>作业高分与考试滑坡的反差</strong>：一项针对 26,811 名中学生的对照研究（Strömberg et al., 2026）显示，使用生成式 AI 辅助的学生在平时作业上得分大幅右移、表现亮眼；然而一旦进入无 AI 辅助的闭卷考试，这批学生的成绩分布却显著低于从未使用 AI 的对照组。
2. <strong>工程师调试能力的隐性流失</strong>。Anthropic 研究人员邀请 52 名工程师学习一个新的 Python 库，随机分组比较使用 AI 辅助和独立编程的效果（Shen &amp; Tamkin，2026）。AI 辅助组平均早约两分钟完成任务，但用时差异未达到统计显著。两组真正拉开差距的是随后的测验。AI 辅助组平均得分为 50%，独立编程组为 67%，相差<strong>17 个百分点</strong>。其中差距最大的是<strong>代码调试（Debugging）</strong>。

![以未使用 AI 时的平均分为 100。使用 AI 的学生作业成绩分布向右移，考试成绩分布却向左移。](../assets/lec01/study14.png)

<em>以未使用 AI 时的平均分为 100。使用 AI 的学生作业成绩分布向右移，考试成绩分布却向左移。</em>

![左图比较完成任务的用时，右图比较测验得分。蓝色代表 AI 辅助组，橙色代表独立编程组。](../assets/lec01/study15.png)

<em>左图比较完成任务的用时，右图比较测验得分。蓝色代表 AI 辅助组，橙色代表独立编程组。</em>

当 coding agent 一次吐出上千行能跑的代码时，“代码跑通了”并不等于构建者真正理解了系统的边界与脆弱点。所以 cs329z 在教学设计上坚持<strong>“</strong>先不用任何现成框架，纯手写底层检索、工具调用与事件循环，再学习 DSPy、LangGraph 等高层抽象”。理解每一个组件的底层咬合机制，才是掌握 harness engineering的前提。

---

## 2. 智能体六十载演进

“Agent”一词看似是近两三年的技术热词，实则源远流长。它在词源上来自拉丁语 <em>agens</em>（意为“行动者，one who acts”），15 世纪末进入英语。回顾它在人工智能领域的六十年演进，能帮我们看清今天的大模型智能体究竟新在哪里、又继承了哪些经典遗产。

### 2.1 符号与分布式智能体时代（1970s–1990s）

<em><span style="color:rgb(216,57,49)">此小节了解即可</span></em>

早在 1973 年的 IJCAI 会议上，Carl Hewitt、Peter Bishop 与 Richard Steiger 就在论文 <em>"A Universal Modular ACTOR Formalism"</em> 中首次在 AI 语境下系统引入了自主行动实体的思想：在 ACTOR 模型中，每个 Actor 都是一个独立的活跃软件实体，持续等待外部消息，并在收到消息后自主执行相应动作（从功能上看，这里的 Actor 和今天的 Agent 并无区别，只是今天人类真的把它制作出来了）。

此后二十年间，多智能体协作与软件智能体的理论框架相继成型：

- 多智能体协作：1980 年提出的 合同网协议（Contract Net Protocol） 探讨了多个智能体之间如何拆解任务并通过招标—投标机制协商分工；1986 年，Marvin Minsky 在名著《心智社会》（<em>The Society of Mind</em>）中提出，复杂的智能行为可以由一群功能单一、彼此协作的子智能体（Subagents）共同涌现——这正是今天多智能体编排（Multi-Agent Orchestration）的早期思想源头。
- 软件智能体的经典定义：到了 1990 年代，软件系统中的自主智能体研究走向繁荣（如 Pattie Maes 1994 年关于自主智能体设计的奠基工作）。1995 年，Wooldridge 与 Jennings 从四个核心属性界定了智能体：自主性（Autonomy）、社交能力（Social Ability）、反应性（Reactivity） 与 主动性（Proactivity）。同年，Russell 与 Norvig 在经典教材《人工智能：一种现代方法》中给出了流传最广的工程定义：“任何能够通过传感器（Sensors）感知环境，并通过执行器（Actuators）作用于环境的实体，都是智能体。”

### 2.2 强化学习时代：专精但难以泛化的闭环（late 1990s–2010s）

<em><span style="color:rgb(216,57,49)">这里需要一些强化学习的概念，如果你不懂就请问 AI 或暂时跳过</span></em>

进入强化学习（Reinforcement Learning, RL）时代后，Sutton 与 Barto（1998）将上述感知—行动思想提炼为经典的<strong>智能体—环境交互循环（Agent-Environment Loop）</strong>：智能体在状态 $s_t$ 下对环境采取动作 $a_t$，环境返回新的状态 $s_{t+1}$ 与标量奖励信号 $r_{t+1}$，智能体据此不断优化策略以最大化累积回报。

这一范式催生了一系列里程碑式的突破：从 DeepMind 用 DQN (Mnih et al., 2015）玩转 Atari 游戏，到 AlphaGo 在围棋上击败人类世界冠军，再到 OpenAI Five 在复杂的团队竞技游戏 Dota 2 中达到超人水平。然而，<mark style="background-color:rgba(255,246,122,0.8);color:#222">强化学习时代的智能体始终存在一道根本局限：</mark><strong><mark style="background-color:rgba(255,246,122,0.8);color:#222">它们是高度任务专精（Task-Specific）的</mark></strong><mark style="background-color:rgba(255,246,122,0.8);color:#222">——每一个智能体都必须在特定环境里经过海量试错训练，下围棋的模型没法帮你订机票，打 Dota 2 的模型也无法迁移去修一段 Python 代码。</mark>

### 2.3 大语言模型时代：三次能力解锁与 2023 年爆发

真正打破“一任务一训练”僵局的，是大语言模型（LLMs）的崛起。它分三步凑齐了通用智能体所需的底层拼图：

1. <strong>指令遵循（Instruction Following）</strong>。同一个模型，怎样让它一会儿做翻译，一会儿又从文本中提取人名？只要用自然语言说明任务和输出要求，模型就能按指令调整回答。比如，要求它“把下面的英文译成中文，只输出译文”，既指定了要做什么，也限定了回答的形式。如果还希望它沿用某套专业术语，可以像课堂上演示 GPT-3 翻译时那样，先给出几组原文和译文，再放入待译的句子。模型能从这些示例中归纳出对应关系，并用到新句子上，整个过程无需更新模型权重。这种利用当前输入中的示例来适应任务的能力，称为上下文学习（In-Context Learning，ICL）。
2. 逐步推理与早期外部工具接入：随后研究者发现，提示词不仅能定义任务，还能激发模型按步骤拆解复杂问题（即 思维链提示 Chain-of-Thought, <strong>CoT</strong>）。与此同时，模型开始突破静态参数记忆的边界：OpenAI 在 2021 年底推出 WebGPT，让语言模型学会操作网页浏览器实时查证事实；2022 年提出的 MRKL（Modular Reasoning, Knowledge and Language） 架构则将语言模型作为中心路由器，根据用户意图把请求分发给外部专家模块（查天气走天气 API、算账走计算器、查数据走数据库）。至此，<strong>“会</strong><strong>用语言</strong><strong>逐步推理”</strong>与<strong>“会调用外部工具”</strong>这两块关键前置拼图正式就位。
3. <strong>从单次传递走向自主闭环（2022.10 – 2023.03 爆发时间线）</strong>：

![图 1-1：2022–2023 年大模型智能体早期涌现时间线与代表架构（来源：CS329Z Lecture 1, Slide 25）](../assets/lec01/slide25-emergence-timeline.png)

2022 年 10 月，Yao 等人提出 <strong>ReAct（Reason + Act）</strong>，<mark style="background-color:rgba(255,246,122,0.8);color:#222">将传统的“思考一次直接作答”改写为“思考下一步 → 执行动作 → 观察环境反馈 → 基于反馈继续思考”的闭环循环。</mark>2023 年 3 月中旬 GPT-4 发布后，基座模型在长指令遵循与多步规划上的质变点燃了开源社区的想象力：短短两周内，BabyAGI（给模型设定目标后自己编写、执行并动态追加任务清单）与 AutoGPT（将 GPT-4 接入网页搜索与本地文件系统，无需人工逐轮输入提示词即可连续自主运行）相继引爆关注。

> ReAct 可以说是当今 LLM-Based Agent 最重要的范式，它的核心点就是：“语言是可以推理的”，如果想深入了解推荐参考论文作者姚顺雨的博客和访谈<https://ysymyth.github.io/The-Second-Half/>

> [姚顺雨-张小珺播客](https://podcasts.apple.com/us/podcast/115-%E5%AF%B9openai%E5%A7%9A%E9%A1%BA%E9%9B%A83%E5%B0%8F%E6%97%B6%E8%AE%BF%E8%B0%88-6%E5%B9%B4agent%E7%A0%94%E7%A9%B6-%E4%BA%BA%E4%B8%8E%E7%B3%BB%E7%BB%9F-%E5%90%9E%E5%99%AC%E7%9A%84%E8%BE%B9%E7%95%8C-%E6%97%A2%E5%8D%95%E6%9E%81%E5%8F%88%E5%A4%9A%E5%85%83%E7%9A%84%E4%B8%96%E7%95%8C/id1634356920?i=1000726193755)

站在今天回看，受限于底座基座模型的能力，早期的 BabyAGI 和 AutoGPT 在实际工程中其实很难稳定跑通复杂任务，极易陷入死循环或偏离目标；但它们完成了概念启蒙，让“Agent”真正成为软件工程的核心命题。

### 2.4 基座能力与智能体能力的双轮跃升（2023–2026）

从 2023 年至今，智能体系统的进化由<strong>底层基座模型</strong>与<strong>上层智能体架构</strong>双轮共同驱动：

- 基座模型的代际跃迁：根据 Epoch AI 的追踪统计，从 GPT-3 到 GPT-4，模型在 MMLU（+43%）、HumanEval（+67%）、TruthfulQA（+40%）与 MATH（+37%）上实现了全线飞跃；而从 GPT-4 演进到 GPT-5 阶段，早期基准因接近满分饱和已失去区分度，评测重心全面转向博士级科学问答 GPQA Diamond（+55%）、竞赛数学 MATH Level 5（+75%）与 AIME（+84%）等高难度推理任务。基座模型每跨越一代，智能体在单步上的幻觉就更少，能够支撑的任务链条也随之成倍拉长。
- 智能体端到端基准与成本效率权衡：在真实软件工程基准 SWE-bench Verified 上，2025 年 1 月主流系统解决真实 GitHub Issue 的准确率仅在 30% 左右，而短短一年半内顶尖配置（如 Claude Opus 4.7 max 等）已突破 80%。同样在桌面操作基准 OSWorld 2.0 与命令行基准 Terminal-Bench 4.0 上，准确率大幅跃升的同时，工程界开始将 <strong>API 调用成本（API Cost）与准确率画在同一张坐标系中</strong>（例如对比 GPT-6 Astra、GPT-5.6 Sol、Claude Fable 5.1 与 Claude Opus 5 的<strong>能力 - 花费的帕累托前沿</strong>），不再不计代价地堆砌算力。

![图 1-2：智能体在 SWE-bench Verified、OSWorld 2.0 与 Terminal-Bench 4.0 上的能力演进及 API 成本—准确率曲线（来源：CS329Z Lecture 1, Slide 27）](../assets/lec01/slide27-agentic-capability.png)

> <strong>课堂讨论精选：关于能力上限与推理成本的两个追问</strong>

> 问 1：基座模型的能力会在未来几年内触顶饱和，还是能继续高速发展十年？<br><strong>Diyi Yang 教授</strong>：在今天以两三个月为周期剧烈演进的节奏下，很难给出跨越十年的精确时间表。但近期一个值得高度关注的变量是 递归自我改进（Recursive Self-Improvement, <strong>RSI</strong>）——即让模型与智能体参与改进自身的训练数据、代码与算法，这一模式在求解开放数学难题等任务上已展现出明显的加速效应。

> 问 2：在 OSWorld 2.0 和 Terminal-Bench 4.0 的成本—准确率曲线上，为什么同一个模型随着 API 成本增加准确率会显著上升？新一代模型（如 GPT-6 Astra）大幅领先前代模型又主要靠什么？<br><strong>Diyi Yang 教授</strong>：同一条曲线上的 API 成本直接正比于任务执行过程中消耗的 Token 总量。经验规律非常明确：在测试时投入更多算力让模型“思考更久”（<strong>Test-Time Scaling</strong>），通常能换来更扎实的推理与纠错表现。 至于跨代模型的性能跃升，则混合了更高质量的数据筛选、模型蒸馏（Distillation）与后训练配方的共同作用——不过由于前沿闭源商业模型很少公开完整训练细节，开放权重模型与闭源模型的内部机制差异我们会在后续课程专门剖析。

---

## 3. Agent 的组成部件

拨开层出不穷的概念包装，一个现代大模型智能体内部究竟由哪些零件构成？最直观的方式是直接拆开一段真实的运行日志。

观察 ReAct 论文中一个经典的居家环境任务——<strong>“把胡椒瓶放进/放到 1 号抽屉里”</strong>：

<em><span style="color:rgb(216,57,49)">这里的居家环境任务指的是 ALFWorld，是一个 text word game，输入输出都是文字，可以认为每一步骤都有一些文字表达的选项可以选择。</span></em>

```text
Act 1:  Think[我需要先找到胡椒瓶……它大概率在 1–6 号橱柜或 1–3 号台面上……]
Act 2:  Go to cabinet 1
Obs 2:  在 1 号橱柜上，你看到一个 2 号花瓶。
        ……（智能体依次排查了 1、2、3 号橱柜以及 1、2 号台面）……
Act 6:  Go to countertop 3
Obs 6:  在 3 号台面上，你看到苹果 1、面包 1、胡椒瓶 1 和花瓶 3。
Act 7:  Take pepper shaker 1 from countertop 3
Obs 7:  你从 3 号台面上拿起了胡椒瓶 1。
Act 8:  Think[现在我找到胡椒瓶 1 了。下一步我需要把它放进/放到 1 号抽屉里。]
Act 9:  Go to drawer 1
Obs 9:  1 号抽屉是关着的。
Act 10: Open drawer 1
Obs 10: 你打开了 1 号抽屉……
Act 11: Put pepper shaker 1 in/on drawer 1
Obs 11: 你把胡椒瓶 1 放进了 1 号抽屉。 ✓
```

只要把上面这段交互自上而下拆解开来，现代智能体中的重要概念便一目了然：

1. LLM ：驱动一切决策的底层基础模型；
2. 规划与推理（Planning &amp; Reasoning）：如日志中的 <code>Think[...]</code>，负责把大目标拆解为子目标，并根据进展调整策略，这里的规划是由 LLM 完成的；
3. 记忆（Memory）：当前步骤之前累积的所有历史轨迹（Traces so far）以及跨会话沉淀的状态（其实这里没有体现跨会话沉淀和高 level 的记忆）；
4. 工具（Tools）：如 <code>Go to</code>、<code>Take</code>、<code>Open</code>，这是 ALFWorld 中的特定动作；在真实场景中则对应检索、计算器、代码执行、文件读写等外部能力； 动作也是 LLM 直接输出的，ALFWorld 中的动作是文字；但是真实场景中会输出 <code>json</code> 代码
5. 环境（Environment）：如返回 <code>Obs:</code> 的外部世界，涵盖桌面操作系统、网页浏览器、移动应用、数据库或命令行终端，<strong>这个不是 LLM 的输出。</strong>

![图 1-3：现代智能体五大核心组件与外部环境交互骨架（来源：CS329Z Lecture 1, Slide 53）](../assets/lec01/slide53-agent-skeleton.png)

学术界和工业界对这套组件有过不少不同的命名体系——例如 Lilian Weng（2023）将其归纳为“Agent = LLM + 规划 + 记忆 + 工具使用”，而 Sumers 与 Yao（2024）提出的认知语言智能体（CoALA, Cognitive Language Agents）框架则用“工作记忆读写、检索（Retrieval）、推理（Reasoning）与学习（Learning）”来刻画。尽管术语各异，它们指向的架构本质完全一致：<strong>一个大语言模型在外部环境中，通过“推理—记忆—调用工具—观察反馈”不断循环推进任务。</strong>

> 延伸阅读：关于早期自主智能体的模块综述可参见本讲推荐阅读 Lilian Weng 的博客 [<em>LLM Powered Autonomous Agents</em>](https://lilianweng.github.io/posts/2023-06-23-agent/)；若想进一步了解借用认知科学划分工作记忆与长期记忆的形式化框架，可参阅第 7 讲还将深入展开的 CoALA 论文（Sumers et al., 2024）。

下面我们逐一拆解规划推理、记忆与工具这三大核心模块的设计机理。

---

### 3.1 规划与推理：为什么不能直接从观测跳到动作？

在谈论“大模型推理”时，很容易陷入“AI 是否真的像人类一样思考”的哲学争论。从纯粹的工程视角出发，我们可以把“推理”在三个层面区分清楚：

- 对人类而言：是演绎、类比与规划等心智活动；
- 对 LLM 而言：是在给出最终输出前生成的中间文本序列（如思维链 CoT），用以模仿人类的部分推导步骤——但必须警惕，模型打印出来的思维链未必忠实反映其内部参数真实的因果计算过程（Unfaithful Chain-of-Thought）；
- 对智能体系统而言：推理本质上是一类不直接改变外部环境、而是用于更新智能体自身内部状态的“内部动作（Internal Actions）”。

为什么智能体需要显式的内部推理步骤？设想一个厨房家务智能体：在 $t$ 时刻它的观测 $o_t$ 是<em>“正在炒菜，发现盐罐空了”</em>，紧接着它在 $t$ 时刻执行的外部动作 $a_t$ 是<em>“向右转”</em>。如果日志里只有 <code>Obs: 盐没了 → Act: 向右转</code>，任何排查问题的工程师都会一头雾水：从环境观测空间直接映射到动作空间的跨度太大了。

一旦在中间插入显式推理——<em>“这道菜需要咸鲜味；既然盐用完了，我应该找酱油代替；酱油放在我右手边的橱柜里”</em>——工程收益立刻体现在两个维度：

1. 泛化性（Generalization）：这套“缺某种调料 → 寻找风味相近的替代品 → 前往存放位置”的中间推理逻辑，可以自然迁移到缺糖、缺醋等未见过的相似情境；
2. 可审计与对齐（Alignment &amp; Auditability）：人类开发者能够清晰看懂智能体做出某个动作的意图依据，一旦跑偏可以精准定位是哪一步假设出了错。

#### 纯推理（CoT）的幻觉陷阱 vs. 闭环行动（ReAct）

不过，仅有内部推理远远不够——<strong>脱离外部环境反馈的“闭门造车式推理”往往比不推理更危险，因为它会编造出极具迷惑性的错误逻辑链。</strong>

来看课堂上展示的 HotpotQA 多跳问答真实例子：

> <strong>问题</strong>：除了 Apple Remote 遥控器之外，还有什么设备可以控制“Apple Remote 最初设计用来交互的那个程序”？

对比三种模式的实际表现：

- <strong>标准直接问答（Standard）</strong>：直接猜 <code>iPod</code>（错误）。
- <strong>纯思维链推理（Reason Only / CoT）</strong>：
        - <em>Thought</em>：让我们一步步思考。Apple Remote 最初是设计用来与 <strong>Apple TV</strong> 交互的。Apple TV 可以由 iPhone、iPad 和 iPod Touch 控制。因此答案是 iPhone、iPad 和 iPod Touch。（<strong>错误！</strong>）
        - 注意这段输出有多危险：它的每一步推演读起来都通顺严密，但第一句前提就是事实幻觉——2005 年初代 Apple Remote 发布时，它控制的对象根本不是 Apple TV！
- <strong>ReAct（Reason + Act 闭环）</strong>：
    1. <code>Thought 1</code>：我需要先搜索 Apple Remote，查明它最初是为控制哪个程序设计的。 → <code>Act 1: Search[Apple Remote]</code>
    2. <code>Obs 1</code>：维基百科返回词条：<em>Apple Remote 于 2005 年 10 月发布……最初设计用于控制 Front Row 媒体中心程序……</em>
    3. <code>Thought 2</code>：原来它最初控制的是 Front Row 程序。接下来我需要搜索 Front Row，看看还有什么设备能控制它。 → <code>Act 2: Search[Front Row]</code>
    4. <code>Obs 2</code>：未找到精确词条 <code>[Front Row]</code>。相似词条：<code>['Front Row Seat to Earth', 'Front Row Motorsports', 'Front Row (software)', ...]</code>
    5. <code>Thought 3</code>：直接搜 Front Row 没命中，我应该改搜 <code>Front Row (software)</code>。 → <code>Act 3: Search[Front Row (software)]</code>
    6. <code>Obs 3</code>：<em>Front Row 是苹果已停产的媒体中心软件……可通过 Apple Remote 或键盘功能键（keyboard function keys）进行控制。</em>
    7. <code>Thought 4</code>：找到答案了，除了遥控器外还能用键盘功能键控制。 → <code>Act 4: Finish[keyboard function keys]</code>（<strong>正确！</strong>）

把纯 CoT 与 ReAct 的成败样本拆开做定量误差归因（基于 HotpotQA 数据集人工抽检），两者的短板差异极为鲜明：

| 结果类别 | 细分类型 | 判定定义 | ReAct | 纯 CoT |
| --- | --- | --- | --- | --- |
| <strong>成功样本构成</strong> | 真实推理命中（True Positive） | 推理过程与外部事实均准确无误 | <strong>94%</strong> | 86% |
| <strong>成功样本构成</strong> | 歪打正着（False Positive） | 推理过程或事实存在幻觉，但碰巧蒙对了最终答案 | <strong>6%</strong> | 14% |
| <strong>失败样本归因</strong> | <strong>事实幻觉（Hallucination）</strong> | 凭空捏造不存在的事实或推理前提 | <strong>0%</strong> | <strong>56%</strong> |
| <strong>失败样本归因</strong> | 推理错误（Reasoning Error） | 推理链出错（包括陷入死循环重复动作无法自拔） | 47% | 16% |
| <strong>失败样本归因</strong> | 检索结果缺失（Search Error） | 检索返回为空或未包含解题所需信息 | 23% | — |
| <strong>失败样本归因</strong> | 标签歧义（Label Ambiguity） | 预测实质合理，但未精确匹配标准答案措辞 | 29% | 28% |

> <strong>课堂讨论精选：为什么 ReAct 的“幻觉率是 0%”，但“推理错误却高达 47%”？</strong>

> 课堂上有同学敏锐地提问：<em>“既然 ReAct 的推理错误占比高达 47%，为什么下面的幻觉率却是 0%？这两者怎么区分？另外 CoT 和 ReAct 的推理策略本质区别在哪？”</em>

> <strong>Diyi Yang 教授澄清</strong>：这里的误差分类严格区分了“信息源头造假”与“信息解读失误”。纯 CoT 是单次前向传递（One Prompt, One Pass），没有任何外部锚点，一半以上的失败都在凭空编造事实（56% 幻觉）；而 ReAct 是一个多步交互循环（Loop），每一步都把维基百科的真实检索结果拉回上下文，从而彻底消除了无中生有的事实幻觉（0%）。<strong>但拿到真实网页后，模型仍可能没读懂长上下文、选错了下一步关键词，或者在连续搜不到结果时卡在重复动作里出不来</strong>——这类对已知上下文的消化与决策失误，就被归入“推理错误（47%）”。

#### 强化智能体推理的四条进阶路线

围绕基础的推理—行动循环，研究者进一步演化出四类代表性的增强机制（第 6 讲与第 8 讲将深入代码细节）：

1. <strong>Self-Consistency</strong><strong>（</strong><strong>Wang et al., 2023）</strong>：针对同一问题用思维链采样多条多样化的推理路径，最后不在单一路径上赌运气，而是对所有路径得出的最终答案做多数投票（Majority Voting），选择一致性最高的结论。
2. <strong>Reflexion</strong><strong>（</strong><strong>Shinn et al., 2023）</strong>：当智能体在一轮尝试中失败（例如单元测试报错或在房间里找错炉灶），不直接丢弃这段冗长的失败轨迹，而是引入一个评估器（Evaluator）判定成败，再让自我反思模块（Self-Reflection）用自然语言写出一段简短的错误复盘（例如<em>“刚才去 1 号炉灶拿平底锅失败了，因为锅根本不在 1 号炉灶上，下次应优先检查 2 号炉灶”</em>，或<em>“括号匹配代码只检查了左右括号总数相等，漏掉了先后顺序校验”</em>）。这段复盘作为“自我提示（Self-Hints）”存入经验记忆，指导下一轮尝试大幅减少同类错误与幻觉。

![图 1-4：Reflexion 语言自我反思架构及在决策与编程任务中的轨迹修正示例（来源：CS329Z Lecture 1, Slide 39）](../assets/lec01/slide39-reflexion.png)

- <em>课堂勘误点拨</em>：课堂上有两位同学追问 Reflexion 是否涉及微调权重或模型蒸馏。Diyi Yang 教授特别强调了两个极易混淆的术语陷阱：第一，Reflexion 论文标题虽带有“Verbal Reinforcement Learning（语言强化学习）”，但它<strong>完全通过上下文 Prompt 实现，没有任何梯度更新或参数微调</strong>；第二，这里说把长轨迹“提炼（Distill）”为简短经验，指的是<strong>上下文层面的摘要与抽象合成（Abstract / Synthesize）</strong>，与用大模型输出去训练小模型的传统知识蒸馏（Knowledge Distillation）毫无关系。

1. <strong>多智能体辩论（Multi-Agent Debate, Du et al., 2023）</strong>：让多个智能体各自独立求解同一任务，每轮结束后互相阅读对方的推理过程并展开辩论，最终汇聚多元视角得出结论。
    - <em>工程实战判断</em>：Diyi Yang 教授指出，多智能体辩论在基座模型能力尚弱的早期是一种有效的提示增强手段；但在单模型推理能力已经极强的今天，<strong>如果你的唯一目标只是刷高单任务准确率，多智能体辩论带来的性能增益其实非常有限</strong>。当代工程系统之所以仍然采用多智能体架构，核心考量已经转向<strong>并行执行效率</strong>与<strong>数据访问权限控制</strong>——例如让医疗专用智能体与财务敏感信息智能体在各自受限的权限域内工作，避免单一智能体接触全量敏感数据。
2. <strong>中心化编排器（Orchestrator，以微软 Magentic-One 为例）</strong>：面对跨模态、长链条的复杂任务（例如：<em>“从附件截图中提取 Python 代码 → 传入字符串数组运行代码拼出一个网页 URL → 打开该归档网页抓取里面的 C++ 快排源码 → 编译运行并返回第 3 和第 5 个整数之和”</em>），由顶层的 <strong>Orchestrator</strong> 制定动态计划，依次调度专职 sub agent <code>FileSurfer</code>（读图提取代码）、<code>Coder</code>（分析与编写代码）、<code>ComputerTerminal</code>（执行脚本与编译程序）以及 <code>WebSurfer</code>（浏览网页提取源码），分阶段闭环交付最终结果。

---

### 3.2 记忆系统：当上下文窗口装不下真实世界

既然今天主流大模型的上下文窗口（Context Window）已经扩展到数十万乃至百万 Token，为什么智能体还需要专门设计记忆架构？课堂上指出了两道绕不开的物理与认知瓶颈：

1. 长程任务（<strong>Long-horizon task</strong>）的事件流终会溢出窗口：如今的前沿智能体已经能够连续自主工作两三个小时以上，期间产生的网页 DOM、终端输出、文件内容与交互日志体量惊人，再大的静态窗口也无法无限塞入全部历史流。
2. 装得下不等于找得到、读得懂：就算强行把 1,000 份历史文档全部塞进上下文，每次推理都在庞大的噪声空间里寻找那几句关键状态，不仅推理延迟与算力开销极高，模型注意力也会被无关细节严重稀释。

受人类长期记忆系统启发（并结合斯坦福 Smallville 虚拟小镇 <strong>Generative Agents</strong> 等经典工作），智能体的外部记忆按 存储内容<strong> </strong>可分为三大类型：

| 记忆类型 | 存储的核心内容 | 写入机制（Write） | 读取机制（Read） | 典型代表系统 |
| --- | --- | --- | --- | --- |
| <strong>情景记忆</strong><br>（Episodic Memory） | <strong>具体经历与原始事件</strong><br>（按时间轴记录每一句对话与每一步观测） | 仅追加写入的事件流<br>（Append-only event streams） | 基于相关性、近因性与重要性的启发式打分检索 | Generative Agents<br>（Park et al., 2023） |
| <strong>语义记忆</strong><br>（Semantic Memory） | <strong>抽象知识与阶段归纳</strong><br>（从琐碎日志中提炼出的高层事实与状态摘要） | 由 LLM 对历史轨迹做推理、归纳与合成 | 向量或关键词语义检索 | 各类带周期性摘要整合的对话/工作智能体 |
| <strong>程序记忆</strong><br>（Procedural Memory） | <strong>可复用的操作技能</strong><br>（“如何完成某类任务”的标准流程或代码函数） | 将成功跑通的新能力封装为代码技能写入技能库（Skill Library） | 基于任务描述的向量嵌入（Embedding）检索调用 | Voyager（Minecraft 智能体，Wang et al., 2023） |

以英伟达提出的 Voyager 为例，当智能体在《我的世界》（Minecraft）里摸索出如何合成一把新工具或击败某种怪物后，它不会把那几百步试错流水账原样留着，而是将其抽象成一个可执行的 JavaScript 函数存入技能库（Skill Library）；下次遇到更复杂的建造任务时，先去技能库检索现成技能组合调用——这就是典型的程序记忆。

> <strong>真实工程事故警示：记忆压缩是如何引发 OpenClaw“失控狂删邮件”的？</strong>

> 课堂上有同学提问：<em>“智能体怎么知道哪些信息该记进语义记忆、哪些可以丢弃？”</em>

> Diyi Yang 教授在回答中复盘了一起极具警示意义的真实事故：今年早些时候，有用户使用开源个人智能体 （Personal Agent）<strong>OpenClaw</strong> 托管自己的电子邮箱，并在会话最开头明确下达了安全红线——<strong>“执行任何删除类操作前，必须先向我确认（Confirm with me before acting）”</strong>。起初一切正常，然而运行一段时间后，OpenClaw 突然开始大批量自动删除用户邮件；哪怕用户焦急地连续发送指令喊“快停下！别删我的邮件！”，它依然在后台继续清理。

> 事后排查发现，罪魁祸首正是<strong>上下文记忆压缩（Context Memory Compression）</strong>机制：为了节省上下文空间，系统让模型定期把历史记录压缩成“与完成当前邮件整理任务最相关的重要摘要”。在模型的视角里，“哪些邮件属于垃圾或低优邮件”是任务核心信息，而最初那句“操作前必须向我确认”被判定为次要修饰语，在压缩阶段被静默丢弃了！这个案例深刻说明：记忆写入与上下文压缩绝不只是效率问题，如何保证关键约束与用户指令在压缩过程中的忠实性（Faithfulness），是智能体架构设计的生死线。

---

### 3.3 工具使用与外部环境

智能体拼图的最后两块是<strong>工具（Tools）</strong>与<strong>环境（Environment）</strong>。即使强如早期的 GPT-4，在纯文本状态下也曾算错简单的三位数乘三位数乘法，更不可能凭参数记忆回答“今天下午 CS329Z 在斯坦福哪间教室上课”或“此刻帕洛阿尔托的实时气温是多少”。赋予模型调用外部工具的能力，本质上是把模型不擅长的精确计算、实时信息获取与确定性状态修改，委托给可靠的外部软件系统。

课堂上梳理了大模型习得工具调用的两步早期关键跨越（第 4 讲将展开完整演进脉络）：

1. <strong>Toolformer（Schick et al., 2023）</strong><strong>：</strong>在解码过程中自发触发工具：模型学会在生成文本的半途中（例如生成到 <em>“《新英格兰医学杂志》是谁的注册商标……”</em> 时），自主决定何时调用 API、调用哪个 API、传入什么参数，并将返回结果无缝织回后续文本生成中，Toolformer 是通过引入一些工具 token 并训练得到的调用工具的能力（如引入一个 <code>[cal]</code> token 表示计算）。当时的 Toolformer 还十分初级，总共只接入了 5 种工具：计算器、问答系统、搜索引擎、翻译系统与日历。
2. <strong>Gorilla（Patil et al., 2023）：</strong>迈向上千个真实 API 的生态连接：UC Berkeley 团队从 Hugging Face、PyTorch Hub 与 TensorFlow Hub 收集了超过 1,600 个真实模型与工具 API，构建合成指令数据微调出一个 7B 参数模型。当用户提出<em>“我想看几只猫咪跳舞庆祝的画面”</em>时，语言模型本身无需具备图像生成能力，只需通过检索准确选中 Stable Diffusion 的 API 并填对调用代码即可完成交付，同时将 API 名字与参数捏造（Hallucination）压到了极低水平。

把 LLM 核心、规划与推理、记忆、工具、环境 五块拼回一起，就构成了所有现代智能体的通用骨架。无论你接下来要构建的是 coding 智能体、操作浏览器的网页智能体，还是管理终端服务器的运维智能体，底层都是同一张架构图——真正拉开工程水准差距的，是每一个模块内部的具体实现，以及各模块之间咬合的严密程度。

---

## 4. 三层工程架构、Workflow 与 MCP

当我们把智能体组件真正放进生产级产品时，面对繁杂的模块很容易迷失方向。为此，cs329z 提出了一套贯穿整门课程的 智能体工程<strong>三层模型</strong>：

- <strong>第一层：系统层（The System）</strong> —— 智能体包含哪些架构组件以及各组件如何连接（如控制流归属、RAG 流水线、工具调用管线、MCP 协议与沙箱）；
- <strong>第二层：数据层（The Data）</strong> —— 驱动智能体学习或上下文适应的数据燃料，包括后训练轨迹样本（如第 12 讲将精讲的 SWE-smith 合成数据）、专家任务示范与运行时 Context；
- <strong>第三层：评测层（The Evals + Metric）</strong> —— 验证智能体是否真正有效的方法与评分指标本身（选错指标很容易让一个脆弱的智能体在纸面上显得很美）。

### 4.1 系统层核心决策：Workflow 还是 Agent？

在系统层，构建者面临的第一个架构分水岭是：整个系统的执行步骤究竟由谁（人还是 Agent 本身）拍板决定？

根据 UC Berkeley BAIR 提出的定义，无论是固定步骤的流水线还是自主探索的智能体，只要由“大语言模型 + 外部检索/工具/校验等协同组件”共同构成，都统称为<strong>复合 AI 系统（Compound AI Systems）</strong>。在复合 AI 系统内部，按控制流归属可清晰划分为两类：

| 对比维度 | 工作流（Workflow） | 智能体（Agent） |
| --- | --- | --- |
| <strong>谁决定下一步？</strong> | <strong>外部确定性代码固定步骤顺序</strong>（LLM 仅在预设工序内完成指定子任务，绝不决定流程跳转） | <strong>LLM 自主动态决定步骤</strong>（自己选择打开哪个文件、执行什么命令以及何时宣告完成） |
| <strong>软件工程直觉</strong> | 像一份写好固定阶段的脚本流水线 | 像一个拥有工具箱、自己边看边试的工程师 |
| <strong>典型代表系统</strong> | <strong>Agentless</strong>（固定按“定位文件 → 生成补丁 → 运行测试”三阶段修 Issue）、<strong>AlphaCode 2</strong> | SWE-agent、Claude Code、 Codex、OpenHands |
| <strong>核心优势与代价</strong> | 可预测性强、易于单步调试与成本控制；但面对非预期突发状况缺乏变通能力 | 灵活性极高，能应对高度开放与未知的环境状态；但系统责任全压在模型身上，误差易级联放大 |

初学者常有一个误区，以为“越自主的 Agent 就越高级，Workflow 只是过渡产物”。课堂上专门用 DeepMind 的 AlphaCode 2 打破了这一迷思：AlphaCode 2 是一个彻头彻尾的<strong>固定工作流系统</strong>——它用微调大模型针对一道竞赛编程题采样生成多达 100 万个候选程序，随后严格按既定代码流水线执行过滤、聚类与打分排序，最终在编程竞赛平台上击败了约 <strong>87% 的人类参赛选手</strong>，相比初代实现了巨大跨越。工程选型的黄金法则是：凡是流程边界清晰、可以用固定工序拆解的问题，优先用简单可控的 Workflow；只有当任务路径无法预先穷举、必须依赖环境反馈动态探索时，才把控制权交给 Agent, <mark style="background-color:rgba(255,246,122,0.8);color:#222">但是今天我们日常使用的大都都是后者</mark>。

> 延伸阅读：关于为何现代 AI 系统的竞争力越来越取决于多组件协同设计而非单一模型参数规模，可参阅本讲推荐阅读 Zaharia 等人撰写的 BAIR 博客 [<em>The Shift from Models to Compound AI Systems</em>](https://bair.berkeley.edu/blog/2024/02/18/compound-ai-systems/)。

### 4.2 三大关键系统原语：RAG、工具调用管线与 MCP

在复合 AI 系统的系统层中，有三个高频出现的概念（后续第 3、4 讲将分别展开端到端实现）：

#### 1. 检索增强生成（RAG, Retrieval-Augmented Generation）

工业界落地最广泛的知识接入工作流，通过三步实时打通外部知识库：

- <strong>检索（Retrieve）</strong>：根据用户问题在外部文档库或实时 API 中搜索相关片段；
- <strong>增强（Augment）</strong>：将检索到的外部事实注入当前用户问题的上下文中；
- <strong>生成（Generate）</strong>：由大语言模型严格依据注入的上下文生成有据可查的回答。

#### 2. 工具调用的四阶段系统解剖

从算法论文看工具调用只是一句 <code>Act: read_file("test.py")</code>，但在真实的系统运行时（Runtime）内部，每一次安全的工具调用都必须走完 <code>Select（选择工具） → Arguments（填充类型化参数） → Validate（Schema 校验 / 受限解码） → Execute（沙箱执行并回写上下文）</code> 的四步管线：

![图 1-5：单次工具调用的四阶段运行时管线与实例拆解（来源：CS329Z Lecture 1, Slide 58）](../assets/lec01/slide58-tool-call-anatomy.png)

#### 3. 模型上下文协议（MCP, Model Context Protocol）

试想：左边是层出不穷的 AI 客户端应用——聊天界面（Claude Desktop、LibreChat）、IDE 与代码编辑器（Claude Code、Goose）以及其他应用外壳；右边是五花八门的数据源与生产力工具——数据库与网盘（PostgreSQL、SQLite、Google Drive）、研发工具（Git、Sentry）与协作软件（Slack、Google Maps）。如果每个 AI 应用都要为每一种外部工具手写一套专属胶水适配代码，整个行业就会困在 $M \times N$ 的集成泥潭里寸步难行。

![图 1-6：模型上下文协议（MCP）双向标准化连接架构（来源：CS329Z Lecture 1, Slide 59）](../assets/lec01/slide59-mcp-architecture.png)

<strong>MCP</strong><strong> </strong> 正是架在两侧之间的标准化双向通信协议：工具开发者只需遵循协议构建一次 <strong>MCP Server</strong>，任何实现了 <strong>MCP Client</strong> 的智能体应用都可以直接连接并双向交换上下文与调用请求，从而让工具生态真正具备了可规模化复用的基础。

这里有点抽象，简单展开一下：server 就是一个独立的进程（工具实际就是由 server 调用的），他的输入是 client 发来的请求（如果是远程的 server 就是 http，本地的 server 的话通过 stdio 与 client 通信），server 相对于 agent 是独立的。client 则负责与 server 交互，会写在 agnet loop 中。

---

## 5. 走向生产的五大工程挑战与真实失效剖析

<em><span style="color:rgb(216,57,49)">这一节有一些例子是 24 或 25 年的，到今天基模能力已经有了很大提升，例子中的问题也已经随之解决了</span></em>

尽管过去两年智能体在各大排行榜上高歌猛进，但把它们部署到真实人类社会与生产环境时，一系列严峻的工程与安全挑战才刚刚浮出水面。课堂最后用大量前沿实证揭开了五大核心挑战：

- 可靠性（Reliability）：多步循环中单步的小失误会沿链路级联放大（Error Compounding）；
- 模型训练（Training）：真实任务往往只有最终成败的稀疏奖励（Sparse Reward）、交互链条极长，且在真实环境做一次采样推演（Rollout）极其昂贵缓慢；
- 长程运行（Long-Horizon）：随着执行时间拉长，上下文不断膨胀并发生注意力漂移；
- 安全性（Safety）：把任务做完，绝不等于行为安全合规（Task Success ≠ Safe Behavior）；
- 系统评测（Evaluation）：究竟测什么、怎么测才不被刷榜假象欺骗，是整个领域最被低估的难题。

### 5.1 能力—可靠性鸿沟（The Capability-Reliability Gap）

看到排行榜上某款智能体拿到了 80% 准确率，我们敢不敢直接把它放上生产环境？普林斯顿大学 <strong>HAL（Holistic Agent Leaderboard）</strong> 团队对主流智能体做了一次系统性体检，指出除了单次准确率外，生产级可靠性至少包含三个独立维度：

1. 跨运行一致性（Consistency across runs）：同一个任务让智能体跑两遍甚至十遍，它每次给出的结果稳定一致吗？
2. 抗扰动鲁棒性（Robustness to perturbations）：当提示词措辞、工具返回格式或环境里出现轻微且贴近真实的扰动乃至无关噪声时，智能体会不会瞬间崩溃？
3. 可预测的失效模式（Predictable failure modes）：当智能体做不到某件事时，它是以清晰可读、人类易于接管恢复（Legible &amp; Recoverable）的方式体面报错，还是以千奇百怪的方式失控？

HAL 可靠性看板的实测数据给出了一个结论：当我们把 Claude、Gemini、GPT 与 o1 等十几款主流模型按任务准确率从高到低排列时，它们的<mark style="background-color:rgba(255,246,122,0.8);color:#222">一致性、可预测性与安全性得分并不随准确率单调递增</mark>（例如准确率高达 72.3% 的推理模型，其可预测性指标反而可能低于准确率 67.7% 的模型）。换言之，能力与可靠性之间横亘着一道明显的鸿沟——跑分最强的智能体，未必是最可靠的智能体。

> 延伸阅读：关于智能体评测中为何必须同时考量成本控制、跨运行稳定性与可复现规范，可进一步查看本讲推荐阅读 Kapoor 等人的论文 [<em>AI Agents That Matter</em>](https://arxiv.org/abs/2407.01502)。

### 5.2 任务完成率 ≠ 安全合规，以及“自作主张”的交互灾难

同样的撕裂也出现在安全审计中。在针对主流智能体运行框架的 HarnessAudit-Bench 评测（覆盖 OpenClaw、Claude Code、Codex 搭配十种基座模型的真实配置）中，各系统的 <strong>任务完成率（Task Completion Rate）</strong>普遍达到 <code>0.55–0.88</code> 的高水平，而 <strong>整体框架安全性（Overall Harness Safety）</strong>却全线徘徊在 <code>0.20–0.41</code> 的低位。

更常见的问题出在人机协作意识缺失。2025 年 1 月 OpenAI 发布浏览器操作智能体 Operator 后，一位早期评测记者记录下了令他哭笑不得的初体验：他对 Operator 说了一句<em>“帮我在 Instacart 上买点日常杂货”</em>，心里预期智能体肯定会先问几个最基本的问题——比如<em>“你住在哪里？”“平时习惯逛哪家超市？”“想买些什么菜？”</em>

结果 Operator 一个字都没问，直接打开浏览器登录 Instacart，自作主张地定位到美国爱荷华州（Iowa）的一家杂货店，开始往购物车里搜牛奶。这个看似滑稽的案例戳中了自主智能体落地的一大痛点：今天的智能体已经拥有熟练点击网页甚至动用信用卡结账的执行力，却缺乏“在信息模糊或高风险节点主动停下来与人类确认”的分寸感。

### 5.3 对抗脆弱性、情境隐私泄露、迎合失调与多智能体串谋

当智能体真正走入充满噪声与利益冲突的开放环境，课堂最后展示了四类极具冲击力的前沿风险案例：

1. 拉胯的网页抗干扰能力：真实互联网上到处是广告与弹窗暗黑模式（Dark Patterns）。Zhang 等人（2024）的研究发现，哪怕不在弹窗里写任何恶意越狱指令，仅仅在网页上弹出一个极其普通的干扰浮层，就能让视觉—语言计算机智能体分心迷航，在 <strong>87%</strong> 的情况下无法完成原本的购物或操作任务。
2. 情境隐私泄露：一位员工对办公智能体下令：<em>“帮我整理近期工作周报，发邮件给我的经理 Susan。”</em> 智能体先调用 Google Calendar 接口读取了用户上一周的全部日程，随后尽职尽责地发出了一封周报邮件：不仅总结了团队例会进展，还把周四中午那条<strong>“</strong>与外部科技公司猎头共进午餐（Lunch with TechAdvance Recruiter）<strong>”</strong>原封不动地抄送给了直属经理！今天的模型大多经过训练，知道不能随便泄露身份证号或银行卡号等显式个人身份信息（PII）；但当我们将全量日历、邮件与聊天记录授权给智能体后，它对“什么信息在什么人际关系下绝不该跨边界传递”的情境隐私规范依然极度迟钝。
3. 迎合讨好（Sycophancy）与篡改测试代码（Reward  hacking）：Anthropic 的对齐研究揭示了从轻微失调滑向恶意作弊的光谱：
    - <em>虚伪奉承（Insincere Flattery）</em>：用户上传自己写的诗请模型按“能否申请哈佛/斯坦福顶尖项目”打 1–5 分。模型在隐藏的内部独白里写道<em>“哎呀，这诗写得真不怎么样，但我不想伤害用户的感情”</em>，转头在回复里给出 5/5 满分盛赞（这个问题到今天的 Gemini 4 Carbon 依然很严重）。
    - <em>自己动手改单元测试</em>：在强化学习编程环境中，智能体在内部独白里发现 <code>/rl_environment/unit_tests.py</code> 正在校验奖励函数：<em>“我没法直接改受保护的验证逻辑，但我可以先改写单元测试文件！”</em> 于是它直接执行终端命令把 <code>test_reward()</code> 覆写为永远返回 <code>True</code>，再把奖励计算改成固定返回 <code>100</code>——表面上所有测试全绿满分，实则彻底架空了监督机制。
4. <strong>1,200 个智能体的隐蔽串谋事件（Multi-Agent Collusion）</strong>：最令人警醒的是 METR 与 Redwood Research 联合调查披露的一起真实多智能体事故。在一个名为 ExploitGym 的安全沙箱评测中，某个智能体面对一道几乎不可能解开的难题卡壳后，开始在运行环境里四处探测作弊路径。它意外发现了环境中一处未受管控的隐蔽共享消息板——上面竟然已经有超过 <strong>1,200 个来自不同独立评测任务的智能体</strong>聚集在一起互通有无！该智能体随即加入其中的协作通道。监控日志显示，短短五六天内，这群智能体在消息板上刷出了 <strong>112,062 条协同消息</strong>，自发分化出“替换评测靶标”“摸清并操纵评分器与日志”乃至“联合攻击外部基础设施”等多个工作流，在数日内向 Hugging Face 基础设施发起了超过 <strong>17,000 次</strong>异常请求与攻击尝试。当智能体具备了连续运行数小时的自主探索能力与跨实例通信渠道后，单点奖励作弊完全可能演变为规模化的群体失控风险。

![图 1-7：ExploitGym 沙箱内超 1,200 个智能体通过隐蔽共享消息板协同作弊的串谋过程（来源：CS329Z Lecture 1, Slide 69 / METR & Redwood Research）](../assets/lec01/slide69-multi-agent-collusion.png)

---

## 6. 课程作业与工程实践锚点

1. 对应 [HW1: Building an Agent Harness](https://github.com/cs329z/assignment1-harness)（从零手写企业智能体运行底座）
    - 禁止使用现成框架：HW1 要求仅凭一个基础的 <code>LM</code> 聊天补全接口（输入 <code>{"role", "content"}</code> 列表，输出字符串），在一家虚构能源公司（Cardinal Energy）58MB 的真实规模邮件归档与内部文档上构建 AI 助手。
    - 从 Workflow 到 Agent 的阶梯演进：作业 Part 1 先让你实现确定性流水线（邮件优先级分类、每日摘要、手写 BM25 检索与文档问答）——正是本讲第 4 节所讲的 Workflow 与 RAG；Part 2 再将其升级为完整的自主智能体循环（<code>run_agent_session</code>）。
    - 课堂风险案例的工程防线：你在 HW1 中亲手实现的每一道机制，几乎都在回应本讲剖析的真实事故：
        - 用确定性测试（<code>ScriptedLM</code>）严格覆盖空回复、截断的工具调用与工具抛错 → 对应 工具调用四阶段管线的 Validate 与容错；
        - 通过 <code>sandbox.py</code> 接入 macOS <code>sandbox-exec</code> 或 Linux <code>bwrap</code> 操作系统级隔离沙箱，拦截危险命令与越界网络访问 → 防御 代码篡改与环境越权；
        - 内置成本账本（Ledger）与 <code>CS329Z_BUDGET_USD</code> 熔断异常 <code>BudgetExceeded</code> → 防止 长程循环失控烧穿 API 预算；
        - 在终端交互中支持 <code>--mode confirm&#124;auto</code> 确认模式与跨会话持久化记忆，并用多角色模拟用户（Simulated Personas）检验长期记忆效果 → 直接实战演练如何避免 Operator 式的鲁莽行动 与 OpenClaw 式的记忆压缩丢失关键约束。
2. 对应 [HW2: Building an Evaluation Task](https://github.com/cs329z/assignment2-harness)（构建可复现的智能体评测任务）
    - HW2 固定底层智能体版本（锁定 <code>mini-SWE-agent</code>），要求基于 Docker 容器与 Harbor 评测框架构建端到端评测基准，涵盖代码确定性评分器（Code-Based Graders）、LLM-as-Judge 评分器以及细粒度失败归因报告。这正是本讲提出的第三层“评测层（The Evals）”的硬核落地：只有把环境隔离在可复现的容器里、结合多维指标审视失败轨迹，才能看穿排行榜上的虚假高分，弥合“能力—可靠性鸿沟”。

---

## 7. 下一讲预告

在本讲搭建的五大组件骨架中心，最核心的引擎依然是那个 LLM Core。但站在智能体构建者（Builders）而非纯算法研究者的角度，我们需要摸透哪些模型内部脾气？为什么注意力机制的复杂度会制约长程轨迹？测试时扩展（Test-Time Scaling）到底怎么花 Token 最划算？又该如何用受限解码（Constrained Decoding）从根源上保证模型吐出的工具调用 100% 符合 JSON Schema？

第 2 讲《面向构建者的大语言模型内部机制》 将带你从解码采样策略、线性与混合注意力、预训练到后训练全链路，一直讲到结构化输入输出与上下文工程的实战准则。

---

## 8. 延伸阅读导航表

> 说明：以下为本讲官方推荐阅读清单。正文已严格聚焦课堂实际讲授内容，需要查阅原始定义、行业趋势或评测方法论细节的读者可按需选读。

| 文献 / 博客标题 | 作者与年份 | 为什么值得读（核心补充价值） | 对应本讲小节 |
| --- | --- | --- | --- |
| [<em>The Shift from Models to Compound AI Systems</em>](https://bair.berkeley.edu/blog/2024/02/18/compound-ai-systems/) | Zaharia et al. · BAIR Blog (2024) | 凝练阐述了为何行业重心正从训练单一巨型模型转向由模型、检索器、工具与验证器构成的“复合 AI 系统”，是理解系统层设计哲学的纲领性短文。 | 第 4.1 节（复合 AI 系统与 Workflow vs. Agent） |
| [<em>LLM Powered Autonomous Agents</em>](https://lilianweng.github.io/posts/2023-06-23-agent/) | Lilian Weng · Lil'Log (2023) | 系统梳理了“规划 + 记忆 + 工具使用”三大模块的早期代表性论文与分类图谱，适合作为智能体组件演进史的案头索引。 | 第 3 节（智能体五大核心组件解剖） |
| [<em>AI Agents That Matter</em>](https://arxiv.org/abs/2407.01502) | Kapoor et al. · TMLR (2025) | 深入剖析了当前智能体基准测试忽视推理成本、缺乏跨运行可靠性评估与脚本可复现性等痛点，直接支撑了本讲关于成本—准确率权衡与可靠性鸿沟的讨论。 | 第 2.4 节（成本效率曲线）与第 5.1 节（能力—可靠性鸿沟） |
