// src/db.ts
import jwt from 'jsonwebtoken';
import { Pool } from 'pg'; // Asegúrate de que 'pg' esté instalado como dependencia

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'restaurant_pwa',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres123',
});

// Exporta la función query
export const query = (text: string, params?: any[]) => pool.query(text, params);

const JWT_SECRET = process.env.JWT_SECRET || "your-super-secret-key-change-this"

export interface JWTPayload {
  id: string;
  email: string;
  role: string;
}

export const verifyToken = (token: string): JWTPayload | null => {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch (error) {
    return null;
  }
};
/*import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || "your-super-secret-key-change-this"

export interface JWTPayload {
  id: string
  email: string
  role: string
}

export const verifyToken = (token: string): JWTPayload | null => {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload
  } catch (error) {
    return null
  }
}
*/