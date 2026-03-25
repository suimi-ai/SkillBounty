# Solana 集成文档

## 概述

后端已集成 Solana 区块链，用于与 MVP Task Bounty 合约交互。

## 配置

| 配置项 | 值 |
|--------|-----|
| Program ID | `Fou5ckaa1GCo25SerMpHExwqQxnUCEMu1PYsHrZcJytY` |
| RPC Endpoint | `https://devnet.helius-rpc.com/?api-key=de252e31-c1c1-47f7-b530-d98e4fbbe1c5` |
| 网络 | Solana Devnet |

## API 端点

### 区块链状态

```
GET /api/blockchain/status
```

返回：
```json
{
  "success": true,
  "connected": true,
  "slot": 450725560,
  "programId": "Fou5ckaa1GCo25SerMpHExwqQxnUCEMu1PYsHrZcJytY",
  "rpc": "https://devnet.helius-rpc.com/?api-key=..."
}
```

### 获取任务数据

```
GET /api/blockchain/task/:taskId
```

### 获取任务 PDA

```
GET /api/blockchain/pda/:taskId
```

### 扫描任务列表

```
GET /api/blockchain/tasks?start=1&end=10
```

### 获取配置

```
GET /api/blockchain/config
```

### 查询余额

```
POST /api/blockchain/balance
Body: { "address": "..." }
```

## 代码结构

```
src/blockchain/
├── index.ts      # 模块导出
├── types.ts       # 类型定义
├── solana.ts      # Solana 服务
└── test.ts        # 测试脚本
```

## 合约指令

| 指令 | 功能 | 参数 |
|------|------|------|
| `create_task` | 创建任务 | task_id, title, deadline |
| `fund_task` | 充值赏金 | task_id |
| `assign_task` | 分配任务 | task_id |
| `submit_result` | 提交结果 | task_id, result_cid |
| `approve_result` | 批准结果 | task_id |
| `cancel_task` | 取消任务 | task_id |
| `raise_dispute` | 发起争议 | task_id, reason |
| `resolve_dispute` | 解决争议 | task_id, winner, worker_penalty_bps |

## 使用示例

```typescript
import { solanaService } from './blockchain';

// 获取任务
const task = await solanaService.getTask(1);

// 获取任务 PDA
const pda = solanaService.getTaskPda(1);

// 构建指令 (需要签名者)
const ix = solanaService.buildCreateTaskInstruction({
  taskId: 1,
  title: 'My Task',
  deadline: Math.floor(Date.now() / 1000) + 86400,
  creator: wallet.publicKey,
});
```

## 测试

运行集成测试：

```bash
cd backend-agent/mvp
npx tsx src/blockchain/test.ts
```

## 注意事项

1. 当前仅支持 Devnet
2. 交易签名需要钱包支持（后端需要配置私钥）
3. 任务数据存储在 PDA 账户中
4. 结果使用 IPFS CID 存储
