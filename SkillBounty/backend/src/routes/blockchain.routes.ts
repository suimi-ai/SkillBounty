/**
 * Blockchain Routes
 * Endpoints for Solana blockchain interaction
 */

import { Router, Request, Response } from 'express';
import { solanaService, PROGRAM_ID, DEVNET_RPC } from '../blockchain';
import { PublicKey } from '@solana/web3.js';

const router = Router();

/**
 * GET /api/blockchain/status
 * Get blockchain connection status
 */
router.get('/status', async (req: Request, res: Response) => {
  try {
    const result = await solanaService.testConnection();
    res.json({
      success: result.ok,
      connected: result.ok,
      slot: result.slot,
      programId: PROGRAM_ID,
      rpc: DEVNET_RPC,
      error: result.error,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: String(error) });
  }
});

/**
 * GET /api/blockchain/task/:taskId
 * Get task data from blockchain
 */
router.get('/task/:taskId', async (req: Request, res: Response) => {
  try {
    const taskId = parseInt(req.params.taskId, 10);
    if (isNaN(taskId)) {
      return res.status(400).json({ success: false, error: 'Invalid task ID' });
    }

    const task = await solanaService.getTask(taskId);
    
    if (!task) {
      return res.json({ success: true, exists: false, task: null });
    }

    res.json({ success: true, exists: true, task });
  } catch (error) {
    res.status(500).json({ success: false, error: String(error) });
  }
});

/**
 * GET /api/blockchain/tasks
 * Get all tasks (scans range)
 */
router.get('/tasks', async (req: Request, res: Response) => {
  try {
    const start = parseInt(req.query.start as string || '1', 10);
    const end = parseInt(req.query.end as string || '10', 10);
    
    const tasks = await solanaService.getAllTasks(start, end);
    res.json({ success: true, tasks, total: tasks.length });
  } catch (error) {
    res.status(500).json({ success: false, error: String(error) });
  }
});

/**
 * GET /api/blockchain/config
 * Get config PDA info
 */
router.get('/config', async (req: Request, res: Response) => {
  try {
    const configPda = solanaService.getConfigPda();
    res.json({
      success: true,
      configPda: configPda.toString(),
      programId: PROGRAM_ID,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: String(error) });
  }
});

/**
 * POST /api/blockchain/balance
 * Get balance for an address
 */
router.post('/balance', async (req: Request, res: Response) => {
  try {
    const { address } = req.body;
    
    if (!address) {
      return res.status(400).json({ success: false, error: 'Address required' });
    }

    try {
      new PublicKey(address);
    } catch {
      return res.status(400).json({ success: false, error: 'Invalid address' });
    }

    const balance = await solanaService.getBalance(address);
    res.json({
      success: true,
      address,
      lamports: balance,
      sol: balance / 1e9,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: String(error) });
  }
});

/**
 * GET /api/blockchain/pda/:taskId
 * Get task PDA for a task ID
 */
router.get('/pda/:taskId', async (req: Request, res: Response) => {
  try {
    const taskId = parseInt(req.params.taskId, 10);
    if (isNaN(taskId)) {
      return res.status(400).json({ success: false, error: 'Invalid task ID' });
    }

    const pda = solanaService.getTaskPda(taskId);
    res.json({
      success: true,
      taskId,
      pda: pda.toString(),
    });
  } catch (error) {
    res.status(500).json({ success: false, error: String(error) });
  }
});

export default router;
