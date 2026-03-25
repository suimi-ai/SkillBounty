//! 错误定义

use anchor_lang::prelude::*;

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
  
  #[msg("计算溢出")]
  MathOverflow,
  
  #[msg("赏金已冻结")]
  BountyLocked,
}
