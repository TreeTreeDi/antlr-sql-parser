# @sql-pilot/parser-worker

SQL 解析 Worker 核心逻辑 - 将 SQL + 光标位置转换为 ParserContext。

## 核心功能

### `getParserContext(request: ParserRequest): Promise<ParserResult>`

主要输入：
- `sql`: SQL 语句
- `cursorOffset`: 光标位置（字符偏移量）

主要输出：
- `context`: ParserContext 对象
  - `clause`: 当前所在的 SQL 子句（SELECT/FROM/WHERE/JOIN_ON 等）
  - `expectedTokenKinds`: ANTLR 期望的 token 类型
  - `tokenPrefix`: 当前输入前缀
  - `table`/`db`/`tableAlias`: 上下文表信息
- `errors`: 语法错误列表

## 内部实现

### 1. 解析 SQL
使用 ANTLR parser 构建语法树。

### 2. 定位光标节点
`findNodeByOffset(tree, offset)` - 根据字符偏移量定位语法树中的节点。

### 3. 计算子句类型
`computeClause(node)` - 根据节点在语法树中的位置判断所属子句：
- 在 selectElements 下 → 'SELECT'
- 在 fromClause 下 → 'FROM'
- 在 whereClause 下 → 'WHERE'
- 在 joinPart/ON 下 → 'JOIN_ON'

### 4. 提取上下文信息
`computeContextFromTree(tree, node)` - 从语法树提取：
- 当前使用的数据库名
- 当前操作的表名及别名
- JOIN 场景下的多表信息

### 5. 获取期望 token
使用 antlr4-c3 库的代码补全核心（CodeCompletionCore）获取当前位置期望的 token 类型。

## 使用示例

```typescript
import { getParserContext } from '@sql-pilot/parser-worker';

const result = await getParserContext({
  sql: 'SELECT u.name FROM users u WHERE u.',
  cursorOffset: 38, // 光标在 "u." 之后
});

console.log(result.context);
// {
//   clause: 'WHERE',
//   expectedTokenKinds: ['IDENTIFIER'],
//   tokenPrefix: '',
//   table: 'users',
//   tableAlias: 'u',
//   ...
// }
```

## 测试

```bash
# 运行测试
pnpm test

# 监听模式
pnpm test:watch
```
