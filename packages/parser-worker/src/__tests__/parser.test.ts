/**
 * Parser 基础功能测试
 *
 * 注意：运行此测试前需要先生成 ANTLR parser
 * 运行命令：cd packages/mysql-antlr && pnpm gen:parser
 */

import { describe, it, expect } from 'vitest';
import { parseSQL } from '../parser';

describe('parseSQL', () => {
  it('应该成功解析简单的 SELECT 语句', () => {
    const sql = 'SELECT * FROM users';
    const result = parseSQL(sql);

    expect(result.tree).toBeDefined();
    expect(result.parser).toBeDefined();
    expect(result.errors).toEqual([]);
  });

  it('应该成功解析带 WHERE 的 SELECT 语句', () => {
    const sql = 'SELECT id, name FROM users WHERE age > 18';
    const result = parseSQL(sql);

    expect(result.tree).toBeDefined();
    expect(result.errors).toEqual([]);
  });

  it('应该成功解析带 JOIN 的 SELECT 语句', () => {
    const sql = `
      SELECT u.name, o.total
      FROM users u
      JOIN orders o ON u.id = o.user_id
    `;
    const result = parseSQL(sql);

    expect(result.tree).toBeDefined();
    expect(result.errors).toEqual([]);
  });

  it('应该收集语法错误信息', () => {
    const sql = 'SELECT FROM'; // 缺少列名
    const result = parseSQL(sql);

    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors[0]).toHaveProperty('message');
    expect(result.errors[0]).toHaveProperty('startLine');
    expect(result.errors[0]).toHaveProperty('startColumn');
  });

  it('应该处理不完整的 SQL', () => {
    const sql = 'SELECT * FROM users WHERE';
    const result = parseSQL(sql);

    // 不完整的 SQL 可能有错误
    expect(result.tree).toBeDefined();
  });
});
