import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import type { Trip } from '../types';

export default function TripDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api
      .getTrip(id)
      .then((data) => setTrip(data.trip))
      .catch((err) => setError(err instanceof Error ? err.message : 'Ошибка загрузки'))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete(): Promise<void> {
    if (!trip) return;
    if (!window.confirm('Удалить эту запись о путешествии?')) return;
    await api.deleteTrip(trip.id);
    navigate('/my-trips');
  }

  if (loading) return <div className="page">Загрузка…</div>;
  if (error) return <div className="page error-text">{error}</div>;
  if (!trip) return null;

  const isOwner = user && user.id === trip.user_id;
  const hasCoords = trip.latitude !== null && trip.longitude !== null;
  const mapUrl = hasCoords
    ? `https://www.openstreetmap.org/?mlat=${trip.latitude}&mlon=${trip.longitude}#map=12/${trip.latitude}/${trip.longitude}`
    : null;

  return (
    <div className="page">
      <h2>{trip.title}</h2>
      <p className="trip-card-meta">
        📍 {trip.location_name} · автор:{' '}
        <Link to={`/?user_id=${trip.user_id}`}>{trip.author_username}</Link> ·{' '}
        {new Date(trip.created_at).toLocaleDateString('ru-RU')}
      </p>

      {(trip.start_date || trip.end_date) && (
        <p>
          Даты поездки: {trip.start_date ?? '—'} — {trip.end_date ?? '—'}
        </p>
      )}

      {trip.cost !== null && (
        <p>
          Стоимость путешествия: <strong>{trip.cost.toLocaleString('ru-RU')} {trip.currency}</strong>
        </p>
      )}

      {hasCoords && (
        <p>
          Геопозиция: {trip.latitude?.toFixed(5)}, {trip.longitude?.toFixed(5)}{' '}
          {mapUrl && (
            <a href={mapUrl} target="_blank" rel="noreferrer">
              (открыть на карте)
            </a>
          )}
        </p>
      )}

      {trip.images.length > 0 && (
        <div className="trip-gallery">
          {trip.images.map((img, idx) => (
            <figure key={img.id ?? idx} className="trip-gallery-item">
              <img src={img.image_url} alt={img.caption || trip.title} />
              {img.caption && <figcaption>{img.caption}</figcaption>}
            </figure>
          ))}
        </div>
      )}

      <div className="post-content">
        {trip.description.split('\n').map((line, idx) => (
          <p key={idx}>{line}</p>
        ))}
      </div>

      {isOwner && (
        <div className="post-owner-actions">
          <Link to={`/trips/${trip.id}/edit`}>
            <button>Редактировать</button>
          </Link>
          <button className="danger" onClick={handleDelete}>
            Удалить
          </button>
        </div>
      )}
    </div>
  );
}
