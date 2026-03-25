/**
 * MVP 任务悬赏合约 - Rust/Anchor 实现
 * 
 * 目录结构：
 * programs/
 *   └── mvp-task-bounty/
 *       ├── src/
 *       │   ├── lib.rs          # 入口
 *       │   ├── instructions/   # 指令
 *       │   ├── state.rs         # 状态定义
 *       │   └── errors.rs        # 错误定义
 *       ├── Cargo.toml
 *       └── tests/
 */

use anchor_lang::prelude::*;

// ============== 常量 ==============

pub const SEED_CONFIG: &[u8] = b"config";
pub const SEED_TASK: &[u8] = b"task";

// ============== 错误定义 ==============

#[error_code]
pub enum ErrorCode {
  #[msg("任务不存在")]
  TaskNotFound,
  
  #[msg("任务状态不允许此操作")]
  InvalidTaskStatus,
  
  #[msg("签名者无权执行此操作")]
  Unauthorized,
  
  #[msg("赏金金额不足")]
  InsufficientBounty,
  
  #[msg("任务已过期")]
  TaskExpired,
  
  #[msg("争议处理中")]
  TaskInDispute,
  
  #[msg("赏金已发放")]
  BountyAlreadyClaimed,
  
  #[msg("参数验证失败")]
  InvalidParameter,
}

// ============== 状态定义 ==============

/// 任务状态枚举
#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq)]
pub enum TaskStatus {
  Created,    // 已创建，未充值
  Funded,      // 已充值，待接单
  Assigned,    // 已接单，进行中
  Submitted,   // 已提交，待验收
  Approved,    // 已验收，完成
  Cancelled,   // 已取消
  Disputed,    // 争议中
}

impl Default for TaskStatus {
  fn default() -> Self {
    TaskStatus::Created
  }
}

/// 任务账户
#[account]
#[derive(Default)]
pub struct Task {
  pub task_id: u64,
  pub creator: Pubkey,
  pub bounty: u64,              // lamports
  pub status: TaskStatus,
  pub worker: Option<Pubkey>,
  pub result_hash: Option<String>, // IPFS CID
  pub deadline: i64,
  pub created_at: i64,
  pub updated_at: i64,
}

impl Task {
  pub fn can_cancel(&self) -> bool {
    self.status == TaskStatus::Funded
  }
  
  pub fn can_assign(&self) -> bool {
    self.status == TaskStatus::Funded
  }
  
  pub fn can_submit(&self) -> bool {
    self.status == TaskStatus::Assigned
  }
  
  pub fn can_approve(&self) -> bool {
    self.status == TaskStatus::Submitted
  }
  
  pub fn can_dispute(&self) -> bool {
    matches!(
      self.status,
      TaskStatus::Assigned | TaskStatus::Submitted
    )
  }
}

/// 全局配置账户
#[account]
#[derive(Default)]
pub struct Config {
  pub authority: Pubkey,      // 多签钱包地址
  pub treasury: Pubkey,        // 手续费接收地址
  pub fee_bps: u16,            // 手续费 (500 = 5%)
  pub dispute_duration: i64,   // 争议期(秒)
  pub bump: u8,
}
