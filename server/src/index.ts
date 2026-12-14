import 'dotenv/config';
import { createPool, initDb } from './db.js';
import { createApp } from './routes.js';

const PORT = Number(process.env.PORT || 3001);

async function main() {
  const pool = createPool();
  await initDb(pool);
  const app = createApp(pool);
  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
