/**
 * 上下文信息提取
 */

import type { ParserContext } from '@sql-pilot/shared';
import { findParentNode, getRuleName } from './nodeLocator';

/**
 * 表信息
 */
interface TableInfo {
  name: string;
  alias?: string;
  database?: string;
}

/**
 * 从语法树中提取表相关的上下文信息
 *
 * @param tree 语法树根节点
 * @param currentNode 当前光标所在节点
 * @returns 部分 ParserContext（表相关字段）
 */
export function extractTableContext(
  tree: any,
  currentNode: any
): Pick<ParserContext, 'db' | 'table' | 'tableAlias' | 'availableTables' | 'leftTable' | 'rightTable'> {
  const tables: TableInfo[] = [];

  // 查找 SELECT 语句
  const selectStmt = findParentNode(currentNode, ['selectStatement', 'SelectStatement']) || tree;

  // 提取 FROM 子句中的表
  const fromTables = extractFromClauseTables(selectStmt);
  tables.push(...fromTables);

  // 提取 JOIN 中的表
  const joinTables = extractJoinTables(selectStmt);
  tables.push(...joinTables);

  // 转换为 ParserContext 格式
  const availableTables = tables.map(t => ({
    name: t.name,
    alias: t.alias,
  }));

  // 主表（第一个表）
  const mainTable = tables[0];

  // JOIN 场景下的左右表
  let leftTable: string | undefined;
  let rightTable: string | undefined;

  if (tables.length >= 2) {
    leftTable = tables[0].alias || tables[0].name;
    rightTable = tables[tables.length - 1].alias || tables[tables.length - 1].name;
  }

  return {
    db: mainTable?.database,
    table: mainTable?.name,
    tableAlias: mainTable?.alias,
    availableTables,
    leftTable,
    rightTable,
  };
}

/**
 * 从 FROM 子句提取表信息
 */
function extractFromClauseTables(selectStmt: any): TableInfo[] {
  const tables: TableInfo[] = [];

  // 遍历语法树查找 tableSource
  function visit(node: any): void {
    if (!node) return;

    const ruleName = getRuleName(node);

    // 找到 tableSource 节点
    if (ruleName.includes('tableSource') || ruleName.includes('TableSource')) {
      const tableInfo = extractTableInfo(node);
      if (tableInfo) {
        tables.push(tableInfo);
      }
    }

    // 递归访问子节点
    if (node.children) {
      for (const child of node.children) {
        visit(child);
      }
    }
  }

  visit(selectStmt);
  return tables;
}

/**
 * 从 JOIN 子句提取表信息
 */
function extractJoinTables(selectStmt: any): TableInfo[] {
  const tables: TableInfo[] = [];

  function visit(node: any): void {
    if (!node) return;

    const ruleName = getRuleName(node);

    if (ruleName.includes('joinPart') || ruleName.includes('JoinPart')) {
      const tableInfo = extractTableInfo(node);
      if (tableInfo) {
        tables.push(tableInfo);
      }
    }

    if (node.children) {
      for (const child of node.children) {
        visit(child);
      }
    }
  }

  visit(selectStmt);
  return tables;
}

/**
 * 从节点中提取表信息（名称、别名、库名）
 */
function extractTableInfo(node: any): TableInfo | null {
  if (!node) return null;

  let tableName: string | null = null;
  let tableAlias: string | null = null;
  let database: string | null = null;

  function visit(n: any): void {
    if (!n) return;

    const ruleName = getRuleName(n);

    // 提取表名
    if (ruleName.includes('tableName') && !tableName) {
      tableName = extractIdentifier(n);

      // 检查是否有数据库前缀（db.table 格式）
      const text = getNodeText(n);
      if (text && text.includes('.')) {
        const parts = text.split('.');
        database = parts[0];
        tableName = parts[1];
      }
    }

    // 提取别名
    if (ruleName.includes('tableAlias') && !tableAlias) {
      tableAlias = extractIdentifier(n);
    }

    if (n.children) {
      for (const child of n.children) {
        visit(child);
      }
    }
  }

  visit(node);

  if (!tableName) return null;

  return {
    name: tableName,
    alias: tableAlias || undefined,
    database: database || undefined,
  };
}

/**
 * 提取标识符文本
 */
function extractIdentifier(node: any): string | null {
  if (!node) return null;

  // 终端节点
  if (node.symbol) {
    let text = node.symbol.text;
    // 移除反引号
    if (text.startsWith('`') && text.endsWith('`')) {
      text = text.slice(1, -1);
    }
    return text;
  }

  // 递归查找
  if (node.children) {
    for (const child of node.children) {
      const result = extractIdentifier(child);
      if (result) return result;
    }
  }

  return null;
}

/**
 * 获取节点的完整文本
 */
function getNodeText(node: any): string {
  if (!node) return '';

  if (node.symbol) {
    return node.symbol.text;
  }

  if (node.children) {
    return node.children.map((c: any) => getNodeText(c)).join('');
  }

  return '';
}
