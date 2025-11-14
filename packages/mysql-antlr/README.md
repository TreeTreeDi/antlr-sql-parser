# @sql-pilot/mysql-antlr

MySQL ANTLR 语法定义与生成的 parser/lexer。

## 使用说明

### 生成 Parser

```bash
pnpm gen:parser
```

这会根据 `grammar/MySqlLexer.g4` 和 `grammar/MySqlParser.g4` 生成 JavaScript 版本的 lexer 和 parser 到 `src/generated/` 目录。

### 语法文件

- `grammar/MySqlLexer.g4`: MySQL 词法规则
- `grammar/MySqlParser.g4`: MySQL 语法规则

**重要**: 生成的文件（`src/generated/`）不应手动编辑。如需修改语法，请编辑 `.g4` 文件后重新运行 `pnpm gen:parser`。

## 依赖

- **antlr4**: ANTLR4 运行时库（JavaScript 版本）
- **antlr4-c3**: 代码补全核心库（用于获取期望的 token）

## 注意事项

1. 当前使用的是简化版 MySQL 语法，仅支持常见的 SELECT/FROM/WHERE/JOIN 等语句
2. 完整的 MySQL 语法可以从 [grammars-v4](https://github.com/antlr/grammars-v4) 获取
3. 生成的 parser 文件较大，已在 `.gitignore` 中排除
