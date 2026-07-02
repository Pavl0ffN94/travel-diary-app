import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import authRoutes from './routes/auth';
import tripRoutes from './routes/trips';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/trips', tripRoutes);

app.use((_req, res) => res.status(404).json({ error: 'Маршрут не найден' }));

app.use(
  (err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
);

const PORT = Number(process.env.PORT) || 4002;
app.listen(PORT, () => {
  console.log(`Travel Diary API listening on http://localhost:${PORT}`);
});
