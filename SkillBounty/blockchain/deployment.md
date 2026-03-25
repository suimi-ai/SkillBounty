# Solana Contract Integration Guide

## Contract Info

- **Program ID**: `Fou5ckaa1GCo25SerMpHExwqQxnUCEMu1PYsHrZcJytY`
- **Network**: devnet
- **IDL Path**: `target/idl/mvp_task_bounty.json`

---

## Instructions List (合约指令)

### 1. create_task - 创建任务
- **参数**:
  - `task_id: u64` - 任务ID (需要全局唯一)
  - `title: string` - 任务标题
  - `deadline: i64` - 截止时间 (Unix timestamp)
- **账户**:
  - `task` (PDA, writable) - 任务账户
  - `creator` (signer, writable) - 创建者
  - `system_program` - 系统程序
- **前置条件**: 无
- **后续状态**: Created

### 2. fund_task - 充值赏金
- **参数**:
  - `task_id: u64` - 任务ID
- **账户**:
  - `task` (PDA, writable) - 任务账户
  - `funder` (signer, writable) - 充值者
  - `system_program` - 系统程序
- **前置条件**: 任务已创建 (Created)
- **后续状态**: Funded

### 3. assign_task - 分配任务
- **参数**:
  - `task_id: u64` - 任务ID
- **账户**:
  - `task` (PDA, writable) - 任务账户
  - `worker` (signer) - 接单者
- **前置条件**: 任务已充值 (Funded)
- **后续状态**: Assigned

### 4. submit_result - 提交结果
- **参数**:
  - `task_id: u64` - 任务ID
  - `result_cid: string` - IPFS CID (结果文件哈希)
- **账户**:
  - `task` (PDA, writable) - 任务账户
  - `worker` (signer) - 提交者
- **前置条件**: 任务已分配 (Assigned)
- **后续状态**: Submitted

### 5. approve_result - 批准结果
- **参数**:
  - `task_id: u64` - 任务ID
- **账户**:
  - `task` (PDA, writable) - 任务账户
  - `creator` (signer, writable) - 任务创建者
  - `config` (PDA) - 全局配置
  - `worker` - 工作者
  - `system_program` - 系统程序
- **前置条件**: 任务已提交 (Submitted)
- **后续状态**: Approved (赏金发放)

### 6. cancel_task - 取消任务
- **参数**:
  - `task_id: u64` - 任务ID
- **账户**:
  - `task` (PDA, writable) - 任务账户
  - `canceller` (signer, writable) - 取消者
  - `system_program` - 系统程序
- **前置条件**: 任务状态为 Created/Funded/Assigned
- **后续状态**: Cancelled

### 7. raise_dispute - 发起争议
- **参数**:
  - `task_id: u64` - 任务ID
  - `reason: string` - 争议原因
- **账户**:
  - `task` (PDA, writable) - 任务账户
  - `raiser` (signer) - 发起者
- **前置条件**: 任务状态为 Submitted
- **后续状态**: Disputed

### 8. resolve_dispute - 解决争议
- **参数**:
  - `task_id: u64` - 任务ID
  - `winner: pubkey` - 获胜方地址
  - `worker_penalty_bps: u16` - 工作者的罚款基点数 (1bps = 0.01%)
- **账户**:
  - `task` (PDA, writable) - 任务账户
  - `config` (PDA) - 全局配置
  - `resolver` (signer) - 解决者
  - `recipient` - 接收者
  - `system_program` - 系统程序
- **前置条件**: 任务状态为 Disputed
- **后续状态**: Approved/Cancelled

---

## Task Status Flow (任务状态流)

```
Created → Funded → Assigned → Submitted → Approved
                    ↓                    ↑
                  Cancelled            Disputed
                                       ↓
                                    (解决争议后) → Approved
```

---

## Integration Requirements (后端集成需求)

### 1. 需要存储/管理的数据
- **全局配置账户 (Config PDA)**
  - `authority` - 管理员地址
  - `treasury` - 国库地址
  - `fee_bps` - 手续费 (基点)
  - `dispute_duration` - 争议持续时间

### 2. 任务账户 (Task PDA) 结构
```rust
struct Task {
    task_id: u64,
    creator: Pubkey,
    bounty: u64,           // 赏金金额 (lamports)
    status: TaskStatus,    // 任务状态
    worker: Option<Pubkey>, // 接单者
    result_hash: Option<String>, // IPFS CID
    deadline: i64,         // 截止时间
    created_at: i64,
    updated_at: i64,
}
```

### 3. 需要的前端/后端功能
- 钱包连接 (Phantom/Solflare)
- 任务创建 UI
- 赏金充值 (需转账 SOL 到任务账户)
- 任务列表查询 (需通过 program.account 监听)
- 结果提交 (IPFS 上传 + 链上提交)
- 争议处理

### 4. 推荐的 Anchor.js 调用方式
```typescript
import { Program, AnchorProvider } from "@coral-xyz/anchor";

// 创建任务
await program.methods
  .createTask(taskId, title, deadline)
  .accounts({
    task: taskPDA,
    creator: wallet.publicKey,
    systemProgram: SystemProgram.programId,
  })
  .rpc();

// 充值赏金 (会自动转账)
await program.methods
  .fundTask(taskId)
  .accounts({
    task: taskPDA,
    funder: wallet.publicKey,
    systemProgram: SystemProgram.programId,
  })
  .rpc();
```

---

## Error Codes (错误码)

| Code | Name | Message |
|------|------|---------|
| 6000 | TaskNotFound | 任务不存在 |
| 6001 | InvalidTaskStatus | 任务状态不允许此操作 |
| 6002 | Unauthorized | 签名者无权执行此操作 |
| 6003 | InsufficientBounty | 赏金金额不足 |
| 6004 | TaskExpired | 任务已过期 |
| 6005 | TaskInDispute | 争议处理中 |
| 6006 | BountyAlreadyClaimed | 赏金已发放 |
| 6007 | InvalidParameter | 参数验证失败 |

---

## Events (事件)

合约会触发以下事件，用于前端监听:
- `TaskCreated` - 任务创建
- `TaskFunded` - 赏金充值
- `TaskAssigned` - 任务分配
- `TaskSubmitted` - 结果提交
- `TaskApproved` - 任务批准
- `DisputeRaised` - 争议发起
- `DisputeResolved` - 争议解决

---

## Test Script

测试脚本位置: `tests/client-example.ts`

运行测试:
```bash
cd mvp/mvp_task_bounty
anchor test --provider.cluster devnet
```
