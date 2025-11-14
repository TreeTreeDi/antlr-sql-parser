# 项目结构文档

## 目录树

```
sql-pilot/
├── packages/                          # 模块包目录
│   ├── shared/                        # 共享类型定义
│   │   ├── src/
│   │   │   ├── types.ts              # ParserContext, SqlClause 等核心类型
│   │   │   └── index.ts              # 导出入口
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── mysql-antlr/                   # ANTLR 语法定义
│   │   ├── grammar/
│   │   │   ├── MySqlLexer.g4         # MySQL 词法规则
│   │   │   └── MySqlParser.g4        # MySQL 语法规则
│   │   ├── scripts/
│   │   │   └── generate-parser.js    # Parser 生成脚本
│   │   ├── src/
│   │   │   ├── generated/            # ⚠️ 生成的 parser（不提交到 git）
│   │   │   └── index.ts              # Parser 封装与导出
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── README.md
│   │
│   └── parser-worker/                 # 核心解析逻辑
│       ├── src/
│       │   ├── __tests__/            # 单元测试
│       │   │   ├── parser.test.ts
│       │   │   ├── nodeLocator.test.ts
│       │   │   ├── clauseDetector.test.ts
│       │   │   └── integration.test.ts
│       │   ├── parser.ts             # ANTLR parser 封装
│       │   ├── nodeLocator.ts        # 光标节点定位
│       │   ├── clauseDetector.ts     # SQL 子句类型检测
│       │   ├── contextExtractor.ts   # 上下文信息提取
│       │   ├── tokenExpectation.ts   # Token 期望推断
│       │   └── index.ts              # 主入口（getParserContext）
│       ├── package.json
│       ├── tsconfig.json
│       └── README.md
│
├── apps/                              # 应用目录（待创建）
│   ├── web/                          # React 前端（Phase 5）
│   └── server/                       # Node 后端（Phase 6）
│
├── scripts/
│   └── setup.sh                      # 项目初始化脚本
│
├── examples/
│   └── basic-usage.ts                # parser-worker 使用示例
│
├── docs/
│   └── PROJECT_STRUCTURE.md          # 本文档
│
├── package.json                       # 根 package.json（workspace 配置）
├── pnpm-workspace.yaml               # pnpm workspace 配置
├── tsconfig.json                     # 根 TypeScript 配置
├── vitest.config.ts                  # Vitest 测试配置
├── .eslintrc.json                    # ESLint 配置
├── .gitignore                        # Git 忽略规则
├── .npmrc                            # npm/pnpm 配置
├── CLAUDE.md                         # Claude Code 使用指南
└── README.md                         # 项目说明文档
```

## 模块依赖关系

```
@sql-pilot/parser-worker
  ├─ @sql-pilot/mysql-antlr
  │   └─ antlr4 (runtime)
  └─ @sql-pilot/shared
```

## 核心文件说明

### packages/shared/src/types.ts
定义整个项目的共享类型：
- `SqlClause`: SQL 子句枚举（SELECT, FROM, WHERE, JOIN_ON 等）
- `ParserContext`: 解析器上下文（包含子句类型、期望 token、表信息等）
- `ParserRequest`: 解析请求（SQL + 光标位置）
- `ParserResult`: 解析结果（上下文 + 错误列表）
- `ParserError`: 语法错误信息

### packages/mysql-antlr/grammar/
包含 ANTLR4 语法定义文件：
- **MySqlLexer.g4**: 定义 SQL 的词法规则（关键字、标识符、运算符等）
- **MySqlParser.g4**: 定义 SQL 的语法规则（SELECT 语句结构、JOIN、WHERE 等）

这些 `.g4` 文件通过 `pnpm gen:parser` 生成 JavaScript 版本的 lexer 和 parser。

### packages/parser-worker/src/
核心解析逻辑的实现：

#### parser.ts
- `parseSQL()`: 使用 ANTLR 解析 SQL，返回语法树
- `CustomErrorListener`: 自定义错误监听器，收集语法错误
- `getTokenPosition()`: 获取 token 的位置信息

