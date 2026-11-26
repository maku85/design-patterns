---
title: State
description: Far cambiare comportamento a un oggetto quando cambia il suo stato, senza uno switch in ogni metodo.
sidebar:
  order: 4
---

## Cosa e perché

Un documento può essere una bozza, in revisione o pubblicato. A seconda dello stato, la stessa azione fa cose diverse: modificare una bozza cambia il testo, modificare durante la revisione non è permesso, modificare un documento pubblicato lo riporta a bozza.

La soluzione ovvia è uno `switch (status)` in ogni metodo. Con tre stati e due metodi va bene; con sei stati e cinque metodi, ogni modifica significa toccare ogni `switch`.

Con State, ogni stato è un oggetto che sa come gestire ogni azione. Il documento delega al suo stato corrente, e lo stato decide cosa succede dopo.

## Il problema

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

## Esempio minimo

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

Aggiungere uno stato significa aggiungere una classe, non modificare ogni `switch`. E tutto quello che fa uno stato sta in un solo punto.

## Errori comuni

- **State per due stati.** Un booleano e un `if` sono più chiari.
- **Transizioni che non si vedono.** Con State, il flusso (bozza → revisione → pubblicato) è sparso tra le classi. Se tra uno stato e l'altro cambia solo *quali transizioni sono permesse*, una tabella delle transizioni è più leggibile (è l'esercizio).
- **Stati che contengono dati.** Tieni i dati nel contesto (`Doc`) e gli stati senza campi. Così potresti anche riusare un'unica istanza per ogni stato.
- **Dimenticare le azioni impossibili.** Ogni stato deve decidere cosa fare con ogni azione, anche se è solo "non permesso". L'interfaccia ti obbliga a farlo: è uno dei vantaggi.

## Esercizio

Modella lo stesso flusso (`draft`, `review`, `published`; azioni `publish` e `edit`) con una **tabella delle transizioni** invece che con le classi: un oggetto che, per ogni stato, elenca le azioni permesse e lo stato successivo. Scrivi `next(status, action)`, che restituisce il nuovo stato o lancia `Cannot <action> while <status>`.

<details>
<summary>Soluzione</summary>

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

L'intero flusso sta in cinque righe che si leggono a colpo d'occhio. Usa la tabella quando gli stati differiscono solo per le transizioni; usa il pattern State quando differiscono anche nel **comportamento**.

</details>

## Approfondimenti

- [Strategy](../strategy/): stessa struttura, ma la Strategy viene scelta da fuori, mentre uno State si sostituisce da solo
- [Command](../command/)
- [Refactoring Guru: State](https://refactoring.guru/design-patterns/state)
