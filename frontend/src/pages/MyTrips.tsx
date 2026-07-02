import React, { useEffect, useState } from 'react';
import { api } from '../api';
import type { Trip } from '../types';
import TripCard from '../components/TripCard';

export default function MyTrips() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .myTrips()
      .then((data) => setTrips(data.trips))
      .catch((err) => setError(err instanceof Error ? err.message : 'Ошибка загрузки'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      <h2>Мои путешествия</h2>
      {loading && <p>Загрузка…</p>}
      {error && <p className="error-text">{error}</p>}
      {!loading && trips.length === 0 && <p>Вы ещё не добавили ни одного путешествия.</p>}
      <div className="trip-grid">
        {trips.map((t) => (
          <TripCard key={t.id} trip={t} />
        ))}
      </div>
    </div>
  );
}
