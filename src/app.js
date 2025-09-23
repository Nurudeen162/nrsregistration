import express from 'express';
import cors from "cors";
import multer from 'multer';
import { config } from './config/index.js';
import { errorHandler } from './middleware/error.js';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin.js';
import authRoutes from './routes/auth.js';
import menuRoutes from './routes/menu.js';
import lookupRoutes from './routes/lookups.js';

const app = express();
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Allow requests from your frontend
app.use(cors({
    origin: "http://localhost:3010",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  }));

// simple health
app.get('/health', (req, res) => res.json({ ok: true }));

app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/lookups', lookupRoutes);

app.use(errorHandler);
export default app;