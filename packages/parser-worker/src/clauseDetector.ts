/**
 * SQL 子句类型检测
 */

import type { SqlClause } from '@sql-pilot/shared';
import { findParentNode, getRuleName } from './nodeLocator';

/**
 * 根据节点判断当前所在的 SQL 子句
 *
 * 策略：向上遍历语法树，根据父节点的类型判断所属子句
 *
 * @param node 当前节点
 * @returns SQL 子句类型
 */
export function computeClause(node: any): SqlClause {
  if (!node) return 'STATEMENT_START';

  const ruleName = getRuleName(node);

  // 检查当前节点或父节点的类型
  let current: any = node;

  while (current) {
    const name = getRuleName(current);

    // SELECT 子句（列选择区域）
    if (name.includes('SelectElement') || name.includes('selectElements')) {
      return 'SELECT';
    }

    // FROM 子句（表选择区域）
    if (name.includes('FromClause') || name.includes('tableSource')) {
      // 但如果在 JOIN 部分，则属于 FROM（表选择）
      const joinParent = findParentNode(current, ['joinPart', 'JoinPart']);
      if (!joinParent) {
        return 'FROM';
      }
    }

    // JOIN ON 子句
    if (name.includes('joinPart') || name.includes('JoinPart')) {
      // 检查是否在 ON 表达式中
      const expressionParent = findParentNode(current, ['expression', 'Expression']);
      if (expressionParent) {
        return 'JOIN_ON';
      }
      // 在 JOIN 关键字后的表名位置
      return 'FROM';
    }

    // WHERE 子句
    if (name.includes('whereClause') || name.includes('WhereClause')) {
      return 'WHERE';
    }

    // GROUP BY 子句
    if (name.includes('groupByClause') || name.includes('GroupByClause')) {
      return 'GROUP_BY';
    }

    // HAVING 子句
    if (name.includes('havingClause') || name.includes('HavingClause')) {
      return 'HAVING';
    }

    // ORDER BY 子句
    if (name.includes('orderByClause') || name.includes('OrderByClause')) {
      return 'ORDER_BY';
    }

    // LIMIT 子句
    if (name.includes('limitClause') || name.includes('LimitClause')) {
      return 'LIMIT';
    }

    // 函数参数
    if (name.includes('functionArg') || name.includes('FunctionArg')) {
      return 'FUNCTION_ARG';
    }

    current = current.parentCtx;
  }

  // 默认：语句开始
  return 'STATEMENT_START';
}

/**
 * 判断是否在 JOIN 上下文中
 */
export function isInJoinContext(node: any): boolean {
  const joinParent = findParentNode(node, ['joinPart', 'JoinPart']);
  return joinParent !== null;
}

/**
 * 判断是否在函数调用上下文中
 */
export function isInFunctionContext(node: any): boolean {
  const funcParent = findParentNode(node, ['functionCall', 'FunctionCall']);
  return funcParent !== null;
}
