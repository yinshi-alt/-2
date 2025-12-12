#!/usr/bin/env node

/**
 * 产业大脑平台 - Vercel部署脚本
 * 
 * 使用方法：
 * node deploy-vercel.js [--prod] [--skip-build]
 * 
 * 参数说明：
 * --prod: 部署到生产环境（默认为预览环境）
 * --skip-build: 跳过构建步骤，直接部署
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// 解析命令行参数
const args = process.argv.slice(2);
const isProduction = args.includes('--prod');
const skipBuild = args.includes('--skip-build');

// 颜色输出函数
const colors = {
  red: (text) => `\x1b[31m${text}\x1b[0m`,
  green: (text) => `\x1b[32m${text}\x1b[0m`,
  yellow: (text) => `\x1b[33m${text}\x1b[0m`,
  blue: (text) => `\x1b[34m${text}\x1b[0m`,
  magenta: (text) => `\x1b[35m${text}\x1b[0m`,
  cyan: (text) => `\x1b[36m${text}\x1b[0m`,
  white: (text) => `\x1b[37m${text}\x1b[0m`
};

// 打印带颜色的消息
const log = {
  info: (message) => console.log(colors.blue(`[INFO] ${message}`)),
  success: (message) => console.log(colors.green(`[SUCCESS] ${message}`)),
  warning: (message) => console.log(colors.yellow(`[WARNING] ${message}`)),
  error: (message) => console.log(colors.red(`[ERROR] ${message}`)),
  step: (step, message) => console.log(colors.cyan(`[STEP ${step}] ${message}`))
};

// 执行命令并显示输出
function runCommand(command, description) {
  try {
    log.info(`执行命令: ${command}`);
    if (description) {
      log.info(`描述: ${description}`);
    }
    
    const output = execSync(command, { encoding: 'utf8', stdio: 'inherit' });
    return output;
  } catch (error) {
    log.error(`命令执行失败: ${command}`);
    log.error(`错误信息: ${error.message}`);
    process.exit(1);
  }
}

// 检查文件是否存在
function checkFileExists(filePath) {
  return fs.existsSync(filePath);
}

// 检查必要的依赖和文件
function checkPrerequisites() {
  log.step(1, '检查部署前置条件...');
  
  // 检查node_modules
  if (!checkFileExists('node_modules')) {
    log.info('安装根目录依赖...');
    runCommand('npm install', '安装根目录依赖');
  }
  
  // 检查前端node_modules
  if (!checkFileExists('frontend/node_modules')) {
    log.info('安装前端依赖...');
    runCommand('cd frontend && npm install', '安装前端依赖');
  }
  
  // 检查vercel.json
  if (!checkFileExists('vercel.json')) {
    log.error('vercel.json 文件不存在，请确保项目配置正确');
    process.exit(1);
  }
  
  // 检查package.json
  if (!checkFileExists('package.json')) {
    log.error('package.json 文件不存在，请确保项目配置正确');
    process.exit(1);
  }
  
  // 检查API文件
  if (!checkFileExists('api/index.js')) {
    log.error('api/index.js 文件不存在，请确保API服务文件正确');
    process.exit(1);
  }
  
  // 检查Vercel CLI
  try {
    runCommand('vercel --version', '检查Vercel CLI版本');
  } catch (error) {
    log.error('Vercel CLI 未安装，请先安装：npm i -g vercel');
    process.exit(1);
  }
  
  log.success('前置条件检查通过！');
}

// 构建前端应用
function buildFrontend() {
  if (skipBuild) {
    log.warning('跳过构建步骤，使用现有构建文件');
    return;
  }
  
  log.step(2, '构建前端应用...');
  
  try {
    // 清理旧的构建文件
    if (checkFileExists('frontend/dist')) {
      runCommand('rm -rf frontend/dist', '清理旧的构建文件');
    }
    
    // 执行构建
    runCommand('cd frontend && npm run build', '构建前端应用');
    
    // 检查构建结果
    if (!checkFileExists('frontend/dist/index.html')) {
      log.error('前端构建失败，未找到入口文件');
      process.exit(1);
    }
    
    log.success('前端构建完成！');
  } catch (error) {
    log.error('前端构建失败');
    process.exit(1);
  }
}

// 部署到Vercel
function deployToVercel() {
  log.step(3, '部署到Vercel...');
  
  const env = isProduction ? '--prod' : '';
  const command = `vercel ${env}`;
  
  try {
    log.info(`部署环境: ${isProduction ? '生产环境' : '预览环境'}`);
    runCommand(command, `部署到Vercel ${isProduction ? '生产环境' : '预览环境'}`);
    log.success('部署成功！');
  } catch (error) {
    log.error('部署失败');
    process.exit(1);
  }
}

// 显示部署后信息
function showDeploymentInfo() {
  log.step(4, '部署完成，显示项目信息...');
  
  log.info('项目信息:');
  log.info('- 项目名称: 产业大脑平台');
  log.info('- 框架: React + Vite');
  log.info('- 部署平台: Vercel');
  log.info('- 环境类型: ' + (isProduction ? '生产环境' : '预览环境'));
  
  log.info('\n管理命令:');
  log.info('- 查看项目: vercel ls');
  log.info('- 打开项目: vercel open');
  log.info('- 查看日志: vercel logs');
  log.info('- 删除项目: vercel rm [项目名称]');
  
  log.info('\n后续步骤:');
  log.info('1. 在Vercel控制台中配置环境变量（如需要）');
  log.info('2. 配置自定义域名（如需要）');
  log.info('3. 设置域名解析（如使用自定义域名）');
  log.info('4. 监控项目运行状态和性能');
}

// 主函数
function main() {
  console.log(colors.magenta('========================================'));
  console.log(colors.magenta('   产业大脑平台 - Vercel部署脚本'));
  console.log(colors.magenta('========================================\n'));
  
  // 显示部署信息
  log.info('部署配置:');
  log.info(`- 部署环境: ${isProduction ? '生产环境' : '预览环境'}`);
  log.info(`- 跳过构建: ${skipBuild ? '是' : '否'}`);
  
  console.log('');
  
  // 检查前置条件
  checkPrerequisites();
  
  // 构建前端应用
  buildFrontend();
  
  // 部署到Vercel
  deployToVercel();
  
  // 显示部署后信息
  showDeploymentInfo();
  
  console.log('\n');
  console.log(colors.green('========================================'));
  console.log(colors.green('         部署完成，感谢使用！'));
  console.log(colors.green('========================================'));
}

// 运行主函数
main();