const { spawn } = require('child_process');
const path = require('path');
const Device = require('../../models/Device');
const logger = require('../../utils/logger');

class AIManagerService {
  constructor() {
    this.processes = new Map();
  }

  async startAll() {
    try {
      console.log('[AI Manager] Searching for active cameras in database...');
      const cameras = await Device.find({ type: 'camera', isActive: true });
      
      if (cameras.length === 0) {
        logger.info('AI Manager: No active cameras found to start AI workers.');
        return;
      }

      logger.info(`AI Manager: Starting AI workers for ${cameras.length} cameras...`);

      for (const camera of cameras) {
        this.startWorker(camera);
      }
    } catch (error) {
      logger.error('AI Manager: Error starting AI workers', { error: error.message });
    }
  }

  startWorker(camera) {
    const deviceId = camera._id.toString();
    const direction = camera.locationLabel?.toLowerCase().includes('ra') || camera.name?.toLowerCase().includes('exit') ? 'out' : 'in';
    
    // Determine if we should use 'py' or 'python'
    const pythonCmd = process.platform === 'win32' ? 'py' : 'python3';
    const scriptPath = path.join(__dirname, 'yolo_lpr.py');

    console.log(`[AI Manager] Spawning: ${pythonCmd} ${scriptPath} --device ${deviceId} --direction ${direction}`);

    const aiWorker = spawn(pythonCmd, [
      scriptPath,
      '--device', deviceId,
      '--direction', direction
    ], {
      env: {
        ...process.env,
        PYTHONIOENCODING: 'utf-8',
        PYTHONUTF8: '1',
        PYTHONUNBUFFERED: '1',
      },
      windowsHide: true,
    });

    let duplicateWorker = false;
    aiWorker.stdout.setEncoding('utf8');
    aiWorker.stderr.setEncoding('utf8');

    aiWorker.on('error', (err) => {
      console.error(`[AI Manager] Failed to start worker for ${camera.name}:`, err);
    });

    aiWorker.stdout.on('data', (data) => {
      const msg = data.toString();
      if (msg.includes('already running')) {
        duplicateWorker = true;
      }
      msg.split(/\r?\n/).filter(Boolean).forEach((line) => {
        console.log(`[AI Worker ${camera.name}]: ${line}`);
      });
    });

    aiWorker.stderr.on('data', (data) => {
      const msg = data.toString();
      if (msg.toLowerCase().includes('error') || msg.toLowerCase().includes('fail')) {
        logger.error(`AI Worker [${camera.name}] Error: ${msg}`);
      }
    });

    aiWorker.on('close', (code) => {
      if (duplicateWorker && code === 0) {
        logger.warn(`AI Worker [${camera.name}] is already running. Keeping existing worker.`);
        this.processes.delete(deviceId);
        return;
      }
      logger.warn(`AI Worker [${camera.name}] exited with code ${code}. Restarting in 10s...`);
      this.processes.delete(deviceId);
      setTimeout(() => this.startWorker(camera), 10000);
    });

    this.processes.set(deviceId, aiWorker);
  }

  stopAll() {
    for (const [id, worker] of this.processes) {
      logger.info(`AI Manager: Stopping AI worker for device ${id}`);
      worker.kill();
    }
    this.processes.clear();
  }
}

module.exports = new AIManagerService();



