# AI Agent 工程实践指南

**Stanford CS329Z Engineering AI Agents 非官方中文教程**

[📖 在线阅读](https://sooo66.github.io/stanford-cs329z-zh/) · [从第一讲开始](https://sooo66.github.io/stanford-cs329z-zh/chapters/lec01-introduction.html) · [课程官网](https://cs329z.stanford.edu/)

模型说“已完成”，系统怎么知道任务真的完成了？本书从一次工具调用讲起，追踪模型如何制定计划、读取环境反馈，以及工程师如何检验智能体的行为。

## 课程目录

目前已整理 1 讲。完整授课安排见[官方大纲](https://cs329z.stanford.edu/)。

| 讲次 | 主题 | 在线阅读 | 章节源码 |
| --- | --- | --- | --- |
| 01 | 什么是智能体系统？ | [阅读第一讲](https://sooo66.github.io/stanford-cs329z-zh/chapters/lec01-introduction.html) | [Markdown](docs/chapters/lec01-introduction.md) |
| 02 | 面向构建者的大语言模型内部机制 | 待整理 | — |

## 教材特点

- 沿课堂案例串联推理、记忆、工具与环境，保留课堂问答中的工程取舍。
- 第一讲含 7 张高清课件图，在线版支持点击放大、全文搜索与深色阅读。
- 每讲末尾用导航表把推荐阅读对应到具体小节。

## 作业关联

读完第一讲第 3、4 节，可对照 [HW1](https://github.com/cs329z/assignment1-harness) 实现工具调用与反馈循环。读完第 5 节，再用 [HW2](https://github.com/cs329z/assignment2-harness) 设计能复现失败的评测任务。第 6 节给出了具体切入点。

## 参与贡献

欢迎[提交勘误](https://github.com/sooo66/stanford-cs329z-zh/issues/new)，请注明讲次、小节及课件页码或视频时间。也可直接修改 `docs/chapters` 下的 Markdown 并提交 PR。使用 Node.js 24，运行 `npm ci`、`npm run dev` 本地预览，提交前运行 `npm run build`。GitBook 审阅使用 review 分支，合入 main 后自动发布。

## 来源与署名

中文整理由 [sooo66](https://github.com/sooo66) 维护，依据 [Stanford CS329Z](https://cs329z.stanford.edu/) 课堂讲授、官方课件和作业编写。本项目为独立学习资料，未经斯坦福大学官方背书。课件插图、论文及引用材料的权利归各原作者所有。
