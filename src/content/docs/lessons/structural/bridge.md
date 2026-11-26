---
title: Bridge
description: Split something that varies in two directions into two separate hierarchies.
sidebar:
  order: 6
---

## What and why

You send two kinds of notices (reminders and urgent alerts) over two channels (email and SMS). With one class per combination you get `EmailReminder`, `SmsReminder`, `EmailUrgent`, `SmsUrgent`. Add a channel and a notice type, and you need 9 classes; then 16.

Bridge separates the two directions: one hierarchy for **what** you send (the notice), one for **how** it is delivered (the channel). Each notice holds a reference to a channel: the "bridge" between the two. 3 notices and 3 channels become 6 pieces instead of 9 combinations.

## Minimal example

```ts
interface Channel {
  deliver(to: string, text: string): string;
}

const email: Channel = { deliver: (to, text) => `email to ${to}: ${text}` };
const sms: Channel = { deliver: (to, text) => `sms to ${to}: ${text.slice(0, 160)}` };

abstract class Notice {
  protected channel: Channel;

  constructor(channel: Channel) {
    this.channel = channel;
  }

  abstract send(to: string): string;
}

class Reminder extends Notice {
  private what: string;

  constructor(channel: Channel, what: string) {
    super(channel);
    this.what = what;
  }

  send(to: string) {
    return this.channel.deliver(to, `Reminder: ${this.what}`);
  }
}

class Urgent extends Notice {
  private problem: string;

  constructor(channel: Channel, problem: string) {
    super(channel);
    this.problem = problem;
  }

  send(to: string) {
    return this.channel.deliver(to, `URGENT: ${this.problem}!`);
  }
}

console.log(new Reminder(email, 'dentist at 10').send('ada@example.com')); // email to ada@example.com: Reminder: dentist at 10
console.log(new Urgent(sms, 'server down').send('+1 555 0100'));          // sms to +1 555 0100: URGENT: server down!
```

`Reminder` does not know how an SMS works, and `sms` does not know what a reminder is. Each side can grow on its own.

## Common mistakes

- **Only one direction varies.** If there is only one channel, a Bridge adds a layer for nothing.
- **Confusing it with Adapter.** An [Adapter](../adapter/) fixes two interfaces that do not fit, *after* they exist. A Bridge is a design choice you make *before*, to keep two parts independent.
- **Choosing the wrong split.** If every new notice type needs a change in the channels too, the two sides are not really independent.

## Exercise

Add a `slack` channel (`slack #<to>: <text>`) and a `Digest` notice that receives a list of items and sends `Today: item1, item2`. Check that you did not have to change any existing class.

<details>
<summary>Solution</summary>

```ts
const slack: Channel = { deliver: (to, text) => `slack #${to}: ${text}` };

class Digest extends Notice {
  private items: string[];

  constructor(channel: Channel, items: string[]) {
    super(channel);
    this.items = items;
  }

  send(to: string) {
    return this.channel.deliver(to, `Today: ${this.items.join(', ')}`);
  }
}

console.log(new Digest(slack, ['2 new orders', '1 review']).send('team')); // slack #team: Today: 2 new orders, 1 review
console.log(new Reminder(slack, 'standup').send('team'));                 // slack #team: Reminder: standup
```

The new channel works with the old notices, and the new notice works with the old channels.

</details>

## Further reading

- [Adapter](../adapter/)
- [Strategy](../../behavioral/strategy/): the channel is, in practice, a strategy for delivery
- [Refactoring Guru: Bridge](https://refactoring.guru/design-patterns/bridge)
