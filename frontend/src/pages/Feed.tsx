import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import type { Trip } from '../types';
import TripCard from '../components/TripCard';

export default function Feed() {
  const [searchParams, setSearchParams] = useSearchParams();
  const userId = searchParams.get('user_id');

  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .listTrips(userId ? Number(userId) : undefined)
      .then((data) => setTrips(data.trips))
      .catch((err) => setError(err instanceof Error ? err.message : 'Ошибка загрузки'))
      .finally(() => setLoading(false));
  }, [userId]);

  return (
    <div className="page">
      <h2>Путешествия участников</h2>
      {userId && (
        <p className="hint">
          Показаны путешествия одного автора.{' '}
          <button className="link-button" onClick={() => setSearchParams({})}>
            показать все
          </button>
        </p>
      )}
      {loading && <p>Загрузка…</p>}
      {error && <p className="error-text">{error}</p>}
      {!loading && trips.length === 0 && <p>Записей о путешествиях пока нет.</p>}
      <div className="trip-grid">
        {trips.map((t) => (
          <TripCard key={t.id} trip={t} />
        ))}
      </div>
    </div>
  );
}
