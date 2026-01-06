import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectToDatabase from './db/db.js';


dotenv.config();


connectToDatabase();


const app = express();


app.use(cors());
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));


app.use((req, res, next) => {
  console.log(`➡️ ${req.method} ${req.path}`);
  next();
});


app.use('/uploads', express.static('uploads'));

import authRoutes from './routes/authRoutes.js';
import documentRoutes from './routes/documentRoutes.js';

app.use('/api/auth', authRoutes);          
app.use('/api/documents', documentRoutes); 


app.use((req, res, next) => {
  res.status(404).json({ success: false, error: 'API route not found' });
});


app.use((err, req, res, next) => {
  console.error('🔥 Server Error:', err.stack);
  res.status(500).json({ success: false, error: 'Internal Server Error' });
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server is running on port ${PORT}`);
});
