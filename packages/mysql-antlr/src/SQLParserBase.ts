/**
 * MySQL Parser 基类
 *
 * 来源: https://github.com/DTStack/dt-sql-parser/blob/main/src/lib/SQLParserBase.ts
 * 适配 antlr4 (而非 antlr4ng)
 *
 * 核心功能：
 * - caretTokenIndex: 光标位置，用于自动补全
 * - entityCollecting: 是否收集实体（表/列名等）
 * - shouldMatchEmpty: 判断是否应匹配空串（用于光标位置的智能补全）
 */

import antlr4 from 'antlr4';

export class SQLParserBase extends antlr4.Parser {
  /**
   * 光标在 token 流中的位置
   * 用于自动补全时定位用户输入位置
   */
  public caretTokenIndex = -1;

  /**
   * 是否正在收集实体信息（表名、列名等）
   * 在实体收集模式下，parser 会记录所有遇到的数据库对象
   */
  public entityCollecting = false;

  constructor(input: any) {
    super(input);
  }

  /**
   * 兼容属性：antlr4ng 使用 tokenStream，antlr4 使用 _input
   * 提供 getter 以保持 API 一致性
   */
  get tokenStream(): any {
    return this._input;
  }

  /**
   * 判断是否应该匹配空字符串
   *
   * 逻辑来自 dt-sql-parser 官方实现：
   * https://github.com/DTStack/dt-sql-parser/blob/main/src/lib/SQLParserBase.ts
   *
   * 当满足以下条件时返回 true：
   * 1. 正在进行实体收集 (entityCollecting = true)
   * 2. 光标位置在当前 token 范围内
   *    - 前一个 token 的位置 <= caretTokenIndex
   *    - 当前 token 的位置 >= caretTokenIndex
   *
   * 这个方法用于在光标位置进行智能补全时，
   * 允许某些规则匹配空字符串，从而触发补全建议
   */
  public shouldMatchEmpty(): boolean {
    return this.entityCollecting
      && (this.tokenStream.LT(-1)?.tokenIndex ?? Infinity) <= this.caretTokenIndex
      && (this.tokenStream.LT(1)?.tokenIndex ?? -Infinity) >= this.caretTokenIndex;
  }

  /**
   * 程序入口规则（子类需要实现）
   * 对于 MySQL，这通常是 root() 或 sqlStatements()
   *
   * 注意：这是抽象方法，但 TypeScript 编译后子类会自动继承
   */
  public program(): any {
    // 默认实现，MySqlParser 会覆盖此方法
    return null;
  }
}

export default SQLParserBase;
