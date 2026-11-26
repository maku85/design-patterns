---
title: Proxy
description: A stand-in with the same interface that controls access to the real object.
sidebar:
  order: 5
---

## What and why

Sometimes you want something between the caller and an object: load it only when it is really needed, check permissions before each call, cache results, log access. The caller should not notice anything.

A Proxy has the **same interface** as the real object and decides when and how to forward calls to it.

Proxy and [Decorator](../decorator/) look alike in code. The difference is the intent: a Decorator *adds* behavior, a Proxy *controls access* to the object.

## Minimal example

A lazy-loading proxy: the heavy image is loaded only the first time someone displays it.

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

`b.jpg` is never loaded, because nobody displays it.

## The built-in `Proxy`

JavaScript has a `Proxy` object that intercepts reading, writing and deleting properties on **any** object, without writing a class:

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

For this exact case `Object.freeze` is simpler. The built-in `Proxy` shines when the rule depends on the property or must run code: it is how Vue knows which data your component reads and when to re-render it.

## Common mistakes

- **Breaking the interface.** If the caller has to know it is talking to a proxy (for example, it checks `instanceof HeavyImage`), the proxy is not transparent anymore.
- **The built-in `Proxy` on special objects.** `Map`, `Set`, `Date` and classes with `#private` fields store data in internal slots: method calls through a `Proxy` can throw `TypeError`.
- **`Proxy` on hot paths.** Every property access goes through your trap. In a loop that runs millions of times, you will notice.
- **Hidden cost.** A lazy proxy moves the slow part to the first call. If the first call happens at a bad moment (a click), load in advance.

## Exercise

Using the built-in `Proxy`, write `withAccessLog(obj)`: it returns an object that works like the original, but logs `read <property>` every time a property is read.

<details>
<summary>Solution</summary>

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

`Reflect.get` does what normal property access would have done: use it to forward the operation unchanged.

</details>

## Further reading

- [Decorator](../decorator/)
- [Facade](../facade/)
- [MDN: Proxy](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy)
