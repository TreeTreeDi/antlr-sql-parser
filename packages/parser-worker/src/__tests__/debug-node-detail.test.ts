/**
 * 详细调试节点信息
 */

import { describe, it } from 'vitest';
import { parseSQL } from '../parser';
import { findNodeByOffset } from '../nodeLocator';

describe('调试节点详细信息', () => {
  it('查看 Fe 节点的详细信息', () => {
    const sql = 'SELECT na FROM users';
    const result = parseSQL(sql);
    const offset = 9; // 光标在 "na" 后
    const node = findNodeByOffset(result.tree, offset);

    console.log('\n=== Fe 节点详细信息 ===');
    console.log('SQL:', sql);
    console.log('Offset:', offset);
    console.log('\n节点信息:');
    console.log('- 构造函数名称:', node.constructor.name);
    console.log('- 是否有 symbol:', !!node.symbol);

    if (node.symbol) {
      console.log('\nSymbol 信息:');
      console.log('- type:', node.symbol.type);
      console.log('- text:', node.symbol.text);
      console.log('- tokenIndex:', node.symbol.tokenIndex);
      console.log('- line:', node.symbol.line);
      console.log('- column:', node.symbol.column);
    }

    console.log('\n节点属性:');
    const keys = Object.keys(node).filter(k => !k.startsWith('_'));
    keys.forEach(key => {
      const value = node[key];
      if (typeof value !== 'function') {
        console.log(`- ${key}:`, typeof value === 'object' ? `[${value?.constructor?.name}]` : value);
      }
    });

    console.log('\n原型链:');
    let proto = Object.getPrototypeOf(node);
    let depth = 0;
    while (proto && depth < 5) {
      console.log(`  [${depth}]`, proto.constructor.name);
      proto = Object.getPrototypeOf(proto);
      depth++;
    }
  });

  it('调试一下 ProgramContext 的方法', () => {
  const { tree } = parseSQL('SELECT * FROM users WHERE age > 10');

  console.log('ctor name:', tree.constructor.name);
  console.log('has getChildCount:', typeof (tree as any).getChildCount);
  console.log('has getChild:', typeof (tree as any).getChild);
  console.log('children prop:', (tree as any).children?.length);
});

});
