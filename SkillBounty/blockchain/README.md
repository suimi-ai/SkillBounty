# MVP 区块链方案代码

> 版本：v1.0 | 阶段：MVP

---

## 📁 目录结构

```
mvp/
├── src/
│   ├── multisig/          # 多签钱包模块
│   │   ├── types.ts       # 类型定义
│   │   ├── wallet.ts      # 多签钱包实现
│   │   └── index.ts       # 导出
│   │
│   ├── contracts/         # Solana 合约
│   │   ├── types.ts       # TS 类型定义
│   │   ├── sdk.ts         # SDK 客户端
│   │   ├── rust/          # Rust/Anchor 合约
│   │   │   ├── lib.rs         # 入口
│   │   │   ├── state.rs       # 状态定义
│   │   │   ├── instructions.rs # 指令实现
│   │   │   └── errors.rs      # 错误定义
│   │   └── index.ts       # 导出
│   │
│   └── index.ts           # 主入口
│
├── scripts/               # 部署脚本
│
└── tests/                 # 测试用例
```

---

## 🔐 多签钱包

### 配置

| 参数 | 值 |
|------|-----|
| 签名阈值 | 3/5 |
| 总私钥数 | 5 |

### 密钥分配

| 角色 | 类型 | 用途 |
|------|------|------|
| CTO | 硬件钱包 | 最高权限 |
| 运营 | 热钱包 | 日常操作 |
| 法务 | 冷钱包 | 大额审批 |
| 审计 | 第三方 | 资金审计 |
| 备用 | 分散存储 | 紧急恢复 |

### 使用示例

```typescript
import { MultisigWallet, TransactionType } from './src/multisig';

// 创建钱包实例
const wallet = new MultisigWallet();

// 创建交易请求
const tx = wallet.createTransaction(
  TransactionType.task_payout,
  workerAddress,
  1000000,  // lamports
  '任务赏金发放',
  taskId
);

// 多签签名
wallet.signTransaction(tx.id, 'cto');
wallet.signTransaction(tx.id, 'operator');
wallet.signTransaction(tx.id, 'legal');

// 执行交易
const result = await wallet.executeTransaction(tx.id);
console.log(result.txHash); // 交易哈希
```

---

## ⛓️ Solana 合约

### 核心指令

| 指令 | 说明 |
|------|------|
| `create_task` | 创建任务（未充值） |
| `fund_task` | 充值赏金 |
| `assign_task` | 接单 |
| `submit_result` | 提交结果 |
| `approve_result` | 验收通过 |
| `cancel_task` | 取消任务 |
| `raise_dispute` | 发起争议 |
| `resolve_dispute` | 仲裁决议 |

### 使用示例

```typescript
import { TaskContractSDK, TaskStatus } from './src/contracts';
import { Connection } from '@solana/web3.js';

const connection = new Connection('https://api.devnet.solana.com');
const sdk = new TaskContractSDK(connection, idl);

// 创建任务
await sdk.createTask(taskId, '开发首页', deadline, creator);

// 充值赏金
await sdk.fundTask(taskId, bounty, creator);

// 接单
await sdk.assignTask(taskId, worker);

// 提交结果
await sdk.submitResult(taskId, resultCid, worker);

// 验收通过
await sdk.approveResult(taskId, creator);

// 监听状态变化
sdk.onTaskStatusChange(taskId, (task) => {
  console.log('任务状态变更:', TaskStatus[task.status]);
});
```

---

## 🔄 部署流程

### 1. 编译 Rust 合约

```bash
cd src/contracts/rust
cargo build-bpf
```

### 2. 部署合约

```bash
solana program deploy target/deploy/mvp_task_bounty.so
```

### 3. 初始化配置

```typescript
// 创建配置账户
await program.methods
  .initialize(authority, treasury, 500, 86400) // 5% 手续费，24h争议期
  .accounts({})
  .signers([authority])
  .rpc();
```

---

## ⚠️ MVP 限制

1. **多签为模拟实现** - 后续需接入真实多签钱包服务
2. **争议人工仲裁** - 链上仅记录状态，仲裁通过后端执行
3. **无自动退款** - 超时需手动触发取消

---

## 📋 下一步

- [ ] 对接真实多签钱包服务（Solflare Safe / Magic Eden Safe）
- [ ] 完善争议仲裁后台
- [ ] 添加超时自动取消逻辑
- [ ] 集成 IPFS 存储
