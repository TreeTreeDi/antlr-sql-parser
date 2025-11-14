/**
 * Token 期望类型推断
 *
 * 使用 antlr4-c3 库获取当前位置期望的 token 类型
 */

/**
 * 获取光标位置期望的 token 类型
 *
 * @param parser ANTLR parser 实例
 * @param cursorOffset 光标字符偏移量
 * @returns 期望的 token 类型列表
 */
export function getExpectedTokenKinds(parser: any, cursorOffset: number): string[] {
  try {
    // TODO: 使用 antlr4-c3 的 CodeCompletionCore 获取期望的 token
    // 这需要更复杂的实现，涉及 token 索引转换和 C3 库的集成
    //
    // 当前返回简化的推断结果

    // 简化实现：基于 parser 的状态推断
    // 实际项目中应使用 antlr4-c3 库

    const expectedTokens: string[] = [];

    // 从 parser 的错误恢复机制获取期望的 token
    if (parser._interp && parser._interp.atn) {
      // 获取当前状态期望的 token 类型
      // 这里需要更详细的实现
      expectedTokens.push('IDENTIFIER');
    }

    return expectedTokens;
  } catch (error) {
    console.warn('Failed to get expected tokens:', error);
    return ['IDENTIFIER']; // 默认期望标识符
  }
}

/**
 * 使用 antlr4-c3 获取代码补全建议（完整实现）
 *
 * 注意：这是一个占位实现，需要在生成 parser 后完善
 */
export function getCodeCompletionSuggestions(
  parser: any,
  tokens: any,
  cursorTokenIndex: number
): string[] {
  try {
    // 使用 antlr4-c3 的 CodeCompletionCore
    // const { CodeCompletionCore } = require('antlr4-c3');
    //
    // const core = new CodeCompletionCore(parser);
    //
    // // 可选：设置首选规则
    // core.preferredRules = new Set([
    //   parser.RULE_tableName,
    //   parser.RULE_columnName,
    // ]);
    //
    // const candidates = core.collectCandidates(cursorTokenIndex);
    //
    // // 转换候选 token 为字符串
    // const tokenNames = [];
    // for (const tokenType of candidates.tokens.keys()) {
    //   const tokenName = parser.symbolicNames[tokenType];
    //   if (tokenName) {
    //     tokenNames.push(tokenName);
    //   }
    // }
    //
    // return tokenNames;

    // 占位实现
    return ['IDENTIFIER', 'SELECT', 'FROM', 'WHERE'];
  } catch (error) {
    console.warn('Failed to get code completion suggestions:', error);
    return [];
  }
}
