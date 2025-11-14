parser grammar MySqlParser;

options {
    tokenVocab = MySqlLexer;
}

// Root rule
root
    : sqlStatements? EOF
    ;

sqlStatements
    : sqlStatement (SEMI sqlStatement)* SEMI?
    ;

sqlStatement
    : selectStatement
    ;

// SELECT statement
selectStatement
    : SELECT selectElements
      fromClause?
      whereClause?
      groupByClause?
      havingClause?
      orderByClause?
      limitClause?
    ;

selectElements
    : (DISTINCT | ALL)? selectElement (COMMA selectElement)*
    | STAR
    ;

selectElement
    : expression (AS? columnAlias)?
    ;

fromClause
    : FROM tableSource (COMMA tableSource)*
    ;

tableSource
    : tableName (AS? tableAlias)?
    | tableName joinPart+
    ;

tableName
    : (databaseName DOT)? identifier
    ;

databaseName
    : identifier
    ;

tableAlias
    : identifier
    ;

columnAlias
    : identifier
    ;

joinPart
    : (INNER | LEFT OUTER? | RIGHT OUTER?)? JOIN
      tableName (AS? tableAlias)?
      (ON expression)?
    ;

whereClause
    : WHERE expression
    ;

groupByClause
    : GROUP BY expression (COMMA expression)*
    ;

havingClause
    : HAVING expression
    ;

orderByClause
    : ORDER BY orderByElement (COMMA orderByElement)*
    ;

orderByElement
    : expression (ASC | DESC)?
    ;

limitClause
    : LIMIT
      (offset=NUMERIC_LITERAL COMMA)?
      rowCount=NUMERIC_LITERAL
    | LIMIT rowCount=NUMERIC_LITERAL
      OFFSET offset=NUMERIC_LITERAL
    ;

// Expressions
expression
    : expression (STAR | SLASH | PERCENT) expression                     # arithmeticExpression
    | expression (PLUS | MINUS) expression                               # arithmeticExpression
    | expression comparisonOperator expression                           # comparisonExpression
    | expression AND expression                                          # logicalExpression
    | expression OR expression                                           # logicalExpression
    | NOT expression                                                     # notExpression
    | predicate                                                          # predicateExpression
    ;

predicate
    : predicate IS NOT? NULL                                             # isNullPredicate
    | predicate NOT? IN LPAREN (selectStatement | expressionList) RPAREN # inPredicate
    | predicate NOT? BETWEEN expression AND expression                   # betweenPredicate
    | predicate NOT? LIKE STRING_LITERAL                                 # likePredicate
    | EXISTS LPAREN selectStatement RPAREN                               # existsPredicate
    | primaryExpression                                                  # primaryExpressionPredicate
    ;

primaryExpression
    : columnName                                                         # columnExpression
    | functionCall                                                       # functionCallExpression
    | literal                                                            # literalExpression
    | LPAREN expression RPAREN                                           # parenthesisExpression
    ;

functionCall
    : aggregateFunction LPAREN (DISTINCT | ALL)? functionArg RPAREN
    | aggregateFunction LPAREN STAR RPAREN
    | identifier LPAREN functionArgs? RPAREN
    ;

aggregateFunction
    : COUNT | SUM | AVG | MAX | MIN
    ;

functionArgs
    : functionArg (COMMA functionArg)*
    ;

functionArg
    : expression
    ;

expressionList
    : expression (COMMA expression)*
    ;

columnName
    : (tableName DOT)? identifier
    ;

comparisonOperator
    : EQ | NEQ | LT | LTE | GT | GTE
    ;

literal
    : STRING_LITERAL
    | NUMERIC_LITERAL
    | NULL
    ;

identifier
    : IDENTIFIER
    | BACKTICK_IDENTIFIER
    ;
