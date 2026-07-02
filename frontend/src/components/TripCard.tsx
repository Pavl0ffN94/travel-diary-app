import React from 'react';
import { Link } from 'react-router-dom';
import type { Trip } from '../types';

export default function TripCard({ trip }: { trip: Trip }) {
  const cover = trip.images[0]?.image_url;
  const preview =
    trip.description.length > 160 ? `${trip.description.slice(0, 160)}…` : trip.description;

  return (
    <div className="trip-card">
      {cover && <img src={cover} alt={trip.title} className="trip-card-image" />}
      <div className="trip-card-body">
        <Link to={`/trips/${trip.id}`} className="trip-card-title">
          {trip.title}
        </Link>
        <p className="trip-card-meta">
          📍 {trip.location_name} · автор:{' '}
          <Link to={`/?user_id=${trip.user_id}`}>{trip.author_username}</Link>
        </p>
        {trip.cost !== null && (
          <p className="trip-card-cost">
            Стоимость: {trip.cost.toLocaleString('ru-RU')} {trip.currency}
          </p>
        )}
        {preview && <p className="trip-card-preview">{preview}</p>}
      </div>
    </div>
  );
}
