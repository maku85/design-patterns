---
title: Builder
description: Build a complex object step by step, with validation at the end.
sidebar:
  order: 2
---

## What and why

Some objects are built in many steps, with optional parts and rules that can only be checked once everything is in place. A SQL query, an HTTP request, an email with attachments.

A Builder collects the pieces through readable method calls and creates the final object in a `build()` method, where it can validate everything at once.

## The problem

```ts
const request = new HttpRequest('POST', url, undefined, undefined, 5000, true);
```

What is `undefined` here? And `true`? Positional parameters stop being readable after the third one.

## First check: do you need it?

In TypeScript, the first answer to "too many parameters" is an **options object**, not a Builder:

```ts
function createRequest(options: { url: string; method?: string; timeout?: number }) {
  return { method: 'GET', timeout: 5000, ...options };
}

console.log(createRequest({ url: '/users', timeout: 1000 })); // { method: 'GET', timeout: 1000, url: '/users' }
```

Reach for a Builder when the object is built **step by step** (in a loop, across different functions), when the steps are repeatable (`where()` several times), or when you want a fluent, readable API. That is why query builders like Knex and Kysely use it.

## Minimal example

```ts
class QueryBuilder {
  private table = '';
  private conditions: string[] = [];
  private maxRows?: number;

  from(table: string): this {
    this.table = table;
    return this;
  }

  where(condition: string): this {
    this.conditions.push(condition);
    return this;
  }

  limit(rows: number): this {
    this.maxRows = rows;
    return this;
  }

  build(): string {
    if (!this.table) throw new Error('from() is required');
    let sql = `SELECT * FROM ${this.table}`;
    if (this.conditions.length > 0) sql += ` WHERE ${this.conditions.join(' AND ')}`;
    if (this.maxRows !== undefined) sql += ` LIMIT ${this.maxRows}`;
    return sql;
  }
}

const sql = new QueryBuilder()
  .from('users')
  .where('age > 18')
  .where('active = true')
  .limit(10)
  .build();

console.log(sql); // SELECT * FROM users WHERE age > 18 AND active = true LIMIT 10
```

Each method returns `this`, so calls can be chained. The type `this` (instead of `QueryBuilder`) keeps chaining working in subclasses too.

:::caution
This example builds SQL by joining strings to keep the pattern visible. Real code must never put user input into SQL this way: use the parameters of your database library, or you open the door to SQL injection.
:::

## Common mistakes

- **A Builder for a simple object.** Three fields and no rules: an object literal or an options object is enough.
- **No validation in `build()`.** It is the one place where the whole object is visible: check required fields there.
- **Reusing a builder after `build()`.** The builder keeps its state: adding a `where()` after the first `build()` changes the next query too. Create a new builder for each object, or return copies.

## Exercise

Write a `RequestBuilder` with the methods `url()`, `method()` and `header(name, value)`, and a `build()` that returns `{ url, method, headers }`. The method defaults to `'GET'`; `build()` throws if `url()` was never called.

<details>
<summary>Solution</summary>

```ts
type HttpRequest = { url: string; method: string; headers: Record<string, string> };

class RequestBuilder {
  private requestUrl?: string;
  private requestMethod = 'GET';
  private headers: Record<string, string> = {};

  url(value: string): this {
    this.requestUrl = value;
    return this;
  }

  method(value: string): this {
    this.requestMethod = value;
    return this;
  }

  header(name: string, value: string): this {
    this.headers[name] = value;
    return this;
  }

  build(): HttpRequest {
    if (!this.requestUrl) throw new Error('url() is required');
    // copy the headers, so later calls on the builder cannot change this request
    return { url: this.requestUrl, method: this.requestMethod, headers: { ...this.headers } };
  }
}

const request = new RequestBuilder()
  .url('https://api.example.com/users')
  .header('Accept', 'application/json')
  .build();

console.log(request.method, request.url); // GET https://api.example.com/users
```

</details>

## Further reading

- [Factory](../factory/)
- [Singleton](../singleton/)
- [Refactoring Guru: Builder](https://refactoring.guru/design-patterns/builder)
