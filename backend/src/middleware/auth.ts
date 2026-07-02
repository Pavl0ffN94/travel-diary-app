import {Request, Response, NextFunction} from 'express';
import jwt from 'jsonwebtoken';
import type {AuthPayload} from '../types';

export const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

function extractToken(req: Request): string | null {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({error: 'Требуется авторизация'});
    return;
  }
  try {
    req.user = jwt.verify(token, JWT_SECRET) as AuthPayload;
    next();
  } catch {
    res.status(401).json({error: 'Недействительный или истёкший токен'});
  }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (token) {
    try {
      req.user = jwt.verify(token, JWT_SECRET) as AuthPayload;
    } catch {
      console.error('Error verif token');
    }
  }
  next();
}
