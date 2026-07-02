import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout(): void {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">🧳 Дневник путешествий</Link>
      </div>
      <div className="navbar-links">
        <Link to="/">Все путешествия</Link>
        {user && <Link to="/my-trips">Мои путешествия</Link>}
        {user && <Link to="/new-trip">Добавить путешествие</Link>}
      </div>
      <div className="navbar-auth">
        {user ? (
          <>
            <span className="navbar-username">{user.username}</span>
            <button onClick={handleLogout}>Выйти</button>
          </>
        ) : (
          <>
            <Link to="/login">Войти</Link>
            <Link to="/register">Регистрация</Link>
          </>
        )}
      </div>
    </nav>
  );
}
