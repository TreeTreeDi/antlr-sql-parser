/**
 * 光标节点定位逻辑
 */

import { getTokenPosition } from './parser';

/**
 * 节点位置信息
 */
interface NodePosition {
  start: number;
  end: number;
}

/**
 * 获取节点在源代码中的位置
 */
function getNodePosition(node: any): NodePosition | null {
  if (!node) return null;

  // Terminal node (leaf)
  if (node.symbol) {
    const pos = getTokenPosition(node.symbol);
    return pos;
  }

  // Rule node (has children)
  if (node.start && node.stop) {
    return {
      start: node.start.start,
      end: node.stop.stop + 1,
    };
  }

  return null;
}

/**
 * 根据光标偏移量查找最精确的节点
 *
 * @param tree 语法树根节点
 * @param offset 光标字符偏移量
 * @returns 最精确的节点（最小的包含该偏移量的节点）
 */
export function findNodeByOffset(tree: any, offset: number): any {
  let bestNode: any = tree;
  let bestDepth = 0;

  function visit(node: any, depth: number): void {
    if (!node) return;

    const pos = getNodePosition(node);
    if (!pos) return;

    // 检查光标是否在此节点范围内
    if (offset >= pos.start && offset <= pos.end) {
      // 优先选择更深（更精确）的节点
      if (depth > bestDepth) {
        bestNode = node;
        bestDepth = depth;
      }

      // 递归访问子节点
      if (node.children) {
        for (const child of node.children) {
          visit(child, depth + 1);
        }
      }
    }
  }

  visit(tree, 0);
  return bestNode;
}

/**
 * 获取光标前的 token 前缀
 *
 * 用于自动补全场景，返回用户当前正在输入的文本片段。
 * 遇到点号时，只返回点号后面的部分（用于列名补全）。
 *
 * 示例：
 * - 'SELECT u.na|' -> 'na'
 * - 'SELECT na|' -> 'na'
 * - 'WHERE id=1|' -> '1'
 * - 'SELECT |' -> ''
 *
 * @param sql SQL 语句
 * @param offset 光标位置
 * @returns token 前缀（不包含表名/别名前缀）
 */
export function getTokenPrefix(sql: string, offset: number): string {
  if (offset === 0) return '';

  // 向前查找到空白符、点号或特殊字符
  let start = offset - 1;
  // 添加点号 . 到分隔符列表，确保 'u.na' 只返回 'na'
  const separators = /[\s,()=<>!+\-*/;.]/;

  while (start >= 0 && !separators.test(sql[start])) {
    start--;
  }

  return sql.substring(start + 1, offset);
}

/**
 * 向上遍历找到指定类型的父节点
 *
 * @param node 起始节点
 * @param ruleNames 规则名称列表
 * @returns 匹配的父节点或 null
 */
export function findParentNode(node: any, ruleNames: string[]): any {
  let current = node.parentCtx;

  while (current) {
    const ruleName = current.constructor.name;
    if (ruleNames.some(name => ruleName.includes(name))) {
      return current;
    }
    current = current.parentCtx;
  }

  return null;
}

/**
 * 获取节点的规则名称
 */
export function getRuleName(node: any): string {
  if (!node) return 'unknown';

  if (node.constructor && node.constructor.name) {
    return node.constructor.name;
  }

  return 'unknown';
}
