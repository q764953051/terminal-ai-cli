#!/usr/bin/env node

const { program } = require('commander');
const chalk = require('chalk');
const { runInteractive, runDirect } = require('../src/index');

program
  .name('tai')
  .description('Terminal AI CLI - 用自然语言执行系统管理任务')
  .version('1.0.0');

program
  .argument('[command]', '自然语言指令')
  .option('-i, --interactive', '交互模式')
  .option('--history', '查看命令历史')
  .option('--clear-history', '清空命令历史')
  .action(async (command, options) => {
    if (options.history) {
      showHistory();
      return;
    }

    if (options.clearHistory) {
      clearHistory();
      return;
    }

    if (options.interactive || !command) {
      await runInteractive();
    } else {
      await runDirect(command);
    }
  });

function showHistory() {
  const history = require('../src/history');
  const records = history.getAll();

  if (records.length === 0) {
    console.log(chalk.yellow('暂无命令历史'));
    return;
  }

  console.log(chalk.bold('\n命令历史：\n'));
  records.forEach((record, index) => {
    console.log(`${chalk.gray(`${index + 1}.`)} ${record.command}`);
    console.log(`   ${chalk.gray(record.timestamp)}`);
    console.log();
  });
}

function clearHistory() {
  const history = require('../src/history');
  history.clear();
  console.log(chalk.green('命令历史已清空'));
}

program.parse();
