/**
 * SQL 子句检测测试
 */

import { describe, it, expect } from 'vitest';
import { parseSQL } from '../parser';
import { findNodeByOffset } from '../nodeLocator';
import { computeClause } from '../clauseDetector';

describe('computeClause', () => {
  it('应该识别 SELECT 子句', () => {
    const sql = 'SELECT na FROM users';
    const result = parseSQL(sql);
    const offset = 9; // 光标在 "na" 后
    const node = findNodeByOffset(result.tree, offset);

    const clause = computeClause(node);
    expect(clause).toBe('SELECT');
  });

  it('应该识别 FROM 子句', () => {
    const sql = 'SELECT * FROM us';
    const result = parseSQL(sql);
    const offset = 16; // 光标在 "us" 后
    const node = findNodeByOffset(result.tree, offset);

    const clause = computeClause(node);
    expect(clause).toBe('FROM');
  });

  it('应该识别 WHERE 子句', () => {
    const sql = 'SELECT * FROM users WHERE ag';
    const result = parseSQL(sql);
    const offset = 28; // 光标在 "ag" 后
    const node = findNodeByOffset(result.tree, offset);

    const clause = computeClause(node);
    expect(clause).toBe('WHERE');
  });

  it('应该识别 JOIN ON 子句', () => {
    const sql = 'SELECT * FROM users u JOIN orders o ON u.id = o.us';
    const result = parseSQL(sql);
    const offset = 51; // 光标在 "o.us" 的 "us" 后
    const node = findNodeByOffset(result.tree, offset);

    const clause = computeClause(node);
    expect(clause).toBe('JOIN_ON');
  });

  it('应该识别 GROUP BY 子句', () => {
    const sql = 'SELECT count(*) FROM users GROUP BY ag';
    const result = parseSQL(sql);
    const offset = 38; // 光标在 "ag" 后
    const node = findNodeByOffset(result.tree, offset);

    const clause = computeClause(node);
    expect(clause).toBe('GROUP_BY');
  });

  it('应该识别 ORDER BY 子句', () => {
    const sql = 'SELECT * FROM users ORDER BY na';
    const result = parseSQL(sql);
    const offset = 31; // 光标在 "na" 后
    const node = findNodeByOffset(result.tree, offset);

    const clause = computeClause(node);
    expect(clause).toBe('ORDER_BY');
  });

  it('应该在语句开始时返回 STATEMENT_START', () => {
    const sql = '';
    const result = parseSQL(sql || 'SELECT 1'); // 空 SQL 使用占位
    const offset = 0;
    const node = findNodeByOffset(result.tree, offset);

    const clause = computeClause(node);
    expect(clause).toBe('STATEMENT_START');
  });
});
