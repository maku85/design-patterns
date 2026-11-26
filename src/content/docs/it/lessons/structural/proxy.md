---
title: Proxy
description: Un sostituto con la stessa interfaccia che controlla l'accesso all'oggetto reale.
sidebar:
  order: 5
---

## Cosa e perché

A volte vuoi qualcosa tra chi chiama e un oggetto: caricarlo solo quando serve davvero, controllare i permessi prima di ogni chiamata, mettere in cache i risultati, registrare gli accessi. Chi chiama non dovrebbe accorgersi di niente.

Un Proxy ha la **stessa interfaccia** dell'oggetto reale e decide quando e come inoltrargli le chiamate.

Proxy e [Decorator](../decorator/) nel codice si somigliano. La differenza è l'intento: un Decorator *aggiunge* comportamento, un Proxy *controlla l'accesso* all'oggetto.

## Esempio minimo

Un proxy con caricamento pigro: l'immagine pesante viene caricata solo la prima volta che qualcuno la mostra.

```ts
interface ImageSource {
  display(): string;
}

class HeavyImage implements ImageSource {
  private file: string;

  constructor(file: string) {
    this.file = file;
    console.log(`Loading ${file} from disk...`); // expensive
  }

  display() {
    return `Showing ${this.file}`;
  }
}

class LazyImage implements ImageSource {
  private file: string;
  private real?: HeavyImage;

  constructor(file: string) {
    this.file = file;
  }

  display() {
    this.real ??= new HeavyImage(this.file); // created only the first time
    return this.real.display();
  }
}

const gallery: ImageSource[] = [new LazyImage('a.jpg'), new LazyImage('b.jpg')];
console.log('Gallery ready');      // nothing loaded yet
console.log(gallery[0].display()); // Loading a.jpg from disk... then Showing a.jpg
console.log(gallery[0].display()); // Showing a.jpg (already loaded)
```

`b.jpg` non viene mai caricata, perché nessuno la mostra.

## Il `Proxy` integrato

JavaScript ha un oggetto `Proxy` che intercetta lettura, scrittura e cancellazione delle proprietà su **qualunque** oggetto, senza scrivere una classe:

```ts
function readOnly<T extends object>(target: T): T {
  return new Proxy(target, {
    set(_obj, property) {
      throw new Error(`Cannot set "${String(property)}": object is read-only`);
    },
  });
}

const settings = readOnly({ theme: 'dark' });
console.log(settings.theme); // dark

try {
  settings.theme = 'light';
} catch (error) {
  console.log((error as Error).message); // Cannot set "theme": object is read-only
}
```

Per questo caso preciso `Object.freeze` è più semplice. Il `Proxy` integrato dà il meglio quando la regola dipende dalla proprietà o deve eseguire codice: è così che Vue sa quali dati legge il tuo componente e quando ridisegnarlo.

## Errori comuni

- **Rompere l'interfaccia.** Se chi chiama deve sapere che sta parlando con un proxy (per esempio controlla `instanceof HeavyImage`), il proxy non è più trasparente.
- **Il `Proxy` integrato su oggetti speciali.** `Map`, `Set`, `Date` e le classi con campi `#private` tengono i dati in slot interni: le chiamate ai metodi attraverso un `Proxy` possono lanciare `TypeError`.
- **`Proxy` nei punti critici per le prestazioni.** Ogni accesso a una proprietà passa dalla tua trap. In un ciclo che gira milioni di volte, si nota.
- **Costo nascosto.** Un proxy pigro sposta la parte lenta alla prima chiamata. Se la prima chiamata arriva nel momento sbagliato (un clic), carica in anticipo.

## Esercizio

Usando il `Proxy` integrato, scrivi `withAccessLog(obj)`: restituisce un oggetto che funziona come l'originale, ma registra `read <property>` ogni volta che si legge una proprietà.

<details>
<summary>Soluzione</summary>

```ts
function withAccessLog<T extends object>(target: T): T {
  return new Proxy(target, {
    get(obj, property, receiver) {
      console.log(`read ${String(property)}`);
      return Reflect.get(obj, property, receiver);
    },
  });
}

const user = withAccessLog({ name: 'Ada', role: 'admin' });
console.log(user.role); // read role, then admin
```

`Reflect.get` fa quello che avrebbe fatto il normale accesso alla proprietà: usalo per inoltrare l'operazione senza cambiarla.

</details>

## Approfondimenti

- [Decorator](../decorator/)
- [Facade](../facade/)
- [MDN: Proxy (in inglese)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy)
