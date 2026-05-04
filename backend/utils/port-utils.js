import { execSync } from 'child_process';
import { platform } from 'os';

/**
 * Port management utilities for Windows
 */
export const portUtils = {
  /**
   * Check if a port is in use
   */
  checkPort(port) {
    try {
      const output = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
      const lines = output.trim().split('\n').filter(line => line.includes(`:${port}`));
      return lines.length > 0;
    } catch (error) {
      return false;
    }
  },

  /**
   * Get process ID using a specific port
   */
  getProcessId(port) {
    try {
      const output = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
      const lines = output.trim().split('\n');
      for (const line of lines) {
        if (line.includes(`:${port}`) && line.includes('LISTENING')) {
          const parts = line.trim().split(/\s+/);
          return parts[parts.length - 1];
        }
      }
      return null;
    } catch (error) {
      return null;
    }
  },

  /**
   * Kill process by PID
   */
  killProcess(pid) {
    try {
      execSync(`taskkill /PID ${pid} /F`, { stdio: 'inherit' });
      console.log(`✅ Process ${pid} killed successfully`);
      return true;
    } catch (error) {
      console.error(`❌ Failed to kill process ${pid}:`, error.message);
      return false;
    }
  },

  /**
   * Kill process using a specific port
   */
  killPort(port) {
    const pid = this.getProcessId(port);
    if (pid) {
      console.log(`🔍 Found process ${pid} using port ${port}`);
      return this.killProcess(pid);
    } else {
      console.log(`ℹ️ No process found using port ${port}`);
      return true;
    }
  },

  /**
   * Find available port starting from given port
   */
  findAvailablePort(startPort) {
    let port = startPort;
    while (this.checkPort(port) && port < startPort + 100) {
      port++;
    }
    return port >= startPort + 100 ? null : port;
  }
};

// CLI usage
if (import.meta.url === `file://${process.argv[1]}`) {
  const command = process.argv[2];
  const port = parseInt(process.argv[3]) || 8000;

  switch (command) {
    case 'check':
      console.log(`Port ${port} is ${portUtils.checkPort(port) ? 'in use' : 'available'}`);
      break;
    case 'kill':
      portUtils.killPort(port);
      break;
    case 'find':
      const availablePort = portUtils.findAvailablePort(port);
      console.log(`Next available port: ${availablePort || 'None found'}`);
      break;
    default:
      console.log('Usage: node port-utils.js <command> [port]');
      console.log('Commands: check, kill, find');
  }
}