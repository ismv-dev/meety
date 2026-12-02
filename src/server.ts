import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express, { Request, Response } from 'express';
import { join } from 'node:path';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool, initializeDatabase, ensureDatabaseReady } from './server/db';

const JWT_SECRET = process.env['JWT_SECRET'] || 'meety-secure-jwt-super-secret-key-2026';
const BCRYPT_SALT_ROUNDS = 12;

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

// Parse JSON request bodies with size limits to prevent Denial of Service (DoS)
app.use(express.json({ limit: '100kb' }));

// Simple in-memory rate limiter to prevent brute-force attacks on auth endpoints
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const rateLimiter = (maxRequests = 20, windowMs = 60 * 1000) => {
  return (req: Request, res: Response, next: () => void) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const clientData = rateLimitMap.get(ip);

    if (!clientData || now > clientData.resetTime) {
      rateLimitMap.set(ip, { count: 1, resetTime: now + windowMs });
      return next();
    }

    if (clientData.count >= maxRequests) {
      res.status(429).json({ error: 'Demasiadas solicitudes. Por favor, intenta de nuevo más tarde.' });
      return;
    }

    clientData.count++;
    next();
  };
};

/**
 * REST API: User Registration
 */
app.post('/api/auth/register', rateLimiter(15, 60 * 1000), async (req: Request, res: Response): Promise<void> => {
  try {
    await ensureDatabaseReady();

    const { firstName, lastName, age, email, countryCode, phone, password } = req.body;

    // Strict input validation
    if (!firstName || typeof firstName !== 'string' || firstName.trim().length < 2 || firstName.length > 100) {
      res.status(400).json({ error: 'Nombre no válido.' });
      return;
    }
    if (!lastName || typeof lastName !== 'string' || lastName.trim().length < 2 || lastName.length > 100) {
      res.status(400).json({ error: 'Apellido no válido.' });
      return;
    }
    const parsedAge = Number(age);
    if (!age || isNaN(parsedAge) || parsedAge < 18 || parsedAge > 120) {
      res.status(400).json({ error: 'Debes ser mayor de 18 años.' });
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || typeof email !== 'string' || !emailRegex.test(email) || email.length > 255) {
      res.status(400).json({ error: 'Correo electrónico no válido.' });
      return;
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres.' });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check if user already exists (parameterized query prevents SQL injection)
    const existingUser = await pool.query(
      'SELECT id FROM meety_users WHERE LOWER(email) = LOWER($1)',
      [cleanEmail]
    );

    if (existingUser.rows.length > 0) {
      res.status(409).json({ error: 'El correo electrónico ya está registrado.' });
      return;
    }

    // Hash password with bcrypt and 12 salt rounds
    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

    // Insert user into meety_users
    const insertResult = await pool.query(
      `INSERT INTO meety_users (first_name, last_name, age, email, country_code, phone, password_hash)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, first_name, last_name, age, email, country_code, phone, created_at`,
      [
        firstName.trim(),
        lastName.trim(),
        parsedAge,
        cleanEmail,
        (countryCode || '+52').trim(),
        (phone || '').trim(),
        passwordHash,
      ]
    );

    const user = insertResult.rows[0];

    // Generate JWT Token
    const token = jwt.sign(
      { sub: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      user: {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        age: user.age,
        email: user.email,
        countryCode: user.country_code,
        phone: user.phone,
        createdAt: user.created_at,
      },
      token,
    });
  } catch (error) {
    console.error('Error during registration:', error);
    res.status(500).json({ error: 'Error al registrar el usuario. Por favor intenta más tarde.' });
  }
});

/**
 * REST API: User Login
 */
app.post('/api/auth/login', rateLimiter(10, 60 * 1000), async (req: Request, res: Response): Promise<void> => {
  try {
    await ensureDatabaseReady();

    const { email, password } = req.body;

    if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'Credenciales incompletas.' });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();

    // Query user by email (parameterized query)
    const result = await pool.query(
      'SELECT id, first_name, last_name, age, email, country_code, phone, password_hash, created_at FROM meety_users WHERE LOWER(email) = LOWER($1)',
      [cleanEmail]
    );

    const user = result.rows[0];

    // Prevent timing attack: always compute compare even if user is null
    const dummyHash = '$2a$12$e88yU7z7hT4L6iZk4V0ykeT2J2hT8iN.K5I2r8h2j3n8h2j3n8h2j';
    const hashToCompare = user ? user.password_hash : dummyHash;
    const isValidPassword = await bcrypt.compare(password, hashToCompare);

    if (!user || !isValidPassword) {
      res.status(401).json({ error: 'Correo o contraseña incorrectos.' });
      return;
    }

    // Generate JWT Token
    const token = jwt.sign(
      { sub: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      user: {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        age: user.age,
        email: user.email,
        countryCode: user.country_code,
        phone: user.phone,
        createdAt: user.created_at,
      },
      token,
    });
  } catch (error) {
    console.error('Error during login:', error);
    res.status(500).json({ error: 'Error al iniciar sesión. Por favor intenta más tarde.' });
  }
});

/**
 * REST API: Get Current Authenticated User Profile
 */
app.get('/api/auth/me', async (req: Request, res: Response): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'No autenticado.' });
      return;
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET) as { sub: string; email: string };

    const result = await pool.query(
      'SELECT id, first_name, last_name, age, email, country_code, phone, created_at FROM meety_users WHERE id = $1',
      [decoded.sub]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Usuario no encontrado.' });
      return;
    }

    const user = result.rows[0];
    res.json({
      user: {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        age: user.age,
        email: user.email,
        countryCode: user.country_code,
        phone: user.phone,
        createdAt: user.created_at,
      },
    });
  } catch {
    res.status(401).json({ error: 'Token inválido o expirado.' });
  }
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;

  // Initialize database schema
  initializeDatabase().catch((err) => {
    console.warn('Database initialization warning:', err.message);
  });

  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
