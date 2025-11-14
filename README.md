# SQL Pilot

基于 React + Monaco + ANTLR + Node 的 MySQL 智能 SQL 编辑器。

## 特性

- ✨ **智能补全**: 基于 ANTLR 语法树的上下文感知补全
- 🔍 **实时语法检查**: 即时发现并提示 SQL 语法错误
- 📊 **多表支持**: 支持 JOIN 场景下的多表列补全
- 🎯 **精确定位**: 根据光标位置智能判断补全类型

## 项目结构

```
sql-pilot/
├── packages/
│   ├── shared/          # 共享类型定义
│   ├── mysql-antlr/     # ANTLR MySQL 语法定义
│   └── parser-worker/   # 核心解析逻辑
├── apps/               # (待创建)
│   ├── web/            # React 前端应用
│   └── server/         # Node 后端服务
└── README.md
```

## 快速开始

### 环境要求

- Node.js >= 18
- pnpm >= 8
- Java >= 8 (用于生成 ANTLR parser)

### 1. 安装依赖

```bash
pnpm install
```

### 2. 生成 ANTLR Parser

在运行测试或构建项目之前，需要先生成 ANTLR parser：

```bash
# 安装 ANTLR4 工具 (选择一种方式)

# 方式 1: 使用 npm 全局安装
npm install -g antlr4

# 方式 2: 下载 ANTLR jar 文件
# 访问 https://www.antlr.org/download.html
# 下载 antlr-4.13.1-complete.jar
# 设置环境变量: export ANTLR4_JAR=/path/to/antlr-4.13.1-complete.jar

# 生成 parser
cd packages/mysql-antlr
pnpm gen:parser
cd ../..
```

### 3. 构建项目

```bash
pnpm build
```

### 4. 运行测试

```bash
# 运行所有测试
pnpm test

# 运行 parser-worker 的测试
pnpm --filter @sql-pilot/parser-worker test

# 监听模式
pnpm --filter @sql-pilot/parser-worker test:watch
```

## 开发指南

### 核心模块说明

#### @sql-pilot/shared

共享类型定义，包括：
- `ParserContext`: 解析器上下文
- `SqlClause`: SQL 子句类型枚举
- `ParserError`: 解析错误信息

#### @sql-pilot/mysql-antlr

ANTLR MySQL 语法定义：
- `grammar/MySqlLexer.g4`: 词法规则
- `grammar/MySqlParser.g4`: 语法规则
- `scripts/generate-parser.js`: Parser 生成脚本

**重要**: 生成的 parser 文件 (`src/generated/`) 不应手动编辑。

#### @sql-pilot/parser-worker

核心解析逻辑，主要功能：

1. **SQL 解析**: 使用 ANTLR 构建语法树
2. **光标定位**: `findNodeByOffset()` 定位光标所在节点
3. **子句检测**: `computeClause()` 判断当前 SQL 子句类型
4. **上下文提取**: `extractTableContext()` 提取表/库/别名信息
5. **Token 推断**: `getExpectedTokenKinds()` 获取期望的 token 类型

主入口函数：

```typescript
import { getParserContext } from '@sql-pilot/parser-worker';

const result = await getParserContext({
  sql: 'SELECT u.name FROM users u WHERE u.',
  cursorOffset: 38,
});

console.log(result.context);
// {
//   clause: 'WHERE',
//   expectedTokenKinds: ['IDENTIFIER'],
//   table: 'users',
//   tableAlias: 'u',
//   ...
// }
```

### 常用命令

```bash
# 开发模式（监听文件变化）
pnpm dev

# 构建所有包
pnpm build

# 运行测试
pnpm test

# 类型检查
pnpm type-check

# 清理生成文件
pnpm --filter @sql-pilot/mysql-antlr clean
```

## 下一步计划

当前已完成 **Phase 1-4**（基础架构 + ANTLR + parser-worker）。

接下来的开发阶段：

- [ ] **Phase 5**: 前端 React + Monaco 集成
- [ ] **Phase 6**: Node 后端元数据 API
- [ ] **Phase 7**: 语法错误 markers 集成

详见 [CLAUDE.md](./CLAUDE.md)

## 技术栈

- **前端**（待实现）: React, Vite, Monaco Editor
- **后端**（待实现）: Node.js, Fastify
- **解析器**: ANTLR4, antlr4-c3
- **测试**: Vitest
- **包管理**: pnpm workspace

## 贡献

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT
