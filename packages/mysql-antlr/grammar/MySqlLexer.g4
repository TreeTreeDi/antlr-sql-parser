lexer grammar MySqlLexer;

// Keywords
SELECT: S E L E C T;
FROM: F R O M;
WHERE: W H E R E;
JOIN: J O I N;
LEFT: L E F T;
RIGHT: R I G H T;
INNER: I N N E R;
OUTER: O U T E R;
ON: O N;
AND: A N D;
OR: O R;
AS: A S;
GROUP: G R O U P;
BY: B Y;
HAVING: H A V I N G;
ORDER: O R D E R;
ASC: A S C;
DESC: D E S C;
LIMIT: L I M I T;
OFFSET: O F F S E T;
DISTINCT: D I S T I N C T;
ALL: A L L;
COUNT: C O U N T;
SUM: S U M;
AVG: A V G;
MAX: M A X;
MIN: M I N;
IN: I N;
BETWEEN: B E T W E E N;
LIKE: L I K E;
IS: I S;
NULL: N U L L;
NOT: N O T;
EXISTS: E X I S T S;

// Operators
EQ: '=';
NEQ: '!=' | '<>';
LT: '<';
LTE: '<=';
GT: '>';
GTE: '>=';
PLUS: '+';
MINUS: '-';
STAR: '*';
SLASH: '/';
PERCENT: '%';
DOT: '.';
COMMA: ',';
SEMI: ';';
LPAREN: '(';
RPAREN: ')';

// Literals
STRING_LITERAL: '\'' (~['\r\n] | '\'\'')* '\'';
NUMERIC_LITERAL: [0-9]+ ('.' [0-9]+)?;

// Identifiers
IDENTIFIER: [a-zA-Z_][a-zA-Z0-9_]*;
BACKTICK_IDENTIFIER: '`' (~[`] | '``')+ '`';

// Whitespace
WHITESPACE: [ \t\r\n]+ -> skip;

// Comments
SINGLE_LINE_COMMENT: ('--' | '#') ~[\r\n]* -> skip;
MULTI_LINE_COMMENT: '/*' .*? '*/' -> skip;

// Case-insensitive fragments
fragment A: [aA];
fragment B: [bB];
fragment C: [cC];
fragment D: [dD];
fragment E: [eE];
fragment F: [fF];
fragment G: [gG];
fragment H: [hH];
fragment I: [iI];
fragment J: [jJ];
fragment K: [kK];
fragment L: [lL];
fragment M: [mM];
fragment N: [nN];
fragment O: [oO];
fragment P: [pP];
fragment Q: [qQ];
fragment R: [rR];
fragment S: [sS];
fragment T: [tT];
fragment U: [uU];
fragment V: [vV];
fragment W: [wW];
fragment X: [xX];
fragment Y: [yY];
fragment Z: [zZ];
