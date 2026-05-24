/**
 * 安全检查器
 * 检测危险命令并提供警告
 */

// 危险命令模式
const DANGEROUS_PATTERNS = [
  {
    pattern: /rm\s+(-[rf]+\s+)?\/(?:\s|$)/,
    warning: '删除根目录可能导致系统崩溃',
    severity: 'critical'
  },
  {
    pattern: /rm\s+(-[rf]+\s+)?\*$/,
    warning: '删除当前目录所有文件',
    severity: 'high'
  },
  {
    pattern: /chmod\s+777/,
    warning: '开放所有权限存在安全风险',
    severity: 'medium'
  },
  {
    pattern: /dd\s+if=\/dev\/(zero|random)/,
    warning: '磁盘写入操作可能损坏数据',
    severity: 'critical'
  },
  {
    pattern: /mkfs/,
    warning: '格式化文件系统将删除所有数据',
    severity: 'critical'
  },
  {
    pattern: /:\(\)\{.*:\|:.*\}/,
    warning: 'Fork bomb 会导致系统崩溃',
    severity: 'critical'
  },
  {
    pattern: />\s*\/dev\/sd[a-z]/,
    warning: '直接写入磁盘设备可能损坏数据',
    severity: 'critical'
  },
  {
    pattern: /kill\s+-9\s+1\b/,
    warning: '杀掉 init 进程会导致系统崩溃',
    severity: 'critical'
  },
  {
    pattern: /shutdown/,
    warning: '系统关机命令',
    severity: 'medium'
  },
  {
    pattern: /reboot/,
    warning: '系统重启命令',
    severity: 'medium'
  }
];

// 需要 root 权限的命令
const PRIVILEGED_PATTERNS = [
  /sudo/,
  /su\s/,
  /apt\s+install/,
  /yum\s+install/,
  /npm\s+install\s+-g/,
  /pip\s+install/
];

function checkSafety(command) {
  const normalizedCommand = command.trim().toLowerCase();

  // 检查危险命令
  for (const { pattern, warning, severity } of DANGEROUS_PATTERNS) {
    if (pattern.test(command)) {
      return {
        dangerous: true,
        warning,
        severity,
        reason: 'dangerous_command'
      };
    }
  }

  // 检查需要特权的命令
  for (const pattern of PRIVILEGED_PATTERNS) {
    if (pattern.test(command)) {
      return {
        dangerous: false,
        warning: '此命令可能需要管理员权限',
        severity: 'low',
        reason: 'privileged_command',
        needsSudo: true
      };
    }
  }

  // 检查命令长度（防止注入）
  if (command.length > 1000) {
    return {
      dangerous: true,
      warning: '命令过长，可能存在注入风险',
      severity: 'medium',
      reason: 'command_too_long'
    };
  }

  // 检查特殊字符（防止命令注入）
  const suspiciousChars = /[;&|`$(){}!]/;
  if (suspiciousChars.test(command)) {
    return {
      dangerous: false,
      warning: '命令包含特殊字符，请仔细检查',
      severity: 'low',
      reason: 'suspicious_chars',
      needsReview: true
    };
  }

  return {
    dangerous: false,
    warning: null,
    severity: 'none',
    reason: 'safe'
  };
}

module.exports = { checkSafety };
