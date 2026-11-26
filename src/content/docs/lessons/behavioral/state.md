---
title: State
description: Let an object change behavior when its state changes, without a switch in every method.
sidebar:
  order: 4
---

## What and why

A document can be a draft, in review or published. Depending on the state, the same action does different things: editing a draft changes the text, editing during review is not allowed, editing a published document sends it back to draft.

The obvious solution is a `switch (status)` in every method. With three states and two methods it is fine; with six states and five methods, every change means touching every `switch`.

With State, each state is an object that knows how to handle each action. The document delegates to its current state, and the state decides what happens next.

## The problem

```ts
edit(text: string) {
  switch (this.status) {
    case 'draft': this.text = text; break;
    case 'review': console.log('Cannot edit during review'); break;
    case 'published': this.text = text; this.status = 'draft'; break;
  }
}
// ...and the same switch in publish(), archive(), reject()...
```

## Minimal example

```ts
interface DocState {
  readonly name: string;
  publish(doc: Doc): void;
  edit(doc: Doc, text: string): void;
}

class Draft implements DocState {
  readonly name = 'draft';
  publish(doc: Doc) {
    doc.state = new Review();
  }
  edit(doc: Doc, text: string) {
    doc.text = text;
  }
}

class Review implements DocState {
  readonly name = 'review';
  publish(doc: Doc) {
    doc.state = new Published();
  }
  edit() {
    console.log('Cannot edit during review');
  }
}

class Published implements DocState {
  readonly name = 'published';
  publish() {
    console.log('Already published');
  }
  edit(doc: Doc, text: string) {
    doc.text = text;
    doc.state = new Draft(); // editing a published document starts a new draft
  }
}

class Doc {
  state: DocState = new Draft();
  text = '';

  publish() {
    this.state.publish(this);
  }
  edit(text: string) {
    this.state.edit(this, text);
  }
}

const doc = new Doc();
doc.edit('First version');
doc.publish();             // draft → review
doc.edit('Sneaky change'); // Cannot edit during review
doc.publish();             // review → published
console.log(doc.state.name, '-', doc.text); // published - First version

doc.edit('Typo fix');
console.log(doc.state.name); // draft
```

Adding a state means adding a class, not editing every `switch`. And everything a state does is in one place.

## Common mistakes

- **State for two states.** A boolean and an `if` are clearer.
- **Transitions you cannot see.** With State, the flow (draft → review → published) is spread across classes. If what changes between states is only *which transitions are allowed*, a transition table is easier to read (that is the exercise).
- **States that hold data.** Keep data in the context (`Doc`), and states without fields. Then you could even reuse one instance of each state.
- **Forgetting impossible actions.** Every state must decide what to do with every action, even if it is only "not allowed". The interface forces you to: that is one of the advantages.

## Exercise

Model the same flow (`draft`, `review`, `published`; actions `publish` and `edit`) with a **transition table** instead of classes: an object that, for each state, lists the allowed actions and the next state. Write `next(status, action)`, which returns the new state or throws `Cannot <action> while <status>`.

<details>
<summary>Solution</summary>

```ts
type Status = 'draft' | 'review' | 'published';
type Action = 'publish' | 'edit';

const transitions: Record<Status, Partial<Record<Action, Status>>> = {
  draft: { publish: 'review', edit: 'draft' },
  review: { publish: 'published' },
  published: { edit: 'draft' },
};

function next(status: Status, action: Action): Status {
  const target = transitions[status][action];
  if (!target) throw new Error(`Cannot ${action} while ${status}`);
  return target;
}

let current: Status = 'draft';
current = next(current, 'publish');
current = next(current, 'publish');
console.log(current); // published

try {
  next('review', 'edit');
} catch (error) {
  console.log((error as Error).message); // Cannot edit while review
}
```

The whole flow fits in five lines you can read at a glance. Use the table when states only differ in their transitions; use the State pattern when they also differ in **behavior**.

</details>

## Further reading

- [Strategy](../strategy/): same structure, but Strategy is chosen from outside, while a State replaces itself
- [Command](../command/)
- [Refactoring Guru: State](https://refactoring.guru/design-patterns/state)
