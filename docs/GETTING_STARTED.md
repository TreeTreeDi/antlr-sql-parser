# 快速开始指南

## 前置要求

### 必需
- **Node.js** >= 18.0.0
- **pnpm** >= 8.0.0
- **Java** >= 8 (用于 ANTLR4)

### 安装 pnpm
```bash
npm install -g pnpm
```

### 安装 ANTLR4（选择一种方式）

#### 方式 1: npm 全局安装（推荐）
```bash
npm install -g antlr4
```

#### 方式 2: 下载 jar 文件
1. 访问 https://www.antlr.org/download.html
2. 下载 `antlr-4.13.1-complete.jar`
3. 设置环境变量：
```bash
export ANTLR4_JAR=/path/to/antlr-4.13.1-complete.jar
# 添加到 ~/.bashrc 或 ~/.zshrc 使其永久生效
```

## 快速安装

### 自动安装（推荐）
```bash
# 克隆项目后运行
./scripts/setup.sh
```

这个脚本会：
1. 检查环境依赖
2. 安装 npm 包
3. 生成 ANTLR parser
4. 构建所有模块
5. 运行测试

### 手动安装
```bash
# 1. 安装依赖
pnpm install

# 2. 生成 ANTLR parser
cd packages/mysql-antlr
pnpm gen:parser
cd ../..

# 3. 构建项目
pnpm build

# 4. 运行测试
pnpm test
```

## 验证安装

### 运行示例
```bash
# 编译示例
pnpm build

# 运行 parser-worker 示例（需要先生成 parser）
node examples/basic-usage.js
```

预期输出：
```
SQL Pilot Parser Worker 示例

============================================================

示例 1: 简单 SELECT 语句
------------------------------------------------------------
SQL: SELECT name FROM users
光标位置: 9 (在 "name" 后)

解析结果:
  子句类型: SELECT
  期望 token: [ 'IDENTIFIER' ]
  token 前缀: name
  表名: users
  错误数: 0
...
```

### 运行测试
```bash
# 运行所有测试
pnpm test

# 运行特定包的测试
pnpm --filter @sql-pilot/parser-worker test

# 监听模式
pnpm --filter @sql-pilot/parser-worker test:watch
```

## 常见问题

### Q: 运行测试时出现 "找不到模块" 错误
**A**: 这通常是因为 ANTLR parser 还未生成。运行：
```bash
cd packages/mysql-antlr
pnpm gen:parser
```

### Q: `antlr4` 命令找不到
**A**: 检查 ANTLR4 是否正确安装：
```bash
# 检查是否全局安装了 antlr4
which antlr4

# 或检查是否设置了 ANTLR4_JAR 环境变量
echo $ANTLR4_JAR
```

### Q: TypeScript 编译错误
**A**: 确保已安装所有依赖并构建了依赖包：
```bash
pnpm install
pnpm build
```

### Q: Parser 生成失败
**A**: 检查语法文件是否正确：
```bash
# 查看语法文件
cat packages/mysql-antlr/grammar/MySqlLexer.g4
cat packages/mysql-antlr/grammar/MySqlParser.g4

# 手动运行 ANTLR（使用 jar 文件）
cd packages/mysql-antlr
java -jar $ANTLR4_JAR -Dlanguage=JavaScript \
  -o src/generated \
  -visitor -no-listener \
  grammar/MySqlLexer.g4 grammar/MySqlParser.g4
```

## 开发工作流

### 1. 启动开发模式
```bash
# 监听所有包的文件变化
pnpm dev

# 或只监听特定包
pnpm --filter @sql-pilot/parser-worker dev
```

### 2. 修改代码
编辑 `packages/parser-worker/src/` 中的文件

### 3. 运行测试
```bash
pnpm test

# 或在另一个终端使用监听模式
pnpm --filter @sql-pilot/parser-worker test:watch
```

### 4. 提交前检查
```bash
# 类型检查
pnpm type-check

# 代码检查
pnpm lint

# 完整构建
pnpm build
```

## 下一步

### 学习使用 parser-worker
阅读 [packages/parser-worker/README.md](../packages/parser-worker/README.md)

### 理解项目结构
阅读 [docs/PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)

### 扩展 SQL 语法支持
1. 编辑 `packages/mysql-antlr/grammar/*.g4` 文件
2. 重新生成 parser: `cd packages/mysql-antlr && pnpm gen:parser`
3. 更新 `packages/parser-worker/src/clauseDetector.ts` 添加新子句检测
4. 编写测试

### 参与开发
- Phase 5: 前端 React + Monaco 集成
- Phase 6: 后端元数据 API
- Phase 7: 错误 markers 与 UI 集成

详见 [CLAUDE.md](../CLAUDE.md)

## 获取帮助

- 查看 [README.md](../README.md)
- 查看 [CLAUDE.md](../CLAUDE.md)
- 查看 examples/ 目录中的示例代码
- 查看 `packages/parser-worker/src/__tests__/` 中的测试代码
