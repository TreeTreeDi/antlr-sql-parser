#!/bin/bash

# SQL Pilot 项目初始化脚本

set -e

echo "🚀 SQL Pilot 项目初始化"
echo "======================="
echo ""

# 检查 Node.js 版本
echo "📦 检查 Node.js 版本..."
node_version=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$node_version" -lt 18 ]; then
    echo "❌ 错误: 需要 Node.js >= 18"
    echo "当前版本: $(node -v)"
    exit 1
fi
echo "✅ Node.js 版本: $(node -v)"
echo ""

# 检查 pnpm
echo "📦 检查 pnpm..."
if ! command -v pnpm &> /dev/null; then
    echo "❌ 错误: 未找到 pnpm"
    echo "请运行: npm install -g pnpm"
    exit 1
fi
echo "✅ pnpm 版本: $(pnpm -v)"
echo ""

# 安装依赖
echo "📦 安装依赖..."
pnpm install
echo "✅ 依赖安装完成"
echo ""

# 检查 ANTLR4
echo "🔍 检查 ANTLR4..."
if command -v antlr4 &> /dev/null; then
    echo "✅ 找到 antlr4 命令"
elif [ -n "$ANTLR4_JAR" ] && [ -f "$ANTLR4_JAR" ]; then
    echo "✅ 找到 ANTLR4 jar 文件: $ANTLR4_JAR"
else
    echo "⚠️  未找到 ANTLR4"
    echo ""
    echo "请选择一种方式安装 ANTLR4:"
    echo "1. npm install -g antlr4"
    echo "2. 下载 antlr-4.13.1-complete.jar 并设置环境变量:"
    echo "   export ANTLR4_JAR=/path/to/antlr-4.13.1-complete.jar"
    echo ""
    echo "详见: https://www.antlr.org/"
    echo ""
    read -p "是否继续？(安装 ANTLR4 后可重新运行此脚本) [y/N] " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi
echo ""

# 生成 ANTLR parser
echo "🔨 生成 ANTLR Parser..."
cd packages/mysql-antlr
if pnpm gen:parser; then
    echo "✅ Parser 生成成功"
else
    echo "⚠️  Parser 生成失败"
    echo "请确保已正确安装 ANTLR4"
fi
cd ../..
echo ""

# 构建项目
echo "🔨 构建项目..."
pnpm build
echo "✅ 构建完成"
echo ""

# 运行测试
echo "🧪 运行测试..."
if pnpm test; then
    echo "✅ 所有测试通过"
else
    echo "⚠️  部分测试失败（这可能是正常的，如果 parser 未正确生成）"
fi
echo ""

echo "🎉 初始化完成！"
echo ""
echo "接下来你可以:"
echo "  - pnpm dev           # 开发模式"
echo "  - pnpm test          # 运行测试"
echo "  - pnpm build         # 构建项目"
echo ""
echo "详见 README.md"
