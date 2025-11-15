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

    // WHERE 子句 - dt-sql-parser 中 WHERE 是 FromClause 的一部分
    // 需要检查是否在 whereExpr 标记的表达式中
    if (name.includes('FromClause')) {
      // 检查父节点的 whereExpr 属性
      if (current.whereExpr) {
        // 检查当前节点是否在 whereExpr 子树中
        let checkNode: any = node;
        while (checkNode && checkNode !== current) {
          if (checkNode === current.whereExpr) {
            return 'WHERE';
          }
          checkNode = checkNode.parentCtx;
        }
      }

      // 如果不在 whereExpr 中，检查是否在 JOIN 部分
      const joinParent = findParentNode(current, ['joinPart', 'JoinPart']);
      if (!joinParent) {
        return 'FROM';
      }
    }

    // FROM 子句（表选择区域）
    if (name.includes('tableSource')) {
      return 'FROM';
    }

    // JOIN ON 子句 - dt-sql-parser 使用 JoinSpec 表示 ON 条件
    if (name.includes('JoinSpec')) {
      return 'JOIN_ON';
    }

    // JOIN 表名位置（JOIN 关键字后的表）
    if (name.includes('InnerJoin') || name.includes('OuterJoin') || name.includes('NaturalJoin')) {
      // 如果不在 JoinSpec 中，说明在表名位置
      return 'FROM';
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
