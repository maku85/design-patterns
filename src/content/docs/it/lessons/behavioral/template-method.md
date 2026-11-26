---
title: Template Method
description: Fissare i passi di un algoritmo in una classe base e lasciare i dettagli alle sottoclassi.
sidebar:
  order: 7
---

## Cosa e perché

Diversi report si generano allo stesso modo: recuperare i dati, scrivere un'intestazione, formattare ogni riga, scrivere un piè di pagina. Tra un CSV e una tabella cambia solo *come* si fanno alcuni passi, non l'ordine.

Template Method mette la sequenza fissa in un metodo della classe base (il "template method") e lascia alcuni passi alle sottoclassi. I passi con un comportamento predefinito sensato si chiamano **hook**: le sottoclassi possono ridefinirli, ma non sono obbligate.

## Esempio minimo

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

I metodi `abstract` devono essere implementati dalle sottoclassi: TypeScript dà errore se ne manca uno.

## Errori comuni

- **Sottoclassi che ridefiniscono il template method stesso.** Allora l'ordine fisso non è più fisso. TypeScript non ha una parola chiave `final` per impedirlo: scrivilo in un commento e controllalo in code review.
- **Gerarchie profonde.** `Report → CsvReport → ExcelCsvReport → ...` diventa presto difficile da seguire. Di solito basta un livello.
- **Troppi hook.** Se ogni passo si può ridefinire, la classe base non garantisce più niente.
- **Ereditarietà dove basta la composizione.** Se i passi sono solo funzioni, puoi passarle come parametri, senza nessuna classe. È l'esercizio.

## Esercizio

Riscrivi la stessa idea **senza classi**: una funzione `generateReport(steps)` che riceve un oggetto con `fetchRows`, `formatRow` e un `header` opzionale, e restituisce lo stesso testo di `Report.generate()`.

<details>
<summary>Soluzione</summary>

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

È lo stesso scheletro, ma i passi vengono passati invece che ereditati: ognuno è una piccola [Strategy](../strategy/). Puoi combinare i passi liberamente, cosa che l'ereditarietà non permette.

</details>

## Approfondimenti

- [Strategy](../strategy/)
- [Factory](../../creational/factory/)
- [Refactoring Guru: Template Method](https://refactoring.guru/design-patterns/template-method)
