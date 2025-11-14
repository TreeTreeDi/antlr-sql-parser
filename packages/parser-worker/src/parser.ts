/**
 * ANTLR Parser 封装
 */

import type { ParserError } from '@sql-pilot/shared';

/**
 * 解析结果
 */
export interface ParseResult {
  /** 语法树 */
  tree: any;
  /** 语法分析器实例 */
  parser: any;
  /** 词法分析器实例 */
  lexer: any;
  /** token 流 */
  tokens: any;
  /** 语法错误列表 */
  errors: ParserError[];
}

/**
 * 自定义错误监听器
 */
class CustomErrorListener {
  errors: ParserError[] = [];

  syntaxError(
    _recognizer: any,
    _offendingSymbol: any,
    line: number,
    column: number,
    msg: string,
    _e: any
  ): void {
    this.errors.push({
      message: this.formatErrorMessage(msg),
      startLine: line,
      startColumn: column,
      endLine: line,
      endColumn: column + 1,
      severity: 'error',
    });
  }

  /**
   * 格式化错误消息，使其更易读
   */
  private formatErrorMessage(msg: string): string {
    // 移除 ANTLR 生成的详细技术信息，保留核心错误描述
    if (msg.includes('missing')) {
      return msg.replace(/at.*$/, '').trim();
    }
    if (msg.includes('expecting')) {
      return msg.replace(/expecting.*$/, (match) => {
        const tokens = match.match(/\{([^}]+)\}/);
        if (tokens) {
          return `期望: ${tokens[1]}`;
        }
        return match;
      });
    }
    return msg;
  }
}

/**
 * 解析 SQL 语句
 *
 * @param sql SQL 语句
 * @returns 解析结果
 */
export function parseSQL(sql: string): ParseResult {
  // 动态导入以避免在未生成 parser 时的类型错误
  const { createLexer, createParser } = require('@sql-pilot/mysql-antlr');

  const lexer = createLexer(sql);
  const antlr4 = require('antlr4');
  const tokens = new antlr4.CommonTokenStream(lexer);
  const parser = createParser(sql);

  // 添加错误监听器
  const errorListener = new CustomErrorListener();
  parser.removeErrorListeners();
  parser.addErrorListener(errorListener);

  // 解析（从 root 规则开始）
  const tree = parser.root();

  return {
    tree,
    parser,
    lexer,
    tokens,
    errors: errorListener.errors,
  };
}

/**
 * 获取 token 在源代码中的字符位置
 *
 * @param token ANTLR token
 * @returns 起始和结束字符偏移量
 */
export function getTokenPosition(token: any): { start: number; end: number } {
  return {
    start: token.start,
    end: token.stop + 1,
  };
}

/**
 * 检查偏移量是否在 token 范围内
 */
export function isOffsetInToken(offset: number, token: any): boolean {
  const pos = getTokenPosition(token);
  return offset >= pos.start && offset <= pos.end;
}
