/**
 * 调试测试 - 打印节点的父节点链来了解实际的规则名称
 */

import { describe, it } from 'vitest';
import { parseSQL } from '../parser';
import { findNodeByOffset, getRuleName } from '../nodeLocator';

describe('调试子句检测', () => {
  it('打印 WHERE 子句的节点层级', () => {
    const sql = 'SELECT * FROM users WHERE age > 10';
    const result = parseSQL(sql);

    console.log(result)
  });

  it('打印 FROM 子句的节点层级', () => {
    const sql = 'SELECT * FROM use';
    const result = parseSQL(sql);
    const offset = 17; // 光标在 "use" 后
    const node = findNodeByOffset(result.tree, offset);

    console.log('\n=== FROM 子句节点层级 ===');
    console.log('SQL:', sql);
    console.log('Offset:', offset);
    console.log('光标位置:', sql.substring(0, offset) + '|' + sql.substring(offset));
    console.log('\n节点父链:');

    let current = node;
    let depth = 0;
    while (current && depth < 15) {
      const name = getRuleName(current);
      const indent = '  '.repeat(depth);
      console.log(`${indent}[${depth}] ${name}`);
      current = current.parentCtx;
      depth++;
    }
  });

  it('打印 SELECT 子句的节点层级', () => {
    const sql = 'SELECT na FROM users';
    const result = parseSQL(sql);
    const offset = 9; // 光标在 "na" 后
    const node = findNodeByOffset(result.tree, offset);

    console.log('\n=== SELECT 子句节点层级 ===');
    console.log('SQL:', sql);
    console.log('Offset:', offset);
    console.log('光标位置:', sql.substring(0, offset) + '|' + sql.substring(offset));
    console.log('\n节点父链:');

    let current = node;
    let depth = 0;
    while (current && depth < 15) {
      const name = getRuleName(current);
      const indent = '  '.repeat(depth);
      console.log(`${indent}[${depth}] ${name}`);
      current = current.parentCtx;
      depth++;
    }
  });

  it('打印 JOIN ON 子句的节点层级', () => {
    const sql = 'SELECT * FROM users u JOIN orders o ON u.id = o.user_id';
    const result = parseSQL(sql);
    const offset = 48; // 光标在 "u.id = o.u" 的 "u" 后
    const node = findNodeByOffset(result.tree, offset);

    console.log('\n=== JOIN ON 子句节点层级 ===');
    console.log('SQL:', sql);
    console.log('Offset:', offset);
    console.log('光标位置:', sql.substring(0, offset) + '|' + sql.substring(offset));
    console.log('解析错误:', result.errors.length > 0 ? result.errors : '无');
    console.log('\n节点父链:');

    let current = node;
    let depth = 0;
    while (current && depth < 20) {
      const name = getRuleName(current);
      const indent = '  '.repeat(depth);
      console.log(`${indent}[${depth}] ${name}`);
      current = current.parentCtx;
      depth++;
    }
  });
});
