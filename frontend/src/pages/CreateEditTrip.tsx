import React, { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import type { TripImage } from '../types';

export default function CreateEditTrip() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [locationName, setLocationName] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [cost, setCost] = useState('');
  const [currency, setCurrency] = useState('RUB');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [images, setImages] = useState<TripImage[]>([{ image_url: '', caption: '' }]);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit || !id) return;
    api
      .getTrip(id)
      .then((data) => {
        const t = data.trip;
        setTitle(t.title);
        setDescription(t.description);
        setLocationName(t.location_name);
        setLatitude(t.latitude !== null ? String(t.latitude) : '');
        setLongitude(t.longitude !== null ? String(t.longitude) : '');
        setCost(t.cost !== null ? String(t.cost) : '');
        setCurrency(t.currency ?? 'RUB');
        setStartDate(t.start_date ?? '');
        setEndDate(t.end_date ?? '');
        setImages(t.images.length > 0 ? t.images : [{ image_url: '', caption: '' }]);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Ошибка загрузки'))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  function updateImage(idx: number, field: keyof TripImage, value: string): void {
    setImages((prev) => prev.map((img, i) => (i === idx ? { ...img, [field]: value } : img)));
  }

  function addImageRow(): void {
    setImages((prev) => [...prev, { image_url: '', caption: '' }]);
  }

  function removeImageRow(idx: number): void {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSubmit(e: FormEvent): Promise<void> {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const payload = {
      title,
      description,
      location_name: locationName,
      latitude: latitude.trim() ? Number(latitude) : null,
      longitude: longitude.trim() ? Number(longitude) : null,
      cost: cost.trim() ? Number(cost) : null,
      currency,
      start_date: startDate || null,
      end_date: endDate || null,
      images: images.filter((img) => img.image_url.trim()),
    };

    try {
      if (isEdit && id) {
        await api.updateTrip(id, payload);
        navigate(`/trips/${id}`);
      } else {
        const data = await api.createTrip(payload);
        navigate(`/trips/${data.trip.id}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить запись');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="page">Загрузка…</div>;

  return (
    <div className="page">
      <h2>{isEdit ? 'Редактировать путешествие' : 'Новое путешествие'}</h2>
      <form onSubmit={handleSubmit} className="post-form">
        <label>
          Заголовок
          <input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>
        <label>
          Место (город/страна)
          <input
            value={locationName}
            onChange={(e) => setLocationName(e.target.value)}
            placeholder="например, Тбилиси, Грузия"
            required
          />
        </label>
        <label>
          Описание
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={8}
          />
        </label>

        <div className="form-row">
          <label>
            Широта (latitude)
            <input
              type="number"
              step="any"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              placeholder="41.7151"
            />
          </label>
          <label>
            Долгота (longitude)
            <input
              type="number"
              step="any"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              placeholder="44.8271"
            />
          </label>
        </div>

        <div className="form-row">
          <label>
            Стоимость путешествия
            <input
              type="number"
              step="0.01"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
            />
          </label>
          <label>
            Валюта
            <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
              <option value="RUB">RUB</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
          </label>
        </div>

        <div className="form-row">
          <label>
            Дата начала
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </label>
          <label>
            Дата окончания
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </label>
        </div>

        <fieldset className="images-fieldset">
          <legend>Изображения мест</legend>
          {images.map((img, idx) => (
            <div key={idx} className="form-row image-row">
              <input
                placeholder="Ссылка на изображение (https://...)"
                value={img.image_url}
                onChange={(e) => updateImage(idx, 'image_url', e.target.value)}
              />
              <input
                placeholder="Подпись (необязательно)"
                value={img.caption ?? ''}
                onChange={(e) => updateImage(idx, 'caption', e.target.value)}
              />
              <button type="button" className="link-button" onClick={() => removeImageRow(idx)}>
                убрать
              </button>
            </div>
          ))}
          <button type="button" onClick={addImageRow}>
            + добавить изображение
          </button>
        </fieldset>

        {error && <p className="error-text">{error}</p>}
        <button type="submit" disabled={submitting}>
          {submitting ? 'Сохраняем…' : isEdit ? 'Сохранить изменения' : 'Опубликовать'}
        </button>
      </form>
    </div>
  );
}
