import { regionCity } from "@/lib/monitors";
import type { CompareOperator, ExpressionNode, ExpressionOperand, ExpressionValue } from "@/types/alerts";
import type { RegionCode } from "@/types/monitor";
import { formatFieldValue, operandField } from "./catalog";

type Comparison = Extract<ExpressionNode, { type: "compare" }>;

const OPERATOR_WORDS: Record<CompareOperator, string> = {
  ">": "is above",
  ">=": "is at least",
  "<": "is below",
  "<=": "is at most",
  "==": "is",
  "!=": "is not",
};

const FIELD_WORDS: Record<string, string> = {
  status: "the monitor",
  latency: "latency",
  error_rate: "the error rate",
  ssl_days_remaining: "the certificate's remaining life",
  status_code: "the status code",
  region: "the region",
  region_count: "the number of failing regions",
};

const FUNCTION_WORDS: Record<string, string> = { avg: "average", max: "the slowest" };

function operandWords(operand: ExpressionOperand) {
  if (operand.type === "field") return FIELD_WORDS[operand.name] ?? operand.name;
  return `${FUNCTION_WORDS[operand.name] ?? operand.name} ${FIELD_WORDS[operand.arg] ?? operand.arg}`;
}

function valueWords({ left }: Comparison, value: ExpressionValue) {
  const field = operandField(left);
  if (typeof value === "number") return field.unit === "d" ? `${value} days` : formatFieldValue(field, value);
  return field.name === "region" ? regionCity(value as RegionCode) : value;
}

function describeComparison(node: Comparison) {
  return `${operandWords(node.left)} ${OPERATOR_WORDS[node.op]} ${valueWords(node, node.right)}`;
}

// Mixed and/or groups read ambiguously as prose, so they return null and callers show the expression.
export function describeExpression(ast: ExpressionNode): string | null {
  if (ast.type === "compare") return describeComparison(ast);
  const parts = ast.children.map((child) => (child.type === "compare" ? describeComparison(child) : null));
  return parts.includes(null) ? null : parts.join(` ${ast.type} `);
}
