---
title: Mediator
description: Let objects talk through a central coordinator instead of directly to each other.
sidebar:
  order: 10
---

## What and why

In a chat, if every user kept a reference to every other user, adding a person would mean updating everyone. With 10 users there are 45 connections; with 100, almost 5,000.

With Mediator, objects do not talk to each other: they talk to a **mediator**, which knows everyone and decides who receives what. Each object has only one connection, and the rules of the interaction live in one place.

## Minimal example

```ts
class Member {
  readonly name: string;
  readonly inbox: string[] = [];
  room?: ChatRoom;

  constructor(name: string) {
    this.name = name;
  }

  say(text: string, to?: string) {
    this.room?.send(this.name, text, to);
  }

  receive(from: string, text: string) {
    this.inbox.push(`${from}: ${text}`);
  }
}

class ChatRoom {
  private members = new Map<string, Member>();

  join(member: Member) {
    this.members.set(member.name, member);
    member.room = this;
  }

  send(from: string, text: string, to?: string) {
    for (const [name, member] of this.members) {
      if (name !== from && (to === undefined || to === name)) member.receive(from, text);
    }
  }
}

const room = new ChatRoom();
const ada = new Member('Ada');
const alan = new Member('Alan');
const grace = new Member('Grace');
[ada, alan, grace].forEach((member) => room.join(member));

ada.say('Hi everyone');
alan.say('Hi Ada', 'Ada'); // private message

console.log(ada.inbox);   // [ 'Alan: Hi Ada' ]
console.log(alan.inbox);  // [ 'Ada: Hi everyone' ]
console.log(grace.inbox); // [ 'Ada: Hi everyone' ]
```

`Member` knows nothing about the other members. Private messages, muting, moderation: all of it can be added to `ChatRoom` without touching `Member`.

**Mediator or [Observer](../observer/)?** Observer broadcasts an event to whoever subscribed, without knowing who they are. A Mediator knows the participants and contains the *rules* of how they interact.

## Common mistakes

- **A mediator that knows too much.** All the logic moves into the mediator, which grows into a "god object". Keep in the participants what concerns only them.
- **Participants that bypass it.** If some objects still talk directly, you have two communication paths and the advantage is lost.
- **Using it for two objects.** If only two objects interact, a direct call is clearer.

## Exercise

A form has two fields, `country` and `vatNumber`. Rule: when the country is not in the EU, the VAT field is cleared and disabled. Write a `FormMediator` that owns both fields and applies the rule, so the fields do not need to know about each other. Use `IT`, `FR`, `DE` and `ES` as EU countries.

<details>
<summary>Solution</summary>

```ts
type Field = { value: string; disabled: boolean };

class FormMediator {
  readonly country: Field = { value: '', disabled: false };
  readonly vatNumber: Field = { value: '', disabled: false };
  private euCountries = new Set(['IT', 'FR', 'DE', 'ES']);

  changed(field: 'country' | 'vatNumber', value: string) {
    this[field].value = value;
    if (field === 'country') {
      const inEu = this.euCountries.has(value);
      this.vatNumber.disabled = !inEu;
      if (!inEu) this.vatNumber.value = '';
    }
  }
}

const form = new FormMediator();
form.changed('country', 'IT');
form.changed('vatNumber', 'IT12345678901');
form.changed('country', 'US');

console.log(form.vatNumber); // { value: '', disabled: true }
```

In a UI framework, this is often a parent component that coordinates its child components.

</details>

## Further reading

- [Observer](../observer/)
- [Facade](../../structural/facade/): it also sits in the middle, but simplifies access instead of coordinating peers
- [Refactoring Guru: Mediator](https://refactoring.guru/design-patterns/mediator)
