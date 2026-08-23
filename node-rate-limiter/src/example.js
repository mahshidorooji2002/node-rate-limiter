import express from 'express';
import { rateLimit } from './index.js';

const app = express();
app.use(rateLimit({ windowMs: 15_000, max: 5 }));

app.get('/', (req, res) => {
  res.json({ message: 'Hello', ip: req.ip });
});

app.listen(3000, () => console.log('Rate-limited server on :3000'));
