#!/usr/bin/env node

/**
 * ANTLR Parser 生成脚本
 *
 * 使用前需要安装 antlr4:
 * 1. 安装 Java (JRE >= 8)
 * 2. 下载 antlr-4.13.1-complete.jar
 * 3. 设置环境变量 ANTLR4_JAR 指向 jar 文件路径
 *
 * 或者使用 npm 全局安装:
 * npm install -g antlr4
 */

import { execSync } from 'child_process';
import { existsSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const projectRoot = join(__dirname, '..');
const grammarDir = join(projectRoot, 'grammar');
const outputDir = join(projectRoot, 'src', 'generated');

// 创建输出目录
if (!existsSync(outputDir)) {
  mkdirSync(outputDir, { recursive: true });
}

console.log('生成 ANTLR Parser...');
console.log('语法文件目录:', grammarDir);
console.log('输出目录:', outputDir);

try {
  // 检查是否有 ANTLR4_JAR 环境变量
  const antlr4Jar = process.env.ANTLR4_JAR;

  let command;
  if (antlr4Jar && existsSync(antlr4Jar)) {
    // 使用 Java jar 方式
    command = `java -jar "${antlr4Jar}" -Dlanguage=JavaScript -o "${outputDir}" -visitor -no-listener "${grammarDir}/MySqlLexer.g4" "${grammarDir}/MySqlParser.g4"`;
  } else {
    // 尝试使用 Homebrew 安装的 antlr 命令（优先）或 npm 全局安装的 antlr4 命令
    const antlrCmd = existsSync('/opt/homebrew/bin/antlr') ? 'antlr' : 'antlr4';
    command = `${antlrCmd} -Dlanguage=JavaScript -o "${outputDir}" -visitor -no-listener "${grammarDir}/MySqlLexer.g4" "${grammarDir}/MySqlParser.g4"`;
  }

  console.log('执行命令:', command);
  execSync(command, { stdio: 'inherit' });

  console.log('✅ Parser 生成成功!');
  console.log('生成的文件位于:', outputDir);
} catch (error) {
  console.error('❌ Parser 生成失败:');
  console.error(error.message);
  console.error('\n请确保已安装 ANTLR4:');
  console.error('方式 1: 下载 antlr-4.13.1-complete.jar 并设置 ANTLR4_JAR 环境变量');
  console.error('方式 2: npm install -g antlr4');
  console.error('\n详见: https://www.antlr.org/');
  process.exit(1);
}
