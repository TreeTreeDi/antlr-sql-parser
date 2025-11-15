/**
 * ANTLR Parser 封装
 */

import type { ParserError } from '@sql-pilot/shared';
import { createLexer, createParser } from '@sql-pilot/mysql-antlr';
import antlr4 from 'antlr4';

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
 * 实现 ANTLR ErrorListener 的完整接口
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
   * 报告歧义（可选方法）
   * 当 parser 发现语法歧义时调用
   */
  reportAmbiguity(): void {
    // 静默处理，不记录歧义警告
  }

  /**
   * 报告尝试完整上下文解析（可选方法）
   * 当 parser 需要使用完整上下文来解决歧义时调用
   */
  reportAttemptingFullContext(): void {
    // 静默处理，不记录此类警告
  }

  /**
   * 报告上下文敏感性（可选方法）
   * 当 parser 检测到上下文敏感的语法时调用
   */
  reportContextSensitivity(): void {
    // 静默处理，不记录此类警告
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
  const lexer = createLexer(sql);
  const tokens = new antlr4.CommonTokenStream(lexer);
  const parser = createParser(sql);

  // 添加错误监听器
  const errorListener = new CustomErrorListener();
  parser.removeErrorListeners();
  parser.addErrorListener(errorListener);

  // 解析（从 program 规则开始 - dt-sql-parser 的语法根规则）
  const tree = parser.program();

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
