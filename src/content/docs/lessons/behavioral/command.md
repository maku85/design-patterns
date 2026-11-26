---
title: Command
description: Turn an action into an object, so you can store it, queue it and undo it.
sidebar:
  order: 3
---

## What and why

Normally an action is a method call: it happens and it is gone. But sometimes you need to do more with an action: undo it, keep a history, put it in a queue to run later, or log it.

Command turns each action into an object with an `execute()` method (and often `undo()`). Once an action is an object, you can keep it in a list like any other value.

## Minimal example

A tiny text editor with undo:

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

`CommandHistory` knows nothing about text: it only knows `execute` and `undo`. Add a `DeleteCommand` or a `BoldCommand` and undo works for them too.

## Common mistakes

- **An undo that does not really restore.** `undo` must bring back exactly the previous state. If that is hard to compute, save what you need when `execute` runs (for example, the deleted text).
- **Commands that depend on things that change.** If a command reads global state when it is undone, the result can differ from what it was when it ran.
- **A Command without undo, history or queue.** Then it is just a function. In TypeScript `() => void` is already "an action as a value".
- **Forgetting to clear redo.** If you add redo, a new action must empty the redo list, or redoing would apply an action on top of a different text. (That is the exercise.)

## Exercise

Write an `UndoRedoHistory` with `run`, `undo` and `redo`. Rules:

- `undo` undoes the last action and makes it available to `redo`.
- `redo` runs again the last undone action.
- running a new command empties the list of actions to redo.

<details>
<summary>Solution</summary>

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

## Further reading

- [Observer](../observer/)
- [State](../state/)
- [Refactoring Guru: Command](https://refactoring.guru/design-patterns/command)
