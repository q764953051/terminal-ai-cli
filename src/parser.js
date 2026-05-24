/**
 * AI 意图解析器
 * 将自然语言指令转换为结构化的意图
 */

// 意图模式匹配
const INTENT_PATTERNS = {
  // 系统信息
  systemInfo: {
    patterns: [
      /查看系统信息/,
      /系统信息/,
      /show (?:system )?info/,
      /system information/
    ],
    intent: 'system_info',
    description: '查看系统信息'
  },
  memoryUsage: {
    patterns: [
      /查看内存使用/,
      /内存使用情况/,
      /内存占用/,
      /show memory(?: usage)?/,
      /memory info/
    ],
    intent: 'memory_usage',
    description: '查看内存使用情况'
  },
  cpuInfo: {
    patterns: [
      /查看CPU(?:信息|使用)?/,
      /CPU(?:信息|使用情况)/,
      /show CPU(?: info)?/,
      /CPU information/
    ],
    intent: 'cpu_info',
    description: '查看CPU信息'
  },

  // 磁盘
  diskUsage: {
    patterns: [
      /查看磁盘(?:使用|空间)?/,
      /磁盘(?:使用情况|空间)/,
      /show disk(?: usage)?/,
      /disk (?:usage|space)/
    ],
    intent: 'disk_usage',
    description: '查看磁盘使用情况'
  },

  // 进程管理
  listProcesses: {
    patterns: [
      /列出(?:所有)?进程/,
      /查看进程/,
      /进程列表/,
      /list (?:all )?processes/,
      /show processes/
    ],
    intent: 'list_processes',
    description: '列出所有进程'
  },
  findProcessByPort: {
    patterns: [
      /找到(?:占用)?端口\s*(\d+)(?:\s*的)?进程/,
      /占用端口\s*(\d+)/,
      /端口\s*(\d+)/,
      /find process(?:es)? (?:on |占用)?port\s*(\d+)/,
      /port\s*(\d+)/
    ],
    intent: 'find_process_by_port',
    description: '找到占用指定端口的进程',
    extractParams: (match) => ({ port: match[1] })
  },
  killProcess: {
    patterns: [
      /杀掉(?:进程)?/,
      /终止(?:进程)?/,
      /结束(?:进程)?/,
      /kill (?:process )?/
    ],
    intent: 'kill_process',
    description: '杀掉指定进程'
  },

  // 文件操作
  listFiles: {
    patterns: [
      /列出(?:当前)?目录(?:文件)?/,
      /查看(?:当前)?目录/,
      /当前目录/,
      /list (?:files|directory)/,
      /show (?:files|directory)/
    ],
    intent: 'list_files',
    description: '列出当前目录文件'
  },
  findLargeFiles: {
    patterns: [
      /查找大文件/,
      /大文件/,
      /find large files/,
      /large files/
    ],
    intent: 'find_large_files',
    description: '查找大文件'
  },
  cleanTemp: {
    patterns: [
      /清理临时文件/,
      /清理缓存/,
      /clean temp(?:orary)?(?: files)?/,
      /clean cache/
    ],
    intent: 'clean_temp',
    description: '清理临时文件'
  },

  // 网络
  networkConnections: {
    patterns: [
      /查看网络(?:连接|状态)/,
      /网络连接/,
      /show network(?: connections)?/,
      /network status/
    ],
    intent: 'network_connections',
    description: '查看网络连接'
  },
  testConnectivity: {
    patterns: [
      /测试(?:网络)?连通性/,
      /ping/,
      /test (?:network )?connectivity/
    ],
    intent: 'test_connectivity',
    description: '测试网络连通性'
  },

  // Docker
  listContainers: {
    patterns: [
      /列出(?:所有)?容器/,
      /容器列表/,
      /list (?:all )?containers/,
      /show containers/
    ],
    intent: 'list_containers',
    description: '列出所有容器'
  },
  containerLogs: {
    patterns: [
      /查看(?:容器)?日志/,
      /容器日志/,
      /show (?:container )?logs/
    ],
    intent: 'container_logs',
    description: '查看容器日志'
  }
};

async function parseIntent(input) {
  const normalizedInput = input.trim().toLowerCase();

  for (const [key, config] of Object.entries(INTENT_PATTERNS)) {
    for (const pattern of config.patterns) {
      const match = normalizedInput.match(pattern);
      if (match) {
        const result = {
          intent: config.intent,
          description: config.description,
          originalInput: input
        };

        // 提取参数
        if (config.extractParams && match.length > 1) {
          result.params = config.extractParams(match);
        }

        return result;
      }
    }
  }

  // 如果没有匹配到，返回通用意图
  return {
    intent: 'general',
    description: input,
    originalInput: input
  };
}

module.exports = { parseIntent };
