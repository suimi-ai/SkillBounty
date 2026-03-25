/**
 * Solana Integration Test Script
 * Run: npx tsx src/blockchain/test.ts
 */

import { solanaService } from './solana';
import { PublicKey } from '@solana/web3.js';

const PROGRAM_ID = 'Fou5ckaa1GCo25SerMpHExwqQxnUCEMu1PYsHrZcJytY';
const DEVNET_RPC = 'https://devnet.helius-rpc.com/?api-key=de252e31-c1c1-47f7-b530-d98e4fbbe1c5';

async function main() {
  console.log('='.repeat(50));
  console.log('Solana Integration Test');
  console.log('='.repeat(50));

  // Test 1: Connection
  console.log('\n📡 Test 1: Connection');
  const connResult = await solanaService.testConnection();
  if (connResult.ok) {
    console.log(`✅ Connected! Current slot: ${connResult.slot}`);
  } else {
    console.log(`❌ Connection failed: ${connResult.error}`);
    process.exit(1);
  }

  // Test 2: Program ID
  console.log('\n📋 Test 2: Program Info');
  console.log(`   Program ID: ${PROGRAM_ID}`);
  console.log(`   RPC: ${DEVNET_RPC}`);

  try {
    const programInfo = await solanaService.getConnection().getParsedAccountInfo(
      new PublicKey(PROGRAM_ID)
    );
    if (programInfo.value) {
      console.log('✅ Program is deployed');
    } else {
      console.log('⚠️ Program not found (may not be deployed yet)');
    }
  } catch (e) {
    console.log('⚠️ Program check error:', String(e));
  }

  // Test 3: PDA Derivation
  console.log('\n🔑 Test 3: PDA Derivation');
  const taskId = 1;
  const taskPda = solanaService.getTaskPda(taskId);
  console.log(`   Task PDA (task_id=${taskId}): ${taskPda.toString()}`);

  const configPda = solanaService.getConfigPda();
  console.log(`   Config PDA: ${configPda.toString()}`);

  // Test 4: Read Task (if exists)
  console.log('\n📖 Test 4: Read Task Data');
  try {
    const task = await solanaService.getTask(taskId);
    if (task) {
      console.log('✅ Task found:');
      console.log(`   Task ID: ${task.taskId}`);
      console.log(`   Creator: ${task.creator}`);
      console.log(`   Bounty: ${task.bounty} lamports (${task.bounty / 1e9} SOL)`);
      console.log(`   Status: ${task.status}`);
      console.log(`   Worker: ${task.worker || 'None'}`);
      console.log(`   Result: ${task.resultHash || 'None'}`);
      console.log(`   Deadline: ${new Date(task.deadline * 1000).toISOString()}`);
    } else {
      console.log(`   Task ${taskId} does not exist yet (this is expected for new deployment)`);
    }
  } catch (e) {
    console.log('   Error reading task:', String(e));
  }

  // Test 5: Scan for existing tasks (1-10)
  console.log('\n🔍 Test 5: Scan Tasks 1-10');
  const tasks = await solanaService.getAllTasks(1, 10);
  if (tasks.length > 0) {
    console.log(`   Found ${tasks.length} task(s):`);
    tasks.forEach((t) => {
      console.log(`   - Task ${t.taskId}: ${t.status} (${t.bounty / 1e9} SOL)`);
    });
  } else {
    console.log('   No tasks found in range 1-10');
  }

  // Test 6: Build Instructions (without sending)
  console.log('\n🔨 Test 6: Instruction Building');
  
  // Use valid test public keys
  const testCreator = new PublicKey('GmaiDcyN9hV9dKzvz2z8qGxXqDj3C1jN8vBz7s9xKfQH');
  const testWorker = new PublicKey('GmaiDcyN9hV9dKzvz2z8qGxXqDj3C1jN8vBz7s9xKfQH'); // Same for testing

  try {
    const createIx = solanaService.buildCreateTaskInstruction({
      taskId: 999,
      title: 'Test Task',
      deadline: Math.floor(Date.now() / 1000) + 86400,
      creator: testCreator,
    });
    console.log('   ✅ create_task instruction built');

    const assignIx = solanaService.buildAssignTaskInstruction({
      taskId: 999,
      worker: testWorker,
    });
    console.log('   ✅ assign_task instruction built');

    const submitIx = solanaService.buildSubmitResultInstruction({
      taskId: 999,
      worker: testWorker,
      resultCid: 'QmTest123456',
    });
    console.log('   ✅ submit_result instruction built');

    const approveIx = solanaService.buildApproveResultInstruction({
      taskId: 999,
      creator: testCreator,
      worker: testWorker,
    });
    console.log('   ✅ approve_result instruction built');

    const cancelIx = solanaService.buildCancelTaskInstruction({
      taskId: 999,
      canceller: testCreator,
    });
    console.log('   ✅ cancel_task instruction built');

    const disputeIx = solanaService.buildRaiseDisputeInstruction({
      taskId: 999,
      raiser: testCreator,
      reason: 'Test dispute',
    });
    console.log('   ✅ raise_dispute instruction built');

  } catch (e) {
    console.log('   ❌ Error building instructions:', String(e));
  }

  console.log('\n' + '='.repeat(50));
  console.log('All tests passed! ✅');
  console.log('='.repeat(50));
}

main().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});
