---
title: Template Method
description: Fix the steps of an algorithm in a base class and let subclasses fill in the details.
sidebar:
  order: 7
---

## What and why

Several reports are generated the same way: fetch the data, write a header, format each row, write a footer. What changes between a CSV and a table is only *how* some steps are done, not the order.

Template Method puts the fixed sequence in a base class method (the "template method") and leaves some steps to the subclasses. Steps with a sensible default are called **hooks**: subclasses may override them, but do not have to.

## Minimal example

```ts
abstract class Report {
  // The template method: the order of the steps is decided here, once.
  generate(): string {
    const rows = this.fetchRows();
    return [this.header(), ...rows.map((row) => this.formatRow(row)), this.footer(rows.length)].join('\n');
  }

  protected abstract fetchRows(): string[][];
  protected abstract formatRow(row: string[]): string;

  // Hooks: they have a default, subclasses can override them.
  protected header(): string {
    return '--- Report ---';
  }

  protected footer(count: number): string {
    return `Total: ${count}`;
  }
}

class CsvReport extends Report {
  protected fetchRows() {
    return [['Ada', '36'], ['Alan', '41']];
  }

  protected formatRow(row: string[]) {
    return row.join(',');
  }

  protected header() {
    return 'name,age';
  }
}

class TableReport extends Report {
  protected fetchRows() {
    return [['Ada', '36'], ['Alan', '41']];
  }

  protected formatRow(row: string[]) {
    return `| ${row.join(' | ')} |`;
  }
}

console.log(new CsvReport().generate());
// name,age
// Ada,36
// Alan,41
// Total: 2

console.log(new TableReport().generate());
// --- Report ---
// | Ada | 36 |
// | Alan | 41 |
// Total: 2
```

`abstract` methods must be implemented by subclasses: TypeScript gives an error if one is missing.

## Common mistakes

- **Subclasses that override the template method itself.** Then the fixed order is not fixed anymore. TypeScript has no `final` keyword to prevent it: write it in a comment and in code review.
- **Deep hierarchies.** `Report → CsvReport → ExcelCsvReport → ...` quickly becomes hard to follow. One level is usually enough.
- **Too many hooks.** If every step is overridable, the base class no longer guarantees anything.
- **Inheritance where composition is enough.** If the steps are just functions, you can pass them as parameters, with no class at all. That is the exercise.

## Exercise

Rewrite the same idea **without classes**: a function `generateReport(steps)` that receives an object with `fetchRows`, `formatRow` and an optional `header`, and returns the same text as `Report.generate()`.

<details>
<summary>Solution</summary>

```ts
type ReportSteps = {
  fetchRows: () => string[][];
  formatRow: (row: string[]) => string;
  header?: () => string;
};

function generateReport(steps: ReportSteps): string {
  const rows = steps.fetchRows();
  const header = steps.header?.() ?? '--- Report ---';
  return [header, ...rows.map((row) => steps.formatRow(row)), `Total: ${rows.length}`].join('\n');
}

console.log(generateReport({ fetchRows: () => [['Grace', '45']], formatRow: (row) => row.join(';') }));
// --- Report ---
// Grace;45
// Total: 1
```

It is the same skeleton, but the steps are passed in instead of inherited: each one is a small [Strategy](../strategy/). You can mix steps freely, which inheritance does not allow.

</details>

## Further reading

- [Strategy](../strategy/)
- [Factory](../../creational/factory/)
- [Refactoring Guru: Template Method](https://refactoring.guru/design-patterns/template-method)
