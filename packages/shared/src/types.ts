/**
 * SQL 子句类型
 * 用于标识当前光标所在的 SQL 语句上下文
 */
export type SqlClause =
  | 'STATEMENT_START'  // 语句开始位置
  | 'SELECT'           // SELECT 子句（列选择）
  | 'FROM'             // FROM 子句（表选择）
  | 'WHERE'            // WHERE 子句（条件过滤）
  | 'JOIN_ON'          // JOIN ON 子句（连接条件）
  | 'GROUP_BY'         // GROUP BY 子句
  | 'HAVING'           // HAVING 子句
  | 'ORDER_BY'         // ORDER BY 子句
  | 'LIMIT'            // LIMIT 子句
  | 'FUNCTION_ARG';    // 函数参数位置

/**
 * 解析器上下文
 * 这是 parser-worker 的核心输出，包含光标位置的所有语法信息
 */
export interface ParserContext {
  /** 当前所在的 SQL 子句类型 */
  clause: SqlClause;

  /** ANTLR 期望的 token 类型列表（如 ['IDENTIFIER', 'NUMBER', 'STRING']） */
  expectedTokenKinds: string[];

  /** 当前光标前的 token 前缀（用于过滤补全建议） */
  tokenPrefix?: string;

  /** 当前使用的数据库名 */
  db?: string;

  /** 当前操作的表名 */
  table?: string;

  /** 表别名 */
  tableAlias?: string;

  /** JOIN 场景下的左表 */
  leftTable?: string;

  /** JOIN 场景下的右表 */
  rightTable?: string;

  /** 所有可用的表（包括 FROM 和 JOIN 的表） */
  availableTables?: Array<{
    name: string;
    alias?: string;
  }>;
}

/**
 * 解析请求
 */
export interface ParserRequest {
  /** SQL 语句 */
  sql: string;

  /** 光标位置（字符偏移量，从 0 开始） */
  cursorOffset: number;
}

/**
 * 解析错误信息
 */
export interface ParserError {
  /** 错误消息 */
  message: string;

  /** 起始行号（从 1 开始） */
  startLine: number;

  /** 起始列号（从 1 开始） */
  startColumn: number;

  /** 结束行号 */
  endLine: number;

  /** 结束列号 */
  endColumn: number;

  /** 错误严重程度 */
  severity: 'error' | 'warning';
}

/**
 * 解析结果（包含上下文和错误信息）
 */
export interface ParserResult {
  /** 解析上下文 */
  context: ParserContext;

  /** 语法错误列表 */
  errors: ParserError[];
}
