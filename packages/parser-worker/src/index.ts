/**
 * SQL Parser Worker 主入口
 *
 * 将 SQL + 光标位置转换为 ParserContext
 */

import type { ParserRequest, ParserResult, ParserContext } from '@sql-pilot/shared';
import { parseSQL } from './parser';
import { findNodeByOffset, getTokenPrefix } from './nodeLocator';
import { computeClause } from './clauseDetector';
import { extractTableContext } from './contextExtractor';
import { getExpectedTokenKinds } from './tokenExpectation';

/**
 * 获取解析上下文
 *
 * 这是 parser-worker 的核心导出函数
 *
 * @param request 解析请求（SQL + 光标位置）
 * @returns 解析结果（ParserContext + 错误信息）
 */
export async function getParserContext(request: ParserRequest): Promise<ParserResult> {
  const { sql, cursorOffset } = request;

  try {
    // 1. 解析 SQL
    const parseResult = parseSQL(sql);
    const { tree, parser, errors } = parseResult;

    // 2. 定位光标所在节点
    const node = findNodeByOffset(tree, cursorOffset);

    // 3. 计算所在子句类型
    const clause = computeClause(node);

    // 4. 提取表相关上下文
    const tableContext = extractTableContext(tree, node);

    // 5. 获取期望的 token 类型
    const expectedTokenKinds = getExpectedTokenKinds(parser, cursorOffset);

    // 6. 获取当前 token 前缀
    const tokenPrefix = getTokenPrefix(sql, cursorOffset);

    // 7. 组装 ParserContext
    const context: ParserContext = {
      clause,
      expectedTokenKinds,
      tokenPrefix,
      ...tableContext,
    };

    return {
      context,
      errors,
    };
  } catch (error) {
    // 解析失败时返回默认上下文
    console.error('Parser error:', error);

    return {
      context: {
        clause: 'STATEMENT_START',
        expectedTokenKinds: [],
        tokenPrefix: '',
      },
      errors: [
        {
          message: error instanceof Error ? error.message : 'Unknown parse error',
          startLine: 1,
          startColumn: 0,
          endLine: 1,
          endColumn: 0,
          severity: 'error',
        },
      ],
    };
  }
}

// 导出所有公共类型和函数
export type { ParserRequest, ParserResult, ParserContext } from '@sql-pilot/shared';

// 导出内部模块供测试使用
export { parseSQL } from './parser';
export { findNodeByOffset, getTokenPrefix } from './nodeLocator';
export { computeClause } from './clauseDetector';
export { extractTableContext } from './contextExtractor';
