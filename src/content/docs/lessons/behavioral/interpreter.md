---
title: Interpreter
description: Represent the rules of a small language as a tree, and evaluate it.
sidebar:
  order: 9
---

## What and why

Sometimes users need to write small rules: a pricing formula (`price * quantity + shipping`), a filter (`age > 18 and country = "IT"`), a condition in a workflow. You do not want to change code for every new rule.

The Interpreter pattern represents each rule as a **tree** of small pieces (numbers, variables, operations), and evaluates it by walking the tree. Each kind of piece knows how to compute its own value.

Turning *text* into the tree (parsing) is a separate problem, and not part of the pattern. Here we build the tree by hand.

## Minimal example

```ts
type Expr =
  | { kind: 'num'; value: number }
  | { kind: 'var'; name: string }
  | { kind: 'add'; left: Expr; right: Expr }
  | { kind: 'mul'; left: Expr; right: Expr };

function evaluate(expr: Expr, vars: Record<string, number>): number {
  switch (expr.kind) {
    case 'num':
      return expr.value;
    case 'var': {
      const value = vars[expr.name];
      if (value === undefined) throw new Error(`Unknown variable: ${expr.name}`);
      return value;
    }
    case 'add':
      return evaluate(expr.left, vars) + evaluate(expr.right, vars);
    case 'mul':
      return evaluate(expr.left, vars) * evaluate(expr.right, vars);
  }
}

// price * quantity + shipping
const total: Expr = {
  kind: 'add',
  left: { kind: 'mul', left: { kind: 'var', name: 'price' }, right: { kind: 'var', name: 'quantity' } },
  right: { kind: 'var', name: 'shipping' },
};

console.log(evaluate(total, { price: 10, quantity: 3, shipping: 5 })); // 35
```

The same tree can be evaluated with different variables, saved as JSON, or shown to the user. In the original book each kind of piece is a class with an `interpret()` method; in TypeScript a union type and a `switch` are the usual form.

## Common mistakes

- **Writing a real programming language this way.** For anything bigger than a few rules, use an existing parser library or an existing language (JSON Logic, a sandboxed JavaScript engine).
- **Using `eval()` instead.** Evaluating user text as JavaScript lets users run any code on your machine. An interpreter only understands what you allowed.
- **Forgetting errors.** Unknown variables, division by zero, a tree that is too deep: the interpreter must fail with a clear message, not with `NaN`.

## Exercise

Write `toText(expr)` that turns the tree back into readable text with parentheses. For the example above it should print `((price * quantity) + shipping)`.

<details>
<summary>Solution</summary>

```ts
function toText(expr: Expr): string {
  switch (expr.kind) {
    case 'num':
      return String(expr.value);
    case 'var':
      return expr.name;
    case 'add':
      return `(${toText(expr.left)} + ${toText(expr.right)})`;
    case 'mul':
      return `(${toText(expr.left)} * ${toText(expr.right)})`;
  }
}

console.log(toText(total)); // ((price * quantity) + shipping)
```

`evaluate` and `toText` are two different ways to "interpret" the same tree. Adding new operations on a fixed set of types is exactly the problem [Visitor](../visitor/) is about.

</details>

## Further reading

- [Composite](../../structural/composite/): the expression tree is a composite
- [Visitor](../visitor/)
- [Wikipedia: Interpreter pattern](https://en.wikipedia.org/wiki/Interpreter_pattern)
