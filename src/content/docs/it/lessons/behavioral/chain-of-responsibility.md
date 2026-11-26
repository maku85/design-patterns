---
title: Chain of Responsibility
description: Far passare una richiesta lungo una catena di gestori, ognuno dei quali può gestirla o passarla avanti.
sidebar:
  order: 6
---

## Cosa e perché

Arriva una richiesta e devono succedere più cose, in ordine: registrarla, controllare che l'utente abbia fatto l'accesso, controllare che non stia inviando troppe richieste, e infine gestirla. Ogni passo può fermare la richiesta ("401 Unauthorized") o lasciarla passare.

Chain of Responsibility mette ogni passo in un gestore separato e li collega in una catena. Ogni gestore decide: gestire la richiesta e fermarsi, oppure passarla al successivo.

Se hai usato Express o Koa, lo conosci già: i **middleware** sono questo pattern.

## Esempio minimo

```ts
type Req = { path: string; user?: string };
type Handler = (req: Req, next: () => string) => string;

function chain(handlers: Handler[], final: (req: Req) => string) {
  return (req: Req): string => {
    const run = (index: number): string =>
      index < handlers.length ? handlers[index](req, () => run(index + 1)) : final(req);
    return run(0);
  };
}

const logger: Handler = (req, next) => {
  console.log(`→ ${req.path}`);
  return next();
};

const auth: Handler = (req, next) => (req.user ? next() : '401 Unauthorized');

const handle = chain([logger, auth], (req) => `200 Hello, ${req.user}`);

console.log(handle({ path: '/profile', user: 'ada' })); // → /profile, then 200 Hello, ada
console.log(handle({ path: '/profile' }));              // → /profile, then 401 Unauthorized
```

Ogni gestore conosce solo `next`, non chi viene dopo. Puoi aggiungere, togliere o riordinare i gestori senza toccare gli altri.

## Errori comuni

- **L'ordine sbagliato.** `logger` prima di `auth` registra ogni richiesta; dopo, registra solo quelle autorizzate. L'ordine dell'array *è* il comportamento.
- **Dimenticare di chiamare `next`.** La richiesta si ferma lì senza risposta. In Express, il client aspetta finché va in timeout.
- **Chiamare `next` due volte.** Il resto della catena viene eseguito due volte: doppie scritture, doppie risposte.
- **Nessuna fine della catena.** Se nessun gestore risponde, ci deve essere un gestore finale (qui `final`) che lo fa, anche solo con un "404".

## Esercizio

Scrivi `rateLimit(max)`: una funzione che restituisce un `Handler` che lascia passare ogni utente al massimo `max` volte, e dopo risponde `429 Too Many Requests`. Gli utenti senza nome contano come `'anonymous'`.

<details>
<summary>Soluzione</summary>

```ts
function rateLimit(max: number): Handler {
  const counts = new Map<string, number>(); // shortcut: in memory, reset on restart
  return (req, next) => {
    const key = req.user ?? 'anonymous';
    const count = (counts.get(key) ?? 0) + 1;
    counts.set(key, count);
    return count > max ? '429 Too Many Requests' : next();
  };
}

const limited = chain([auth, rateLimit(2)], (req) => `200 Hello, ${req.user}`);

for (let i = 0; i < 3; i++) console.log(limited({ path: '/', user: 'bob' }));
// 200 Hello, bob
// 200 Hello, bob
// 429 Too Many Requests
```

`rateLimit` viene dopo `auth`: le richieste non autorizzate vengono respinte prima di essere contate. Un vero rate limiter azzera anche i conteggi nel tempo, e li tiene in un archivio condiviso (come Redis) quando l'applicazione gira su più server.

</details>

## Approfondimenti

- [Decorator](../../structural/decorator/): avvolgere funzioni a strati, un parente stretto
- [Command](../command/)
- [Refactoring Guru: Chain of Responsibility](https://refactoring.guru/design-patterns/chain-of-responsibility)
