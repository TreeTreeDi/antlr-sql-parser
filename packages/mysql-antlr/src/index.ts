/**
 * MySQL ANTLR Parser 入口
 *
 * 使用 dt-sql-parser 的成熟 MySQL 语法定义
 * 语法来源: https://github.com/DTStack/dt-sql-parser
 *
 * 注意：此文件依赖于生成的 parser 文件
 * 请先运行 pnpm gen:parser 生成 parser
 */

// 这些导入会在运行 gen:parser 后可用
// 如果还未生成，TypeScript 会报错，这是正常的
// ANTLR 生成的文件使用默认导出
export { default as MySqlLexer } from './generated/MySqlLexer.js';
export { default as MySqlParser } from './generated/MySqlParser.js';
export { default as MySqlParserVisitor } from './generated/MySqlParserVisitor.js';

// 静态导入，避免 require/import 混用
import antlr4 from 'antlr4';
import MySqlLexer from './generated/MySqlLexer.js';
import MySqlParser from './generated/MySqlParser.js';

/**
 * 创建词法分析器
 */
export function createLexer(input: string): any {
  const chars = new antlr4.InputStream(input);
  return new MySqlLexer(chars);
}

/**
 * 创建语法分析器
 */
export function createParser(input: string): any {
  const lexer = createLexer(input);
  const tokens = new antlr4.CommonTokenStream(lexer);
  return new MySqlParser(tokens);
}

/**
 * 快速解析 SQL 语句
 * @param sql SQL 语句
 * @returns 解析结果
 */
export function parse(sql: string): any {
  const parser = createParser(sql);

  // 添加错误监听器
  const errors: Array<{ line: number; column: number; message: string }> = [];

  class ErrorListener {
    syntaxError(_recognizer: any, _offendingSymbol: any, line: number, column: number, msg: string) {
      errors.push({ line, column, message: msg });
    }
  }

  parser.removeErrorListeners();
  parser.addErrorListener(new ErrorListener());

  // 解析从 program 规则开始
  const tree = parser.program();

  return {
    tree,
    errors,
    parser,
  };
}
