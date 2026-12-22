# You Asked For It

Live: https://you-asked-for-it.austyn-d68.workers.dev

People ask for something fun, it gets built, everyone votes. This is the main page, the voting, and every project on it.

- `site/` is the whole website. `site/projects.json` lists the projects.
- `src/worker.js` counts votes with a Cloudflare Worker and a D1 database. Both fit the free plan.

## Run it here

```
npm run db:local
npm run dev
```

## Put it online

1. `npx wrangler login`
2. `npx wrangler d1 create you-asked-for-it-votes`, then paste the id into `wrangler.jsonc`
3. `npm run db:live`
4. `npm run deploy`

## Add a project

Put its folder in `site/`, add a cover picture in `site/covers/`, and add an entry to `site/projects.json`. Set `source` to show a link to the code.

## How votes work

Each browser gets one vote per project, and can take it back. One network can cast up to five votes per project. IP addresses are never stored, only a salted hash. This stops casual cheating, not a determined person.

MIT licensed.
