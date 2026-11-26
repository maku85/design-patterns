---
title: Command
description: Trasformare un'azione in un oggetto, per poterla salvare, mettere in coda e annullare.
sidebar:
  order: 3
---

## Cosa e perché

Di solito un'azione è una chiamata di metodo: succede e sparisce. Ma a volte con un'azione devi fare di più: annullarla, tenerne la cronologia, metterla in coda per eseguirla dopo, o registrarla.

Command trasforma ogni azione in un oggetto con un metodo `execute()` (e spesso `undo()`). Una volta che un'azione è un oggetto, puoi tenerla in una lista come qualunque altro valore.

## Esempio minimo

Un piccolo editor di testo con l'annulla:

```ts
interface Command {
  execute(): void;
  undo(): void;
}

class TextEditor {
  text = '';
}

class AppendCommand implements Command {
  private editor: TextEditor;
  private added: string;

  constructor(editor: TextEditor, added: string) {
    this.editor = editor;
    this.added = added;
  }

  execute() {
    this.editor.text += this.added;
  }

  undo() {
    this.editor.text = this.editor.text.slice(0, this.editor.text.length - this.added.length);
  }
}

class CommandHistory {
  private done: Command[] = [];

  run(command: Command) {
    command.execute();
    this.done.push(command);
  }

  undo() {
    this.done.pop()?.undo();
  }
}

const editor = new TextEditor();
const commands = new CommandHistory();

commands.run(new AppendCommand(editor, 'Hello'));
commands.run(new AppendCommand(editor, ', world'));
console.log(editor.text); // Hello, world

commands.undo();
console.log(editor.text); // Hello
```

`CommandHistory` non sa niente del testo: conosce solo `execute` e `undo`. Aggiungi un `DeleteCommand` o un `BoldCommand` e l'annulla funziona anche per loro.

## Errori comuni

- **Un undo che non ripristina davvero.** `undo` deve riportare esattamente lo stato precedente. Se è difficile da calcolare, salva quello che ti serve quando `execute` viene eseguito (per esempio il testo cancellato).
- **Comandi che dipendono da cose che cambiano.** Se un comando legge uno stato globale quando viene annullato, il risultato può essere diverso da quello del momento in cui è stato eseguito.
- **Un Command senza undo, cronologia o coda.** Allora è solo una funzione. In TypeScript `() => void` è già "un'azione come valore".
- **Dimenticare di svuotare il redo.** Se aggiungi il ripristina, una nuova azione deve svuotare la lista delle azioni da ripristinare, altrimenti il ripristino applicherebbe un'azione su un testo diverso. (È l'esercizio.)

## Esercizio

Scrivi un `UndoRedoHistory` con `run`, `undo` e `redo`. Regole:

- `undo` annulla l'ultima azione e la rende disponibile per `redo`.
- `redo` riesegue l'ultima azione annullata.
- eseguire un nuovo comando svuota la lista delle azioni da ripristinare.

<details>
<summary>Soluzione</summary>

```ts
class UndoRedoHistory {
  private done: Command[] = [];
  private undone: Command[] = [];

  run(command: Command) {
    command.execute();
    this.done.push(command);
    this.undone = [];
  }

  undo() {
    const command = this.done.pop();
    if (!command) return;
    command.undo();
    this.undone.push(command);
  }

  redo() {
    const command = this.undone.pop();
    if (!command) return;
    command.execute();
    this.done.push(command);
  }
}

const doc = new TextEditor();
const steps = new UndoRedoHistory();

steps.run(new AppendCommand(doc, 'a'));
steps.run(new AppendCommand(doc, 'b'));
steps.undo();
steps.redo();
console.log(doc.text); // ab

steps.undo();
steps.run(new AppendCommand(doc, 'c')); // clears the redo list
steps.redo();                           // nothing to redo
console.log(doc.text); // ac
```

</details>

## Approfondimenti

- [Observer](../observer/)
- [State](../state/)
- [Refactoring Guru: Command](https://refactoring.guru/design-patterns/command)
