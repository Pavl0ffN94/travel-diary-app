import { Router, Request, Response } from 'express';
import db from '../db';
import { requireAuth, optionalAuth } from '../middleware/auth';
import type { TripImageRow, TripRow } from '../types';

const router = Router();

interface ImageInput {
  image_url: string;
  caption?: string;
}

function getImages(tripId: number): TripImageRow[] {
  return db
    .prepare('SELECT * FROM trip_images WHERE trip_id = ? ORDER BY sort_order ASC, id ASC')
    .all(tripId) as TripImageRow[];
}

function serializeTrip(t: TripRow & { author_username?: string }) {
  return {
    id: t.id,
    user_id: t.user_id,
    author_username: t.author_username,
    title: t.title,
    description: t.description,
    location_name: t.location_name,
    latitude: t.latitude,
    longitude: t.longitude,
    cost: t.cost,
    currency: t.currency,
    start_date: t.start_date,
    end_date: t.end_date,
    created_at: t.created_at,
    updated_at: t.updated_at,
    images: getImages(t.id).map((img) => ({
      id: img.id,
      image_url: img.image_url,
      caption: img.caption,
    })),
  };
}

function replaceImages(tripId: number, images: ImageInput[] | undefined): void {
  db.prepare('DELETE FROM trip_images WHERE trip_id = ?').run(tripId);
  if (!images || images.length === 0) return;
  const insert = db.prepare(
    'INSERT INTO trip_images (trip_id, image_url, caption, sort_order) VALUES (?, ?, ?, ?)'
  );
  images.forEach((img, idx) => {
    if (img.image_url && img.image_url.trim()) {
      insert.run(tripId, img.image_url.trim(), img.caption ?? '', idx);
    }
  });
}

const TRIP_SELECT = `
  SELECT trips.*, users.username AS author_username
  FROM trips JOIN users ON users.id = trips.user_id
`;

// GET /api/trips — public feed of all travels, optionally filtered by ?user_id=
router.get('/', optionalAuth, (req: Request, res: Response) => {
  const { user_id } = req.query as Record<string, string | undefined>;
  let sql = `${TRIP_SELECT}`;
  const params: unknown[] = [];
  if (user_id) {
    sql += ' WHERE trips.user_id = ?';
    params.push(user_id);
  }
  sql += ' ORDER BY trips.created_at DESC';

  const rows = db.prepare(sql).all(...params) as (TripRow & { author_username: string })[];
  res.json({ trips: rows.map(serializeTrip) });
});

// GET /api/trips/mine — current user's own travel entries
router.get('/mine', requireAuth, (req: Request, res: Response) => {
  const rows = db
    .prepare(`${TRIP_SELECT} WHERE trips.user_id = ? ORDER BY trips.created_at DESC`)
    .all(req.user!.id) as (TripRow & { author_username: string })[];
  res.json({ trips: rows.map(serializeTrip) });
});

// GET /api/trips/:id
router.get('/:id', optionalAuth, (req: Request, res: Response) => {
  const trip = db.prepare(`${TRIP_SELECT} WHERE trips.id = ?`).get(req.params.id) as
    | (TripRow & { author_username: string })
    | undefined;
  if (!trip) return res.status(404).json({ error: 'Запись о путешествии не найдена' });
  res.json({ trip: serializeTrip(trip) });
});

// POST /api/trips — create a new travel entry
router.post('/', requireAuth, (req: Request, res: Response) => {
  const {
    title,
    description = '',
    location_name,
    latitude,
    longitude,
    cost,
    currency = 'RUB',
    start_date,
    end_date,
    images,
  } = req.body ?? {};

  if (!title || !location_name) {
    return res.status(400).json({ error: 'Заполните заголовок и место (location_name)' });
  }

  const info = db
    .prepare(
      `INSERT INTO trips
        (user_id, title, description, location_name, latitude, longitude, cost, currency, start_date, end_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      req.user!.id,
      title,
      description,
      location_name,
      latitude ?? null,
      longitude ?? null,
      cost ?? null,
      currency ?? 'RUB',
      start_date ?? null,
      end_date ?? null
    );

  const tripId = Number(info.lastInsertRowid);
  replaceImages(tripId, images as ImageInput[] | undefined);

  const trip = db.prepare(`${TRIP_SELECT} WHERE trips.id = ?`).get(tripId) as TripRow & {
    author_username: string;
  };
  res.status(201).json({ trip: serializeTrip(trip) });
});

// PUT /api/trips/:id — edit (owner only)
router.put('/:id', requireAuth, (req: Request, res: Response) => {
  const trip = db.prepare('SELECT * FROM trips WHERE id = ?').get(req.params.id) as
    | TripRow
    | undefined;
  if (!trip) return res.status(404).json({ error: 'Запись о путешествии не найдена' });
  if (trip.user_id !== req.user!.id) return res.status(403).json({ error: 'Недостаточно прав' });

  const body = req.body ?? {};
  const merged: TripRow = {
    ...trip,
    title: body.title ?? trip.title,
    description: body.description ?? trip.description,
    location_name: body.location_name ?? trip.location_name,
    latitude: body.latitude !== undefined ? body.latitude : trip.latitude,
    longitude: body.longitude !== undefined ? body.longitude : trip.longitude,
    cost: body.cost !== undefined ? body.cost : trip.cost,
    currency: body.currency ?? trip.currency,
    start_date: body.start_date !== undefined ? body.start_date : trip.start_date,
    end_date: body.end_date !== undefined ? body.end_date : trip.end_date,
  };

  db.prepare(
    `UPDATE trips SET
      title = ?, description = ?, location_name = ?, latitude = ?, longitude = ?,
      cost = ?, currency = ?, start_date = ?, end_date = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    merged.title,
    merged.description,
    merged.location_name,
    merged.latitude,
    merged.longitude,
    merged.cost,
    merged.currency,
    merged.start_date,
    merged.end_date,
    trip.id
  );

  if (body.images !== undefined) {
    replaceImages(trip.id, body.images as ImageInput[]);
  }

  const updated = db.prepare(`${TRIP_SELECT} WHERE trips.id = ?`).get(trip.id) as TripRow & {
    author_username: string;
  };
  res.json({ trip: serializeTrip(updated) });
});

// DELETE /api/trips/:id — owner only
router.delete('/:id', requireAuth, (req: Request, res: Response) => {
  const trip = db.prepare('SELECT * FROM trips WHERE id = ?').get(req.params.id) as
    | TripRow
    | undefined;
  if (!trip) return res.status(404).json({ error: 'Запись о путешествии не найдена' });
  if (trip.user_id !== req.user!.id) return res.status(403).json({ error: 'Недостаточно прав' });

  db.prepare('DELETE FROM trips WHERE id = ?').run(trip.id);
  res.json({ ok: true });
});

export default router;
