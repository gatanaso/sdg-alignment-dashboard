import express from 'express';
import cors from 'cors';
import 'dotenv/config';

import sdgsRouter from './routes/sdgs';
import productsRouter from './routes/products';
import companiesRouter from './routes/companies';

const host = process.env.HOST ?? 'localhost';
const port = process.env.PORT ? Number(process.env.PORT) : 3001;

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/', (_req, res) => {
  res.json({ message: 'SDG Alignment API', version: '1.0.0' });
});

// API Routes
app.use('/api/v1/sdgs', sdgsRouter);
app.use('/api/v1/products', productsRouter);
app.use('/api/v1/companies', companiesRouter);

// Start server
app.listen(port, host, () => {
  console.log(`[ ready ] http://${host}:${port}`);
});
