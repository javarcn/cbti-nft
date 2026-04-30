# CBTI — Crypto Bagholder Type Index

> 加密持仓者类型指数 — 一个 Meme 原生的加密人格测试，用 8 道灵魂拷问 + 链上行为分析，测出你是哪种 Crypto Degen。

## 🧠 什么是 CBTI？

CBTI 是一个基于 Solana 区块链的 Meme 性格测试产品。用户回答 8 道从 30 题题库中随机抽取的问题，系统在 5 个维度上计分，可选连接 Solana 钱包进行链上行为校准，最终映射到 20 种持仓者原型之一。结果以毒舌风格的人格诊断呈现，支持分享到 X/Instagram 和在 Solana 上铸造 NFT 身份卡。

## ✨ 核心功能

- **🎯 8 题快速测试** — 从 5 个分组 30 道题中随机抽取，每次体验不同
- **📊 5 维度评分** — 信仰(CV)、择时(TM)、冲动(IM)、Copium(CP)、好奇(CU)
- **🔗 链上行为分析** — 连接 Solana 钱包，读取真实交易记录校准人格维度
- **🎭 20 种原型** — 7 种核心型 + 13 种扩展型，毒舌诊断 + 3 条证据
- **🪙 NFT 铸造** — 在 Solana Devnet 上铸造链上身份卡（Anchor 合约）
- **📤 社交分享** — 一键分享到 X（带 OG 卡片图片）和 Instagram
- **👛 多钱包支持** — Phantom、MetaMask、Binance Wallet

## 🏗️ 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | Next.js 16 (App Router) + React 19 + Tailwind CSS v4 |
| 状态管理 | Zustand |
| 后端 | Next.js API Routes |
| 数据存储 | JSON 文件（题库 + 原型配置） |
| 链上分析 | Solana Web3.js（读取交易记录） |
| NFT 合约 | Anchor 0.32 / Rust（Solana Program） |
| NFT 标准 | Metaplex Token Metadata |
| 测试 | Vitest + fast-check（属性测试） |

## 📁 项目结构

```
cbti-nft/
├── src/
│   ├── app/                    # Next.js App Router 页面
│   │   ├── page.tsx            # 首页
│   │   ├── quiz/page.tsx       # 答题页
│   │   ├── calibrate/page.tsx  # 钱包校准页
│   │   ├── result/page.tsx     # 结果页
│   │   ├── share/page.tsx      # 分享落地页（OG 标签）
│   │   └── api/
│   │       ├── questions/      # 答题 API
│   │       ├── wallet/         # 钱包校准 API
│   │       ├── nft/            # NFT 铸造/图片/元数据 API
│   │       └── og/             # OG 图片生成
│   ├── components/             # React 组件
│   │   ├── Navbar.tsx          # 全局导航栏（钱包连接按钮）
│   │   ├── WalletProvider.tsx  # 钱包连接 Provider
│   │   ├── WalletConnectModal.tsx
│   │   ├── ShareCard.tsx       # 分享卡片
│   │   └── NFTMintButton.tsx   # NFT 铸造按钮
│   ├── lib/                    # 核心引擎
│   │   ├── types.ts            # TypeScript 类型定义
│   │   ├── quizEngine.ts       # 题目选取算法
│   │   ├── scoreEngine.ts      # 计分算法
│   │   ├── typeMapper.ts       # 原型映射（20 种规则）
│   │   ├── walletCalibrator.ts # 钱包校准算法
│   │   ├── onchainAnalyzer.ts  # 链上交易分析
│   │   └── cbtiContract.ts     # Solana 合约客户端
│   ├── store/
│   │   └── cbtiStore.ts        # Zustand 状态管理
│   ├── data/
│   │   ├── questions.json      # 30 道题库
│   │   └── archetypes.json     # 20 种原型配置
│   └── test/                   # 测试文件
├── cbti-contract/              # Anchor/Rust 合约
│   └── programs/cbti-contract/src/lib.rs
└── public/wallets/             # 钱包 Logo 资源
```

