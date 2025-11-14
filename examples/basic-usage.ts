/**
 * @sql-pilot/parser-worker 基础使用示例
 *
 * 运行前请确保已生成 ANTLR parser:
 * cd packages/mysql-antlr && pnpm gen:parser
 */

import { getParserContext } from '@sql-pilot/parser-worker';

async function main() {
  console.log('SQL Pilot Parser Worker 示例\n');
  console.log('='.repeat(60));
  console.log('');

  // 示例 1: 简单 SELECT 语句
  console.log('示例 1: 简单 SELECT 语句');
  console.log('-'.repeat(60));
  const sql1 = 'SELECT name FROM users';
  console.log('SQL:', sql1);
  console.log('光标位置: 9 (在 "name" 后)');

  try {
    const result1 = await getParserContext({
      sql: sql1,
      cursorOffset: 9,
    });

    console.log('\n解析结果:');
    console.log('  子句类型:', result1.context.clause);
    console.log('  期望 token:', result1.context.expectedTokenKinds);
    console.log('  token 前缀:', result1.context.tokenPrefix);
    console.log('  表名:', result1.context.table);
    console.log('  错误数:', result1.errors.length);
  } catch (error) {
    console.error('解析失败:', error);
  }

  console.log('\n');

  // 示例 2: 带别名的 SELECT
  console.log('示例 2: 带别名的 SELECT');
  console.log('-'.repeat(60));
  const sql2 = 'SELECT u.na FROM users u WHERE u.age > 18';
  console.log('SQL:', sql2);
  console.log('光标位置: 11 (在 "u.na" 后)');

  try {
    const result2 = await getParserContext({
      sql: sql2,
      cursorOffset: 11,
    });

    console.log('\n解析结果:');
    console.log('  子句类型:', result2.context.clause);
    console.log('  token 前缀:', result2.context.tokenPrefix);
    console.log('  表名:', result2.context.table);
    console.log('  表别名:', result2.context.tableAlias);
  } catch (error) {
    console.error('解析失败:', error);
  }

  console.log('\n');

  // 示例 3: JOIN 语句
  console.log('示例 3: JOIN 语句');
  console.log('-'.repeat(60));
  const sql3 = 'SELECT * FROM users u JOIN orders o ON u.id = o.user_id';
  console.log('SQL:', sql3);
  console.log('光标位置: 48 (在 "o." 后)');

  try {
    const result3 = await getParserContext({
      sql: sql3,
      cursorOffset: 48,
    });

    console.log('\n解析结果:');
    console.log('  子句类型:', result3.context.clause);
    console.log('  可用表:');
    result3.context.availableTables?.forEach((t) => {
      console.log(`    - ${t.name}${t.alias ? ` (别名: ${t.alias})` : ''}`);
    });
    console.log('  左表:', result3.context.leftTable);
    console.log('  右表:', result3.context.rightTable);
  } catch (error) {
    console.error('解析失败:', error);
  }

  console.log('\n');

  // 示例 4: 语法错误
  console.log('示例 4: 语法错误处理');
  console.log('-'.repeat(60));
  const sql4 = 'SELECT FROM users';
  console.log('SQL:', sql4);
  console.log('(缺少列名，应该有语法错误)');

  try {
    const result4 = await getParserContext({
      sql: sql4,
      cursorOffset: 7,
    });

    console.log('\n解析结果:');
    console.log('  错误数:', result4.errors.length);
    if (result4.errors.length > 0) {
      console.log('  错误信息:');
      result4.errors.forEach((err, i) => {
        console.log(`    ${i + 1}. ${err.message}`);
        console.log(`       位置: 行 ${err.startLine}, 列 ${err.startColumn}`);
      });
    }
  } catch (error) {
    console.error('解析失败:', error);
  }

  console.log('\n');
  console.log('='.repeat(60));
  console.log('示例运行完成！');
}

// 运行示例
if (require.main === module) {
  main().catch(console.error);
}

export { main };
