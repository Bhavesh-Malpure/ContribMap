import app from './app.js';
import { env } from './config/env.js';
import { initDatabase } from './config/database.js';

await initDatabase();

app.listen(env.port, () => {
  console.log(`ContribMap API listening on http://localhost:${env.port}`);
});
