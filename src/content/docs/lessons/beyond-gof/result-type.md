---
title: Result type
description: Return errors as values, so the type system makes the caller handle them.
sidebar:
  order: 3
---

## What and why

`function parseAge(input: string): number` can throw. Nothing in its signature says so, and nothing forces the caller to handle it: you find out in production.

A **Result** type makes failure part of the return value: the function returns either a success with a value, or a failure with an error. TypeScript then refuses to let you use the value until you have checked which one you got.

The idea comes from languages like Rust and Haskell, and it is more and more common in TypeScript.

## Minimal example

```ts
type Result<T, E = string> = { ok: true; value: T } | { ok: false; error: E };

const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
const err = <E>(error: E): Result<never, E> => ({ ok: false, error });

type AgeError = 'not a number' | 'out of range';

function parseAge(input: string): Result<number, AgeError> {
  const age = Number(input);
  if (input.trim() === '' || Number.isNaN(age)) return err('not a number');
  if (age < 0 || age > 150) return err('out of range');
  return ok(age);
}

for (const input of ['42', 'abc', '200']) {
  const result = parseAge(input);
  if (result.ok) console.log(`${input} → age ${result.value}`);
  else console.log(`${input} → error: ${result.error}`);
}
// 42 → age 42
// abc → error: not a number
// 200 → error: out of range
```

Try writing `result.value` before the `if`: TypeScript gives an error, because `value` exists only when `ok` is `true`. And `AgeError` lists exactly which errors can happen.

## When to still throw

Result is for **expected** failures: invalid input, a record not found, a payment declined. For **bugs** and truly unexpected situations (a missing configuration, an impossible state), throwing is still right: there is nothing sensible the caller could do.

## Common mistakes

- **Ignoring the result.** TypeScript does not warn you if you call `parseAge(x)` and never look at the result. A linter rule can.
- **Throwing *and* returning Result.** A function that returns a Result but can also throw gives the caller two error paths to handle. Pick one.
- **Errors as vague strings.** `error: string` tells the caller little. A union of literals (`'not a number' | 'out of range'`) or of objects with a `kind` lets them react to each case.
- **Result everywhere.** Wrapping every internal function makes the code noisy. Use it at the edges where failures are expected: parsing, validation, calls to external services.

Libraries like `neverthrow` and `Effect` offer richer versions, with helpers to chain results.

## Exercise

Write `validateEmail(input)` that returns `Result<string, 'invalid email'>` (valid if it contains `@`), then `parseSignup(form)` that validates `{ age: string; email: string }` with `parseAge` and `validateEmail`, and returns the **first** error, or `{ age, email }` if both are valid.

<details>
<summary>Solution</summary>

```ts
function validateEmail(input: string): Result<string, 'invalid email'> {
  return input.includes('@') ? ok(input) : err('invalid email');
}

function parseSignup(form: { age: string; email: string }): Result<{ age: number; email: string }, AgeError | 'invalid email'> {
  const age = parseAge(form.age);
  if (!age.ok) return age;
  const email = validateEmail(form.email);
  if (!email.ok) return email;
  return ok({ age: age.value, email: email.value });
}

console.log(parseSignup({ age: '30', email: 'ada@example.com' })); // { ok: true, value: { age: 30, email: 'ada@example.com' } }
console.log(parseSignup({ age: '30', email: 'nope' }));            // { ok: false, error: 'invalid email' }
```

The return type lists every error `parseSignup` can produce. If you add a new check with a new error and forget to add it there, TypeScript tells you.

</details>

## Further reading

- [Chain of Responsibility](../../behavioral/chain-of-responsibility/)
- [Publish/Subscribe](../publish-subscribe/)
- [TypeScript Handbook: Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
