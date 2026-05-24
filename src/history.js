/**
 * 命令历史管理器
 * 记录和学习用户命令使用模式
 */

const fs = require('fs');
const path = require('path');
const os = require('os');

// 历史文件路径
const HISTORY_FILE = path.join(os.homedir(), '.tai', 'history.json');

// 确保目录存在
function ensureDirectory() {
  const dir = path.dirname(HISTORY_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// 读取历史
function readHistory() {
  ensureDirectory();

  if (!fs.existsSync(HISTORY_FILE)) {
    return [];
  }

  try {
    const data = fs.readFileSync(HISTORY_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

// 写入历史
function writeHistory(history) {
  ensureDirectory();
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(history, null, 2));
}

// 记录命令
function recordCommand(record) {
  const history = readHistory();

  // 添加记录
  history.push({
    ...record,
    timestamp: record.timestamp || new Date().toISOString()
  });

  // 限制历史记录数量（保留最近 1000 条）
  if (history.length > 1000) {
    history.splice(0, history.length - 1000);
  }

  writeHistory(history);
}

// 获取所有历史
function getAll() {
  return readHistory();
}

// 获取最近的历史
function getRecent(count = 10) {
  const history = readHistory();
  return history.slice(-count);
}

// 搜索历史
function search(keyword) {
  const history = readHistory();
  const lowerKeyword = keyword.toLowerCase();

  return history.filter(record =>
    record.input.toLowerCase().includes(lowerKeyword) ||
    record.command.toLowerCase().includes(lowerKeyword) ||
    (record.intent && record.intent.toLowerCase().includes(lowerKeyword))
  );
}

// 获取常用命令
function getFrequentCommands(limit = 10) {
  const history = readHistory();
  const commandCount = {};

  history.forEach(record => {
    const cmd = record.command;
    commandCount[cmd] = (commandCount[cmd] || 0) + 1;
  });

  // 按频率排序
  return Object.entries(commandCount)
    .sort(([, a], [, b]) => b - a)
    .slice(0, limit)
    .map(([command, count]) => ({ command, count }));
}

// 获取成功率
function getSuccessRate() {
  const history = readHistory();
  if (history.length === 0) return 0;

  const successCount = history.filter(r => r.success).length;
  return (successCount / history.length * 100).toFixed(1);
}

// 清空历史
function clear() {
  writeHistory([]);
}

// 删除特定记录
function remove(index) {
  const history = readHistory();
  if (index >= 0 && index < history.length) {
    history.splice(index, 1);
    writeHistory(history);
    return true;
  }
  return false;
}

// 导出历史
function exportHistory(format = 'json') {
  const history = readHistory();

  if (format === 'json') {
    return JSON.stringify(history, null, 2);
  }

  if (format === 'csv') {
    const headers = 'timestamp,input,command,success\n';
    const rows = history.map(r =>
      `${r.timestamp},"${r.input}","${r.command}",${r.success}`
    ).join('\n');
    return headers + rows;
  }

  return history;
}

module.exports = {
  recordCommand,
  getAll,
  getRecent,
  search,
  getFrequentCommands,
  getSuccessRate,
  clear,
  remove,
  exportHistory
};
