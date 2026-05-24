const inquirer = require('inquirer');
const chalk = require('chalk');
const ora = require('ora');
const { parseIntent } = require('./parser');
const { generateCommand } = require('./generator');
const { checkSafety } = require('./safety');
const { executeCommand } = require('./executor');
const { recordCommand } = require('./history');

async function runInteractive() {
  console.log(chalk.bold.blue('\n🤖 Terminal AI CLI v1.0.0'));
  console.log(chalk.gray('输入自然语言指令，我会帮你执行系统命令'));
  console.log(chalk.gray("输入 'exit' 或 'quit' 退出\n"));

  while (true) {
    try {
      const { input } = await inquirer.prompt([
        {
          type: 'input',
          name: 'input',
          message: chalk.cyan('tai> '),
          prefix: ''
        }
      ]);

      if (input.toLowerCase() === 'exit' || input.toLowerCase() === 'quit') {
        console.log(chalk.yellow('\nGoodbye! 👋\n'));
        break;
      }

      if (!input.trim()) continue;

      await processCommand(input);
    } catch (error) {
      if (error.isTtyError) {
        console.error(chalk.red('终端错误'));
      } else {
        console.error(chalk.red(`错误: ${error.message}`));
      }
    }
  }
}

async function runDirect(command) {
  await processCommand(command);
}

async function processCommand(input) {
  const spinner = ora('理解你的指令...').start();

  try {
    // 解析意图
    const intent = await parseIntent(input);
    spinner.text = '生成命令...';

    // 生成命令
    const command = await generateCommand(intent);
    spinner.stop();

    console.log(chalk.blue(`\n🔍 理解你的指令：${intent.description}`));
    console.log(chalk.blue(`📝 生成的命令：${chalk.bold(command)}`));

    // 安全检查
    const safetyResult = checkSafety(command);

    if (safetyResult.dangerous) {
      console.log(chalk.red(`\n⚠️  危险操作警告！${safetyResult.warning}`));
    }

    // 确认执行
    const { confirm } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'confirm',
        message: safetyResult.dangerous
          ? chalk.red('确认执行？(危险操作)')
          : '确认执行？',
        default: false
      }
    ]);

    if (!confirm) {
      console.log(chalk.yellow('\n❌ 操作已取消'));
      return;
    }

    // 执行命令
    spinner.start('执行命令...');
    const result = await executeCommand(command);
    spinner.stop();

    if (result.success) {
      console.log(chalk.green('\n✅ 命令执行成功\n'));
      if (result.output) {
        console.log(result.output);
      }
    } else {
      console.log(chalk.red(`\n❌ 命令执行失败: ${result.error}`));
    }

    // 记录历史
    recordCommand({
      input,
      command,
      intent: intent.description,
      success: result.success,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    spinner.stop();
    console.error(chalk.red(`\n错误: ${error.message}`));
  }
}

module.exports = { runInteractive, runDirect };
