import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { db } from './db'; // Make sure this import exists
import { users } from './db/schema'; // Make sure this import exists

// Import routes correctly
import authRoutes from './routes/auth/auth.routes';
import userRoutes from './routes/user/user.routes';
import adminRoutes from './routes/admin/admin.routes';
import storeRoutes from './routes/stores/stores.routes';
import storeOwnerRoutes from './routes/store-owner/store-owner.routes';
import dashboardRoutes from './routes/dashboard/dashboard.routes';

const app = express();

// Middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '10kb' }));

// Routes - FIXED: Add proper path mounting
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes); // Protected user routes
app.use('/api/admin', adminRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api/store-owner', storeOwnerRoutes);
app.use('/api/dashboard', dashboardRoutes);

export default app;
