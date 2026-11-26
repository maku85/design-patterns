---
title: Cosa sono i design pattern
description: Cosa risolvono, come sono classificati e quando non usarli.
sidebar:
  order: 1
---

## Cosa e perché

Quando scrivi codice, alcuni problemi tornano sempre: "devo cambiare comportamento senza riempire tutto di `if`", "devo avvisare più parti del programma quando succede qualcosa". I design pattern danno un nome e una forma alle soluzioni che funzionano.

Il nome conta quanto il codice. Dire "qui usiamo uno Strategy" in una code review descrive un'intera struttura in tre parole.

## Le tre famiglie classiche

Il catalogo più famoso è quello del libro *Design Patterns* (1994) della "Gang of Four": 23 pattern divisi in tre gruppi. Queste lezioni li coprono tutti, con esempi in TypeScript moderno:

| Famiglia | Domanda a cui rispondono | Lezioni |
|---|---|---|
| **Creazionali** | Come creo gli oggetti? | [Factory](../creational/factory/), [Builder](../creational/builder/), [Singleton](../creational/singleton/), [Prototype](../creational/prototype/), [Abstract Factory](../creational/abstract-factory/) |
| **Strutturali** | Come compongo gli oggetti? | [Adapter](../structural/adapter/), [Decorator](../structural/decorator/), [Facade](../structural/facade/), [Composite](../structural/composite/), [Proxy](../structural/proxy/), [Bridge](../structural/bridge/), [Flyweight](../structural/flyweight/) |
| **Comportamentali** | Come comunicano gli oggetti? | [Strategy](../behavioral/strategy/), [Observer](../behavioral/observer/), [Command](../behavioral/command/), [State](../behavioral/state/), [Iterator](../behavioral/iterator/), [Chain of Responsibility](../behavioral/chain-of-responsibility/), [Template Method](../behavioral/template-method/), [Memento](../behavioral/memento/), [Interpreter](../behavioral/interpreter/), [Mediator](../behavioral/mediator/), [Visitor](../behavioral/visitor/) |

In ogni famiglia le lezioni vanno dalla più comune alla più rara: le ultime (Abstract Factory, Bridge, Flyweight, Interpreter, Mediator, Visitor) vale la pena conoscerle, ma nel codice TypeScript di tutti i giorni le scriverai di rado.

## Oltre il catalogo

Il libro è del 1994, e molti pattern che si incontrano oggi non ci sono. L'ultima sezione ne tratta quattro tra i più utili in TypeScript: [Dependency Injection](../beyond-gof/dependency-injection/), [Repository](../beyond-gof/repository/), [Result type](../beyond-gof/result-type/) e [Publish/Subscribe](../beyond-gof/publish-subscribe/).

## Errori comuni

- **Usare un pattern perché esiste.** Un pattern ha un costo: più file, più indirezione. Se basta un `if`, usa un `if`.
- **Copiare alla lettera le versioni del 1994.** Molti pattern sono nati per linguaggi senza funzioni come valori. In TypeScript spesso diventano molto più corti: lo vedrai con [Strategy](../behavioral/strategy/).
- **Imparare il catalogo a memoria.** Impara il problema che ogni pattern risolve: la forma la ritrovi quando ti serve.

## Esercizio

Pensa a un progetto che conosci. Trova un punto dove una funzione ha un lungo `switch` o una catena di `if/else` che sceglie *come* fare qualcosa. Annotalo: ti servirà nella lezione su [Strategy](../behavioral/strategy/).

## Approfondimenti

- [Strategy](../behavioral/strategy/)
- [Observer](../behavioral/observer/)
- [Refactoring Guru: catalogo dei pattern](https://refactoring.guru/design-patterns/catalog)
