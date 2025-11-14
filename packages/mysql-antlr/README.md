# @sql-pilot/mysql-antlr

MySQL ANTLR4 Parser - 使用 [dt-sql-parser](https://github.com/DTStack/dt-sql-parser) 的成熟语法定义。

## 📚 语法来源

本包使用的 MySQL 语法文件来自 **dt-sql-parser** 项目：

- **语法文件**: `MySqlLexer.g4` + `MySqlParser.g4`
- **来源**: https://github.com/DTStack/dt-sql-parser
- **特点**:
  - ✅ 完整支持 MySQL 5.7-8.0 语法
  - ✅ 经过生产环境验证
  - ✅ DTStack 团队持续维护
  - ✅ MIT 协议，可自由使用

**为什么不直接用 dt-sql-parser 的 npm 包？**

我们只需要语法定义文件(.g4)来生成自己的 parser，这样可以：
- 保持对解析过程的完全控制
- 自由实现我们的 ParserContext 计算逻辑
- 避免不必要的运行时依赖
- 更灵活地优化性能

## 使用说明

### 1. 生成 Parser

在使用前需要先生成 ANTLR parser：

```bash
# 确保已安装 ANTLR4 (Java 8+ 或 npm 全局安装)
# 方式 1: brew install antlr (macOS)
# 方式 2: npm install -g antlr4
# 方式 3: 下载 antlr-4.13.1-complete.jar 并设置 ANTLR4_JAR 环境变量

cd packages/mysql-antlr
pnpm gen:parser
```

### 2. 构建

```bash
pnpm build
```

## API

### 基础使用

```typescript
import { parse, createParser, createLexer } from '@sql-pilot/mysql-antlr';

// 快速解析
const result = parse('SELECT * FROM users WHERE age > 18');
console.log(result.tree); // ANTLR 语法树
console.log(result.errors); // 语法错误列表

// 创建 parser 实例（用于高级操作）
const parser = createParser('SELECT * FROM users');
const tree = parser.root(); // 从 root 规则开始解析
```

### 导出的对象

- `MySqlLexer`: ANTLR 生成的词法分析器
- `MySqlParser`: ANTLR 生成的语法分析器
- `MySqlParserVisitor`: 访问者模式基类
- `createLexer(sql)`: 创建 lexer 实例
- `createParser(sql)`: 创建 parser 实例
- `parse(sql)`: 快速解析并返回结果

## 与 parser-worker 集成

本包被 `@sql-pilot/parser-worker` 使用，提供底层的 SQL 解析能力。parser-worker 在此基础上实现：

- 光标位置定位
- SQL 子句类型检测
- 上下文信息提取
- 智能补全建议生成

## 目录结构

```
mysql-antlr/
├── grammar/                  # .g4 语法文件（从 dt-sql-parser 下载）
│   ├── MySqlLexer.g4        # 词法规则
│   └── MySqlParser.g4       # 语法规则
├── scripts/
│   └── generate-parser.js   # Parser 生成脚本
├── src/
│   ├── generated/           # 生成的 parser（不提交到 git）
│   └── index.ts             # 导出入口
└── README.md
```

## 重要提示

1. **不要手动编辑生成的文件**：`src/generated/` 目录下的文件由 ANTLR 自动生成
2. **语法更新**：如果需要更新语法，从 dt-sql-parser 仓库下载最新的 .g4 文件后重新运行 `pnpm gen:parser`
3. **生成的文件很大**：已在 `.gitignore` 中排除，每次需要重新生成

## 致谢

感谢 [DTStack](https://github.com/DTStack) 团队开发和维护高质量的 MySQL 语法定义。

## 许可证

- 本包代码: MIT
- MySQL 语法文件 (MySql*.g4): MIT (来自 dt-sql-parser)
