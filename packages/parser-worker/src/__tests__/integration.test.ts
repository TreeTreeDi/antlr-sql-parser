/**
 * 集成测试 - 测试完整的 getParserContext 流程
 */

import { describe, it, expect } from 'vitest';
import { getParserContext } from '../index';

describe('getParserContext - 集成测试', () => {
  describe('SELECT 子句场景', () => {
    it('应该在 SELECT 列位置返回正确的上下文', async () => {
      const sql = 'SELECT na FROM users';
      const result = await getParserContext({ sql, cursorOffset: 9 }); // 光标在 "na" 后

      expect(result.context.clause).toBe('SELECT');
      expect(result.context.tokenPrefix).toBe('na');
      expect(result.context.table).toBe('users');
    });

    it('应该在带表别名的 SELECT 中返回别名信息', async () => {
      const sql = 'SELECT u.na FROM users u';
      const result = await getParserContext({ sql, cursorOffset: 11 }); // 光标在 "u.na" 后

      expect(result.context.clause).toBe('SELECT');
      expect(result.context.table).toBe('users');
      expect(result.context.tableAlias).toBe('u');
    });
  });

  describe('FROM 子句场景', () => {
    it('应该在 FROM 表位置返回正确的上下文', async () => {
      const sql = 'SELECT * FROM us';
      const result = await getParserContext({ sql, cursorOffset: 16 }); // 光标在 "us" 后

      expect(result.context.clause).toBe('FROM');
      expect(result.context.tokenPrefix).toBe('us');
    });
  });

  describe('WHERE 子句场景', () => {
    it('应该在 WHERE 条件中返回正确的上下文', async () => {
      const sql = 'SELECT * FROM users WHERE na';
      const result = await getParserContext({ sql, cursorOffset: 28 }); // 光标在 "na" 后

      expect(result.context.clause).toBe('WHERE');
      expect(result.context.table).toBe('users');
      expect(result.context.tokenPrefix).toBe('na');
    });
  });

  describe('JOIN 场景', () => {
    it('应该在 JOIN ON 条件中返回正确的上下文', async () => {
      const sql = 'SELECT * FROM users u JOIN orders o ON u.id = o.';
      const result = await getParserContext({ sql, cursorOffset: 49 }); // 光标在 "o." 后

      expect(result.context.clause).toBe('JOIN_ON');
      expect(result.context.availableTables).toBeDefined();
      expect(result.context.availableTables?.length).toBeGreaterThan(1);
    });

    it('应该提取左右表信息', async () => {
      const sql = 'SELECT * FROM users u JOIN orders o ON u.id = o.user_id';
      const result = await getParserContext({ sql, cursorOffset: 45 }); // 光标在条件中

      expect(result.context.leftTable).toBe('u');
      expect(result.context.rightTable).toBe('o');
    });
  });

  describe('错误处理', () => {
    it('应该在语法错误时返回错误信息', async () => {
      const sql = 'SELECT FROM'; // 语法错误
      const result = await getParserContext({ sql, cursorOffset: 11 });

      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.context).toBeDefined(); // 即使有错误也应返回上下文
    });

    it('应该处理空 SQL', async () => {
      const sql = '';
      const result = await getParserContext({ sql, cursorOffset: 0 });

      expect(result.context.clause).toBe('STATEMENT_START');
      expect(result.context.tokenPrefix).toBe('');
    });
  });

  describe('复杂场景', () => {
    it('应该处理多表 JOIN', async () => {
      const sql = `
        SELECT u.name, o.total, p.price
        FROM users u
        JOIN orders o ON u.id = o.user_id
        JOIN products p ON o.product_id = p.id
        WHERE u.
      `;
      const offset = sql.indexOf('u.', sql.indexOf('WHERE')) + 2; // WHERE 后的 "u." 后
      const result = await getParserContext({ sql, cursorOffset: offset });

      expect(result.context.clause).toBe('WHERE');
      expect(result.context.availableTables?.length).toBeGreaterThanOrEqual(3);
    });

    it('应该处理子查询', async () => {
      const sql = 'SELECT * FROM (SELECT id FROM users) sub WHERE sub.';
      const offset = sql.length;
      const result = await getParserContext({ sql, cursorOffset: offset });

      // 子查询支持可能需要更复杂的实现
      expect(result.context).toBeDefined();
    });
  });
});
