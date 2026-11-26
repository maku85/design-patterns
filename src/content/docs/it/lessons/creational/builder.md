---
title: Builder
description: Costruire un oggetto complesso passo dopo passo, con la validazione alla fine.
sidebar:
  order: 2
---

## Cosa e perché

Alcuni oggetti si costruiscono in molti passi, con parti opzionali e regole che si possono controllare solo quando tutto è al suo posto. Una query SQL, una richiesta HTTP, un'email con allegati.

Un Builder raccoglie i pezzi con chiamate di metodo leggibili e crea l'oggetto finale in un metodo `build()`, dove può validare tutto in una volta.

## Il problema

```ts
const request = new HttpRequest('POST', url, undefined, undefined, 5000, true);
```

Cos'è quell'`undefined`? E quel `true`? I parametri posizionali smettono di essere leggibili dopo il terzo.

## Prima domanda: ti serve davvero?

In TypeScript la prima risposta a "troppi parametri" è un **oggetto di opzioni**, non un Builder:

```ts
function createRequest(options: { url: string; method?: string; timeout?: number }) {
  return { method: 'GET', timeout: 5000, ...options };
}

console.log(createRequest({ url: '/users', timeout: 1000 })); // { method: 'GET', timeout: 1000, url: '/users' }
```

Usa un Builder quando l'oggetto si costruisce **passo dopo passo** (in un ciclo, in funzioni diverse), quando i passi si possono ripetere (`where()` più volte), o quando vuoi un'API fluente e leggibile. Per questo lo usano i query builder come Knex e Kysely.

## Esempio minimo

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

Ogni metodo restituisce `this`, quindi le chiamate si possono concatenare. Il tipo `this` (invece di `QueryBuilder`) fa funzionare la concatenazione anche nelle sottoclassi.

:::caution
Questo esempio costruisce l'SQL unendo stringhe, per lasciare visibile il pattern. Il codice reale non deve mai inserire così l'input dell'utente in una query: usa i parametri della tua libreria per il database, altrimenti apri la porta alla SQL injection.
:::

## Errori comuni

- **Un Builder per un oggetto semplice.** Tre campi e nessuna regola: basta un oggetto letterale o un oggetto di opzioni.
- **Nessuna validazione in `build()`.** È l'unico punto in cui l'oggetto è visibile per intero: controlla lì i campi obbligatori.
- **Riusare un builder dopo `build()`.** Il builder conserva il suo stato: aggiungere un `where()` dopo il primo `build()` cambia anche la query successiva. Crea un builder nuovo per ogni oggetto, oppure restituisci copie.

## Esercizio

Scrivi un `RequestBuilder` con i metodi `url()`, `method()` e `header(name, value)`, e un `build()` che restituisce `{ url, method, headers }`. Il metodo predefinito è `'GET'`; `build()` lancia un errore se `url()` non è mai stato chiamato.

<details>
<summary>Soluzione</summary>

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

## Approfondimenti

- [Factory](../factory/)
- [Singleton](../singleton/)
- [Refactoring Guru: Builder](https://refactoring.guru/design-patterns/builder)