#### nodeLocator.ts
- `findNodeByOffset()`: 根据光标字符偏移量定位语法树节点
- `getTokenPrefix()`: 提取光标前的 token 前缀（用于过滤补全）
- `findParentNode()`: 向上遍历查找特定类型的父节点
- `getRuleName()`: 获取节点的规则名称

#### clauseDetector.ts
- `computeClause()`: 根据节点判断当前所在的 SQL 子句类型
- `isInJoinContext()`: 判断是否在 JOIN 上下文中
- `isInFunctionContext()`: 判断是否在函数调用上下文中

#### contextExtractor.ts
- `extractTableContext()`: 从语法树提取表相关信息
- `extractFromClauseTables()`: 提取 FROM 子句中的表
- `extractJoinTables()`: 提取 JOIN 子句中的表
- `extractTableInfo()`: 提取单个表的名称、别名、库名

#### tokenExpectation.ts
- `getExpectedTokenKinds()`: 获取当前位置期望的 token 类型
- `getCodeCompletionSuggestions()`: 使用 antlr4-c3 获取补全建议（待完善）

#### index.ts
主入口，导出：
- `getParserContext()`: 核心 API，将 SQL + 光标位置转换为 ParserContext

## 数据流

```
用户输入 SQL + 光标位置
          ↓
    getParserContext()
          ↓
      parseSQL()  ←──── ANTLR Grammar (.g4)
          ↓
    [语法树 + 错误]
          ↓
   findNodeByOffset()
          ↓
    [光标所在节点]
          ↓
   ┌──────┴──────┐
   ↓             ↓
computeClause()  extractTableContext()
   ↓             ↓
[子句类型]     [表信息]
   ↓             ↓
   └──────┬──────┘
          ↓
    ParserContext
    {
      clause: 'SELECT',
      table: 'users',
      tableAlias: 'u',
      expectedTokenKinds: ['IDENTIFIER'],
      ...
    }
```

## 开发阶段

### ✅ 已完成
- **Phase 1**: Monorepo 基础脚手架
- **Phase 2**: 共享类型定义（@sql-pilot/shared）
- **Phase 3**: ANTLR 语法定义（@sql-pilot/mysql-antlr）
- **Phase 4**: Parser Worker 核心逻辑（@sql-pilot/parser-worker）

### 🔜 待开发
- **Phase 5**: React + Monaco 编辑器集成（apps/web）
- **Phase 6**: Node 元数据 API（apps/server）
- **Phase 7**: 语法错误 markers 与 UI 集成

## 关键注意事项

### ANTLR Parser 生成
生成的文件位于 `packages/mysql-antlr/src/generated/`：
- ✅ 已在 `.gitignore` 中排除
- ⚠️ **不要手动编辑生成的文件**
- 🔧 修改语法需编辑 `.g4` 文件后重新运行 `pnpm gen:parser`

### TypeScript 项目引用
使用 TypeScript 的 `composite` 模式：
- 每个包都有自己的 `tsconfig.json`
- parser-worker 通过 `references` 引用 shared 和 mysql-antlr
- 增量编译，提高构建速度

### 测试策略
采用三层测试：
1. **单元测试**: 测试单个函数（parser.test.ts, nodeLocator.test.ts 等）
2. **集成测试**: 测试完整流程（integration.test.ts）
3. **示例验证**: 通过 examples/ 验证实际使用场景

## 快速参考

### 添加新的 SQL 子句支持
1. 在 `packages/shared/src/types.ts` 添加新的 `SqlClause` 类型
2. 在 `packages/mysql-antlr/grammar/MySqlParser.g4` 添加语法规则
3. 重新生成 parser: `cd packages/mysql-antlr && pnpm gen:parser`
4. 在 `packages/parser-worker/src/clauseDetector.ts` 添加检测逻辑
5. 编写测试验证

### 调试解析问题
1. 使用 `examples/basic-usage.ts` 快速验证
2. 检查 `parseSQL()` 返回的错误列表
3. 使用 `findNodeByOffset()` 验证节点定位是否正确
4. 在测试中添加 `console.log(getRuleName(node))` 查看节点类型
