---
title: What design patterns are
description: What they solve, how they are classified and when not to use them.
sidebar:
  order: 1
---

## What and why

Some problems keep coming back when you write code: "I need to change behavior without filling everything with `if`s", "I need to notify several parts of the program when something happens". Design patterns give a name and a shape to the solutions that work.

The name matters as much as the code. Saying "we use a Strategy here" in a code review describes a whole structure in three words.

## The three classic families

The best-known catalog comes from the book *Design Patterns* (1994) by the "Gang of Four": 23 patterns in three groups. These lessons cover all of them, with examples in modern TypeScript:

| Family | Question they answer | Lessons |
|---|---|---|
| **Creational** | How do I create objects? | [Factory](../creational/factory/), [Builder](../creational/builder/), [Singleton](../creational/singleton/), [Prototype](../creational/prototype/), [Abstract Factory](../creational/abstract-factory/) |
| **Structural** | How do I compose objects? | [Adapter](../structural/adapter/), [Decorator](../structural/decorator/), [Facade](../structural/facade/), [Composite](../structural/composite/), [Proxy](../structural/proxy/), [Bridge](../structural/bridge/), [Flyweight](../structural/flyweight/) |
| **Behavioral** | How do objects communicate? | [Strategy](../behavioral/strategy/), [Observer](../behavioral/observer/), [Command](../behavioral/command/), [State](../behavioral/state/), [Iterator](../behavioral/iterator/), [Chain of Responsibility](../behavioral/chain-of-responsibility/), [Template Method](../behavioral/template-method/), [Memento](../behavioral/memento/), [Interpreter](../behavioral/interpreter/), [Mediator](../behavioral/mediator/), [Visitor](../behavioral/visitor/) |

In each family the lessons go from the most common to the rarest: the last ones (Abstract Factory, Bridge, Flyweight, Interpreter, Mediator, Visitor) are worth knowing, but you will seldom write them in everyday TypeScript code.

## Beyond the catalog

The book is from 1994, and many patterns you meet today are not in it. The last section covers four of the most useful in TypeScript: [Dependency Injection](../beyond-gof/dependency-injection/), [Repository](../beyond-gof/repository/), [Result type](../beyond-gof/result-type/) and [Publish/Subscribe](../beyond-gof/publish-subscribe/).

## Common mistakes

- **Using a pattern because it exists.** A pattern has a cost: more files, more indirection. If an `if` is enough, use an `if`.
- **Copying the 1994 versions literally.** Many patterns were born for languages without functions as values. In TypeScript they often become much shorter: you will see it with [Strategy](../behavioral/strategy/).
- **Memorizing the catalog.** Learn the problem each pattern solves: you will find the shape when you need it.

## Exercise

Think of a project you know. Find a place where a function has a long `switch` or an `if/else` chain that chooses *how* to do something. Write it down: you will use it in the [Strategy](../behavioral/strategy/) lesson.

## Further reading

- [Strategy](../behavioral/strategy/)
- [Observer](../behavioral/observer/)
- [Refactoring Guru: pattern catalog](https://refactoring.guru/design-patterns/catalog)
