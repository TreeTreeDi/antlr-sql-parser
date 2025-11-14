/**
 * MySQL ANTLR Parser 入口
 *
 * 注意：此文件依赖于生成的 parser 文件
 * 请先运行 pnpm gen:parser 生成 parser
 */

// 这些导入会在运行 gen:parser 后可用
// 如果还未生成，TypeScript 会报错，这是正常的
export { MySqlLexer } from './generated/MySqlLexer.js';
export { MySqlParser } from './generated/MySqlParser.js';
export { MySqlParserVisitor } from './generated/MySqlParserVisitor.js';

/**
 * 创建词法分析器
 */
export function createLexer(input: string): any {
  // 运行时导入，避免类型检查错误
  const antlr4 = require('antlr4');
  const { MySqlLexer } = require('./generated/MySqlLexer.js');

  const chars = new antlr4.InputStream(input);
  return new MySqlLexer(chars);
}

/**
 * 创建语法分析器
 */
export function createParser(input: string): any {
  const antlr4 = require('antlr4');
  const { MySqlParser } = require('./generated/MySqlParser.js');

  const lexer = createLexer(input);
  const tokens = new antlr4.CommonTokenStream(lexer);
  return new MySqlParser(tokens);
}

/**
 * 快速解析 SQL 语句
 * @param sql SQL 语句
 * @returns 解析树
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

  const antlr4 = require('antlr4');
  parser.removeErrorListeners();
  parser.addErrorListener(new ErrorListener());

  // 解析从 root 规则开始
  const tree = parser.root();

  return {
    tree,
    errors,
    parser,
  };
}