## 🚀 快速开始

### 前置要求

- Node.js 18+
- npm 或 yarn
- Phantom 钱包浏览器扩展（用于 NFT 铸造）

### 安装与运行

```bash
# 克隆项目
git clone https://github.com/javarcn/cbti-nft.git
cd cbti-nft

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

访问 http://localhost:3000

### 运行测试

```bash
# 运行所有测试（47 个测试，包含 9 个属性测试）
npm run test
```

## 🎭 20 种持仓者原型

### 核心 7 型

| 原型 | 中文名 | 触发条件 |
|------|--------|----------|
| FOMO King | 急急国王 | IM 极高且为最高分 |
| Chain Hibernator | 链上冬眠者 | CV 高 + IM/CU 低 |
| Bag Artist | 接盘艺术家 | IM 高 + TM 低 |
| Paper Prophet | 纸手先知 | TM 高 + CV 低 |
| Mint Monk | 扫地僧 | CU 极高且为最高分 |
| Copium Fox | 信仰狐 | CP 极高且为最高分 |
| Late Bull | 末班牛 | TM 低 + IM/CV 中等 |

### 扩展 13 型

Diamond Mule（钻石骡）、Ape Chimp（冲动猿）、Reverse Oracle（反指王）、Stop-Loss Phobia（止损恐惧症）、Airdrop Hunter（空投猎人）、Leverage Warrior（杠杆战神）、Community Evangelist（社区传教士）、Chain Archaeologist（链上考古学家）、Gas Phobia（Gas恐惧症）、Narrative Surfer（叙事冲浪手）、LP Martyr（LP殉道者）、Contract Gambler（合约赌徒）、Zen Holder（佛系持仓者/默认兜底）

## 🔗 链上行为分析

连接 Solana 钱包后，系统会读取最近 100 笔链上交易，分析以下行为特征：

| 行为标志 | 维度 | 判断逻辑 |
|----------|------|----------|
| 长期持仓 | CV +1 | 钱包年龄 >30 天 + 低 swap 频率 |
| 良好择时 | TM +1 | 交易间隔 >12 小时 + 不频繁操作 |
| 冲动购买 | IM +1 | 24h 内 ≥5 笔交易 / 凌晨交易 / 高 swap 比例 |
| 死拿不放 | CP +1 | 老钱包 + 很少卖出 |
| 频繁探索 | CU +1 | ≥3 次 Mint / 交互 >10 个程序 / 总交易 >30 |

识别的链上程序：Jupiter、Orca、Raydium（DEX swap）、Metaplex（NFT Mint）

## 🪙 NFT 合约

合约使用 Anchor 框架编写，部署在 Solana Devnet。

```bash
# 编译合约
cd cbti-contract
anchor build

# 部署到 Devnet
anchor deploy --provider.cluster devnet
```

**Program ID**: `8pRoit4nEJSi4dJbHQ9JdJxgjN7EkYxthrm1UyKTXxgk`

合约功能：
- 创建 SPL Token Mint（decimals=0，NFT 标准）
- 铸造 1 个 token 到用户钱包
- 在 PDA 中存储 CBTI 维度分数和原型数据
- 通过 CPI 创建 Metaplex Token Metadata

## 🧪 测试策略

项目采用**单元测试 + 属性测试**双重策略：

**9 个属性测试（fast-check，每个 100 次迭代）：**
1. 题库有效性 — 30 题均有有效维度标注
2. 题目选取有效性 — 恰好 8 题，覆盖 ≥4 组
3. 题目选取随机性 — 多次运行产生不同结果
4. 计分正确性 — +2/+1 累加验证
5. 钱包校准有界调整 — 每维度增量 ∈ [0, 1]
6. 原型映射确定性与完备性 — 任意分数返回 20 型之一
7. 原型元数据完整性 — 20 条均含完整字段
8. 分享输出完整性 — 卡片数据和文案包含必需信息
9. NFT 元数据完整性 — 所有必需字段非空

## 📄 License

ISC
