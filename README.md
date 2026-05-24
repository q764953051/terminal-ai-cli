# Terminal AI CLI

终端 AI 助手，让你用自然语言执行系统管理任务。

## 核心特性

- **自然语言指令**：中英文指令，如"查看磁盘使用情况"、"找到占用端口 3000 的进程并杀掉"
- **安全机制**：防止危险操作（如 rm -rf /），执行前确认
- **命令历史学习**：越用越精准
- **跨平台支持**：Windows、macOS、Linux

## 安装

```bash
npm install -g terminal-ai-cli
```

## 使用

```bash
# 启动交互模式
tai

# 直接执行命令
tai "查看磁盘使用情况"
tai "找到占用端口 3000 的进程并杀掉"
tai "列出所有 Python 进程"

# 英文指令
tai "show disk usage"
tai "find process on port 3000 and kill it"
```

### 交互模式

```
$ tai

🤖 Terminal AI CLI v1.0.0
输入自然语言指令，我会帮你执行系统命令
输入 'exit' 或 'quit' 退出

tai> 查看磁盘使用情况

🔍 理解你的指令：查看磁盘使用情况
📝 生成的命令：df -h
⚠️  即将执行：df -h
确认执行？(y/n): y

Filesystem      Size   Used  Avail Capacity  Mounted on
/dev/disk1     465Gi  320Gi  145Gi    69%    /
devfs          190Ki  190Ki    0Bi   100%    /dev
...

✅ 命令执行成功

tai> 找到占用端口 3000 的进程并杀掉

🔍 理解你的指令：找到占用端口 3000 的进程并杀掉
📝 生成的命令：lsof -i :3000 | awk 'NR>1 {print $2}' | xargs kill -9
⚠️  危险操作警告！此命令可能会强制终止进程
确认执行？(y/n): n

❌ 操作已取消
```

## 安全机制

### 危险命令检测

系统会自动检测以下危险操作：

- `rm -rf /` - 删除根目录
- `chmod 777` - 开放所有权限
- `dd if=/dev/zero` - 磁盘写入
- `mkfs` - 格式化文件系统
- `:(){:|:&};:` - Fork bomb

### 确认机制

- 所有命令执行前都会展示
- 危险命令会有特殊警告
- 用户必须确认后才会执行

## 命令历史学习

系统会记录你的命令使用历史：

- 常用命令会优先推荐
- 相似指令会学习你的偏好
- 错误命令会被标记避免重复

```
# 查看命令历史
tai --history

# 清空历史
tai --clear-history
```

## 支持的指令类型

### 系统信息
- "查看系统信息" / "show system info"
- "查看内存使用" / "show memory usage"
- "查看 CPU 信息" / "show CPU info"

### 进程管理
- "列出所有进程" / "list all processes"
- "找到占用端口 X 的进程" / "find process on port X"
- "杀掉进程 X" / "kill process X"

### 文件操作
- "列出当前目录文件" / "list files in current directory"
- "查找大文件" / "find large files"
- "清理临时文件" / "clean temporary files"

### 网络工具
- "查看网络连接" / "show network connections"
- "测试网络连通性" / "test network connectivity"
- "查看 DNS 解析" / "check DNS resolution"

### Docker 容器
- "列出所有容器" / "list all containers"
- "查看容器日志" / "show container logs"
- "重启容器 X" / "restart container X"

## 架构

```
┌─────────────────────────────────────────┐
│           User Input (Natural Language)  │
└────────────────────┬────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────┐
│           AI Intent Parser              │
│  - 中文理解                              │
│  - 英文理解                              │
│  - 意图识别                              │
└────────────────────┬────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────┐
│           Command Generator             │
│  - 命令生成                              │
│  - 跨平台适配                            │
│  - 安全检查                              │
└────────────────────┬────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────┐
│           Safety Checker                │
│  - 危险命令检测                          │
│  - 权限检查                              │
│  - 用户确认                              │
└────────────────────┬────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────┐
│           Command Executor              │
│  - 命令执行                              │
│  - 结果格式化                            │
│  - 错误处理                              │
└────────────────────┬────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────┐
│           History Learner               │
│  - 命令记录                              │
│  - 偏好学习                              │
│  - 推荐优化                              │
└─────────────────────────────────────────┘
```

## 技术栈

- **运行时**：Node.js 18+
- **AI**：Codex (跨平台兼容性测试)
- **开发**：Aider (快速 Bug 修复)
- **包管理**：npm

## 测试

```bash
# 运行测试
npm test

# 运行跨平台测试
npm run test:cross-platform

# 覆盖率报告
npm run test:coverage
```

## Hacker News 首页推荐

本项目曾在 Hacker News 首页获得推荐，感谢社区的支持！

## License

MIT License
