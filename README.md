# mountain.game backend: LEGO x The Alps co-op platformer

Node.js, Express, Socket.IO and MongoDB (Mongoose), using ES Modules.

## Getting started

Requires Node.js 20.19 or newer and a running MongoDB.

```bash
npm install
cp .env.example .env
npm run dev
```

Check that it runs: http://localhost:3000/api/health

Only the Node.js server and database connection are written; sockets are not set up yet. The other files in `src/` contain a comment describing their purpose.

## Folders in `src/`

| Folder | Purpose |
| --- | --- |
| `config/` | Database and Socket.IO setup |
| `models/` | Mongoose schemas |
| `routes/` | URL to controller mapping |
| `controllers/` | Read the request, send the response |
| `services/` | Database queries and game session logic |
| `sockets/` | Real-time event handlers |
| `middleware/` | 404 and error handling |
| `utils/` | Small helpers |
