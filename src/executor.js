/**
 * 命令执行器
 * 安全地执行系统命令并返回结果
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

// 命令超时时间（毫秒）
const COMMAND_TIMEOUT = 30000;

async function executeCommand(command, options = {}) {
  const { timeout = COMMAND_TIMEOUT, cwd = process.cwd() } = options;

  try {
    const { stdout, stderr } = await execAsync(command, {
      timeout,
      cwd,
      maxBuffer: 1024 * 1024 * 10, // 10MB
      encoding: 'utf-8'
    });

    return {
      success: true,
      output: stdout || stderr || null,
      exitCode: 0
    };
  } catch (error) {
    // 区分超时和其他错误
    if (error.killed) {
      return {
        success: false,
        error: '命令执行超时',
        exitCode: 1
      };
    }

    return {
      success: false,
      error: error.message,
      stderr: error.stderr,
      exitCode: error.code || 1
    };
  }
}

module.exports = { executeCommand };
