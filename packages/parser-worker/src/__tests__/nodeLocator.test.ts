/**
 * 节点定位功能测试
 */

import { describe, it, expect } from 'vitest';
import { parseSQL } from '../parser';
import { findNodeByOffset, getTokenPrefix } from '../nodeLocator';

describe('findNodeByOffset', () => {
  it('应该找到光标所在的节点', () => {
    const sql = 'SELECT name FROM users';
    const result = parseSQL(sql);

    // 光标在 "name" 上（索引 7）
    const node = findNodeByOffset(result.tree, 7);

    expect(node).toBeDefined();
  });

  it('应该在复杂 SQL 中找到正确节点', () => {
    const sql = 'SELECT u.name FROM users u WHERE u.age > 18';
    const result = parseSQL(sql);

    // 光标在 "u.age" 的 "age" 上（索引 36）
    const node = findNodeByOffset(result.tree, 36);

    expect(node).toBeDefined();
  });
});

describe('getTokenPrefix', () => {
  it('应该提取当前 token 前缀', () => {
    const sql = 'SELECT na FROM users';
    const offset = 9; // 光标在 "na" 后面

    const prefix = getTokenPrefix(sql, offset);
    expect(prefix).toBe('na');
  });

  it('应该在空白符后返回空字符串', () => {
    const sql = 'SELECT  FROM users';
    const offset = 8; // 光标在两个空格之间

    const prefix = getTokenPrefix(sql, offset);
    expect(prefix).toBe('');
  });

  it('应该正确处理点号分隔的标识符', () => {
    const sql = 'SELECT u.na FROM users u';
    const offset = 11; // 光标在 "u.na" 的 "na" 后

    const prefix = getTokenPrefix(sql, offset);
    expect(prefix).toBe('na');
  });

  it('应该在语句开头返回空字符串', () => {
    const sql = 'SELECT * FROM users';
    const offset = 0;

    const prefix = getTokenPrefix(sql, offset);
    expect(prefix).toBe('');
  });

  it('应该处理括号内的情况', () => {
    const sql = 'SELECT COUNT(id FROM users';
    const offset = 15; // 光标在 "id" 后

    const prefix = getTokenPrefix(sql, offset);
    expect(prefix).toBe('id');
  });
});
