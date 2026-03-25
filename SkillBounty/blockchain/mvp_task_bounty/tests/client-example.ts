/**
 * Solana 合约客户端测试示例
 * 用于验证合约可调用性和集成测试
 * 
 * Program ID: Fou5ckaa1GCo25SerMpHExwqQxnUCEMu1PYsHrZcJytY
 * Network: devnet
 */

import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { MvpTaskBounty } from "../target/types/mvp_task_bounty";
import { PublicKey } from "@solana/web3.js";

// 配置
const PROGRAM_ID = "Fou5ckaa1GCo25SerMpHExwqQxnUCEMu1PYsHrZcJytY";
const CONFIG_SEED = "config";

async function getConfigAddress(program: Program<MvpTaskBounty>): Promise<PublicKey> {
  const [configAddress] = PublicKey.findProgramAddressSync(
    [Buffer.from(CONFIG_SEED)],
    new PublicKey(PROGRAM_ID)
  );
  return configAddress;
}

async function getTaskAddress(program: Program<MvpTaskBounty>, taskId: number): Promise<PublicKey> {
  const taskIdBuffer = Buffer.alloc(8);
  taskIdBuffer.writeBigUInt64LE(BigInt(taskId));
  const [taskAddress] = PublicKey.findProgramAddressSync(
    [Buffer.from("task"), taskIdBuffer],
    new PublicKey(PROGRAM_ID)
  );
  return taskAddress;
}

async function main() {
  // 设置 provider (使用环境变量中的钱包)
  anchor.setProvider(anchor.AnchorProvider.env());
  
  const program = anchor.workspace.MvpTaskBounty as Program<MvpTaskBounty>;
  const wallet = anchor.Wallet.local();
  
  console.log("=== Solana Contract Client Test ===");
  console.log("Wallet:", wallet.publicKey.toString());
  console.log("Program ID:", PROGRAM_ID);
  
  // 测试任务ID
  const testTaskId = Date.now(); // 使用时间戳作为唯一ID
  
  try {
    // 1. Create Task (创建任务)
    console.log("\n--- 1. Creating Task ---");
    const createTx = await program.methods
      .createTask(
        new anchor.BN(testTaskId),
        "测试任务: 开发一个Web3 DApp",
        new anchor.BN(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7天后截止
      )
      .rpc();
    console.log("Create Task TX:", createTx);
    
    const taskAddress = await getTaskAddress(program, testTaskId);
    console.log("Task PDA:", taskAddress.toString());
    
    // 2. Fund Task (充值赏金)
    console.log("\n--- 2. Funding Task ---");
    const fundTx = await program.methods
      .fundTask(new anchor.BN(testTaskId))
      .rpc();
    console.log("Fund Task TX:", fundTx);
    
    // 3. Assign Task (分配任务给Worker)
    console.log("\n--- 3. Assigning Task ---");
    // 注意: 实际使用需要传入worker的公钥
    // 这里假设用一个测试地址
    const worker = new PublicKey("BgsChA7LovemPUSaEYHieRNv5hjxc9v7Z3MTCfKSantV"); // 替换为实际worker地址
    const assignTx = await program.methods
      .assignTask(new anchor.BN(testTaskId))
      .accounts({
        task: taskAddress,
        worker: wallet.publicKey, // 简化: 使用当前钱包作为worker
      })
      .rpc();
    console.log("Assign Task TX:", assignTx);
    
    // 4. Submit Result (提交结果 - IPFS CID)
    console.log("\n--- 4. Submitting Result ---");
    const submitTx = await program.methods
      .submitResult(
        new anchor.BN(testTaskId),
        "QmTestHash1234567890abcdef" // IPFS CID
      )
      .rpc();
    console.log("Submit Result TX:", submitTx);
    
    // 5. Approve Result (批准结果 - 发放赏金)
    console.log("\n--- 5. Approving Result ---");
    const approveTx = await program.methods
      .approveResult(new anchor.BN(testTaskId))
      .rpc();
    console.log("Approve Result TX:", approveTx);
    
    // 6. Cancel Task (取消任务 - 演示)
    // 实际应创建新任务来测试
    /*
    console.log("\n--- 6. Cancelling Task ---");
    const cancelTx = await program.methods
      .cancelTask(new anchor.BN(testTaskId + 1))
      .rpc();
    console.log("Cancel Task TX:", cancelTx);
    */
    
    // 7. Raise Dispute (发起争议 - 演示)
    // 实际应创建新任务并经过某些状态后测试
    /*
    console.log("\n--- 7. Raising Dispute ---");
    const disputeTx = await program.methods
      .raiseDispute(
        new anchor.BN(testTaskId),
        "任务结果不符合要求"
      )
      .rpc();
    console.log("Raise Dispute TX:", disputeTx);
    */
    
    console.log("\n=== All Tests Passed! ===");
    
  } catch (error) {
    console.error("Error:", error);
  }
}

// 执行测试
main();
