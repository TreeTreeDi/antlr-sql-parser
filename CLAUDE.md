# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

**sql-pilot** 是一个基于 React + Monaco + ANTLR + Node 的 MySQL 智能 SQL 编辑器。

核心能力：
- 基于 ANTLR 语法树的智能补全（库/表/列/函数）
- 实时语法检查与错误提示
- 上下文感知的补全建议（根据 SQL 子句动态调整）

## 架构设计

### Monorepo 结构
项目采用 **pnpm workspace + Vite** 的 monorepo 架构：

- `apps/web`: React 前端应用（Monaco 编辑器 + Worker 调用）
- `apps/server`: Node 后端（Fastify/Express，提供元数据 API）
- `packages/parser-worker`: Web Worker 封装（ANTLR 解析 → ParserContext）
- `packages/mysql-antlr`: ANTLR 语法定义与生成的 parser/lexer
- `packages/shared`: 共享类型定义（`ParserContext` 等）
- `packages/tests`: 公共 Vitest 配置（可选）

### 核心数据流

```
用户输入 SQL
  ↓
Monaco 触发 completion
  ↓
apps/web 调用 parser-worker.getParserContext(sql, cursorOffset)
  ↓
Worker 内部：ANTLR parse → 定位光标节点 → 计算 ParserContext
  ↓
apps/web 根据 ParserContext.clause 决定补全策略
  ↓
调用 apps/server 的元数据 API（/tables、/columns 等）
  ↓
返回补全建议给 Monaco
```

### 关键类型定义

所有共享类型在 `packages/shared` 中定义：

```ts
// ParserContext - Worker 的核心输出
export type SqlClause =
  | 'STATEMENT_START'
  | 'SELECT'
  | 'FROM'
  | 'WHERE'
  | 'JOIN_ON'
  | 'GROUP_BY'
  | 'ORDER_BY'
  | 'LIMIT'
  | 'FUNCTION_ARG';

export interface ParserContext {
  clause: SqlClause;
  expectedTokenKinds: string[];  // ANTLR 期望的 token 类型
  tokenPrefix?: string;          // 当前输入前缀

  db?: string;
  table?: string;
  tableAlias?: string;

  leftTable?: string;   // JOIN 场景
  rightTable?: string;
}
```

## 开发指南

### 环境要求
- Node.js >= 18
- pnpm >= 8
- ANTLR4 工具链（生成 parser/lexer）

### 常用命令

```bash
# 初始化项目
pnpm install

# 开发模式（前后端同时启动）
pnpm dev

# 单独启动前端
pnpm --filter @sql-pilot/web dev

# 单独启动后端
pnpm --filter @sql-pilot/server dev

# 构建
pnpm build

# 测试（全量）
pnpm test

# 测试单个包
pnpm --filter @sql-pilot/parser-worker test

# 测试单个文件
pnpm --filter @sql-pilot/parser-worker test -- parserContext.test.ts

# 生成 ANTLR parser（在 packages/mysql-antlr 中）
cd packages/mysql-antlr
pnpm gen:parser
```

### ANTLR 语法生成

在 `packages/mysql-antlr` 中：
1. `.g4` 文件定义语法规则
2. 运行 `pnpm gen:parser` 生成 `MySqlLexer.ts` 和 `MySqlParser.ts`
3. **不要手动编辑生成的文件**

## 模块职责

### `packages/parser-worker`
**核心职责**：将 SQL + 光标位置 → ParserContext

关键函数：
- `getParserContext(req: ParserRequest): Promise<ParserContext>`
  - 内部调用 ANTLR parser 构建语法树
  - `findNodeByOffset(tree, offset)` 定位光标所在节点
  - `computeClause(node)` 判断当前 SQL 子句类型
  - `computeExpectedTokenKinds(parser)` 获取 ANTLR 期望的 token
  - `computeContextFromTree(tree, node)` 提取表/库/别名信息

**单元测试重点**：
- 不同 SQL + 光标位置的 ParserContext 准确性
- 语法错误场景的 error 信息收集

### `apps/web`
**核心职责**：Monaco 编辑器集成 + 补全决策

关键逻辑：
- `decideCompletionFromContext(ctx: ParserContext)` - 根据 clause 决定调用哪个 API
  - `clause === 'SELECT'` → 调 `/columns` 补列名 + 函数
  - `clause === 'FROM'` → 调 `/tables` 补表名
  - `clause === 'JOIN_ON'` → 调 `/columns` 补 join 条件
- Monaco `completionItemProvider` 注册

**单元测试重点**：
- 决策逻辑的纯函数测试（mock Worker 返回值）
- 不同 ParserContext 映射到正确的 API 调用

### `apps/server`
**核心职责**：提供元数据 API

接口规范：
- `GET /schemas` - 返回可用数据库列表
- `GET /tables?db=x&prefix=y` - 返回表列表（支持前缀过滤）
- `GET /columns?table=t&prefix=p` - 返回列列表（支持前缀过滤）

**实现阶段**：
1. Phase 1: in-memory mock 数据
2. Phase 2: 接入真实 MySQL 连接

**单元测试重点**：
- 前缀过滤逻辑正确性
- API 响应格式一致性

## 测试策略

使用 **Vitest** 进行全链路测试覆盖：

1. **packages/parser-worker**：
   - 各种 SQL 场景的 ParserContext 计算
   - 语法错误的 error 信息提取

2. **apps/web**：
   - `decideCompletionFromContext` 的决策逻辑
   - Monaco 集成的回归测试

3. **apps/server**：
   - 元数据 API 的过滤与返回

## 开发阶段规划

### Phase 1: 基础脚手架
- [ ] pnpm workspace 初始化
- [ ] Vite + React 前端模板
- [ ] Node + Fastify 后端模板
- [ ] Vitest 配置

### Phase 2: Monaco 集成
- [ ] `SqlEditor` 组件（基本语法高亮）
- [ ] 固定 keyword 补全（不调 Worker）

### Phase 3: ANTLR 解析层
- [ ] 引入 MySQL grammar
- [ ] 生成 lexer/parser
- [ ] 基本 parse 功能测试

### Phase 4: ParserContext 实现
- [ ] `findNodeByOffset` 光标定位
- [ ] `computeClause` 子句判断
- [ ] `computeExpectedTokenKinds` 期望 token
- [ ] `computeContextFromTree` 表/库提取

### Phase 5: 前端补全逻辑
- [ ] Worker 调用集成
- [ ] `decideCompletionFromContext` 实现
- [ ] 按 clause 调用不同 API

### Phase 6: 后端元数据 API
- [ ] in-memory mock 实现
- [ ] `/schemas`、`/tables`、`/columns` 接口

### Phase 7: 语法错误与 markers
- [ ] 解析错误收集
- [ ] Monaco markers 集成

## 注意事项

### ANTLR 相关
- 生成的 parser/lexer 文件不要手动修改
- 语法调整后需重新运行 `gen:parser`
- 注意 ANTLR 的 error recovery 机制影响 `getExpectedTokens`

### Worker 相关
- Worker 内不能访问 DOM
- 大文件解析考虑分片处理
- 错误需序列化后传回主线程

### Monaco 相关
- `setModelMarkers` 需及时清理旧 markers
- completionItemProvider 的 `triggerCharacters` 设置影响触发时机
- 补全建议的 `range` 计算需考虑当前 token 前缀

### 性能考虑
- Worker 解析大 SQL 时考虑 debounce
- Monaco 补全建议数量控制（<100 条）
- 元数据 API 增加缓存层
