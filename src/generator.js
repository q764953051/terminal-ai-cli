/**
 * 命令生成器
 * 根据意图生成对应的系统命令
 */

const os = require('os');

// 命令映射
const COMMAND_MAP = {
  // 系统信息
  system_info: () => {
    const platform = os.platform();
    if (platform === 'darwin') {
      return 'system_profiler SPSoftwareDataType';
    } else if (platform === 'linux') {
      return 'uname -a && cat /etc/os-release';
    } else {
      return 'systeminfo';
    }
  },

  memory_usage: () => {
    const platform = os.platform();
    if (platform === 'darwin' || platform === 'linux') {
      return 'free -h || vm_stat';
    } else {
      return 'wmic OS get FreePhysicalMemory,TotalVisibleMemorySize';
    }
  },

  cpu_info: () => {
    const platform = os.platform();
    if (platform === 'darwin') {
      return 'sysctl -n machdep.cpu.brand_string';
    } else if (platform === 'linux') {
      return 'lscpu';
    } else {
      return 'wmic cpu get Name';
    }
  },

  disk_usage: () => {
    return 'df -h';
  },

  // 进程管理
  list_processes: () => {
    const platform = os.platform();
    if (platform === 'win32') {
      return 'tasklist';
    } else {
      return 'ps aux';
    }
  },

  find_process_by_port: (params) => {
    const port = params?.port || '3000';
    const platform = os.platform();
    if (platform === 'win32') {
      return `netstat -ano | findstr :${port}`;
    } else {
      return `lsof -i :${port}`;
    }
  },

  kill_process: (params) => {
    const pid = params?.pid;
    if (pid) {
      return `kill -9 ${pid}`;
    }
    return 'kill -9 <PID>';
  },

  // 文件操作
  list_files: () => {
    const platform = os.platform();
    if (platform === 'win32') {
      return 'dir';
    } else {
      return 'ls -la';
    }
  },

  find_large_files: () => {
    const platform = os.platform();
    if (platform === 'win32') {
      return 'forfiles /S /M * /C "cmd /c if @fsize GEQ 1048576 echo @path"';
    } else {
      return 'find . -type f -size +100M -exec ls -lh {} \\;';
    }
  },

  clean_temp: () => {
    const platform = os.platform();
    if (platform === 'darwin') {
      return 'rm -rf /tmp/* && rm -rf ~/Library/Caches/*';
    } else if (platform === 'linux') {
      return 'rm -rf /tmp/*';
    } else {
      return 'del /q /s %TEMP%\\*';
    }
  },

  // 网络
  network_connections: () => {
    const platform = os.platform();
    if (platform === 'win32') {
      return 'netstat -an';
    } else {
      return 'netstat -tuln || ss -tuln';
    }
  },

  test_connectivity: () => {
    return 'ping -c 4 8.8.8.8';
  },

  // Docker
  list_containers: () => {
    return 'docker ps -a';
  },

  container_logs: (params) => {
    const container = params?.container;
    if (container) {
      return `docker logs ${container} --tail 100`;
    }
    return 'docker logs <CONTAINER_ID> --tail 100';
  },

  // 通用命令
  general: (params, input) => {
    // 对于通用意图，尝试使用 AI 生成命令
    // 这里简化处理，返回输入本身
    return input;
  }
};

async function generateCommand(intent) {
  const generator = COMMAND_MAP[intent.intent];

  if (!generator) {
    // 默认返回通用命令
    return intent.originalInput;
  }

  return generator(intent.params, intent.originalInput);
}

module.exports = { generateCommand };
