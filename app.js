import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import mongoose from 'mongoose';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import methodOverride from 'method-override';
import path from 'path';
import { fileURLToPath } from 'url';

import authRoutes from './routes/authRoutes.js';
import chairRoutes from './routes/chairRoutes.js';
import User from './models/User.js';
import Chair from './models/Chair.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));

const mongoUrl = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/chairs_catalog';
mongoose.connect(mongoUrl, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const seedSampleData = async () => {
  try {
    const existingChairs = await Chair.countDocuments();
    if (existingChairs === 0) {
      const existingUser = await User.findOne({ email: 'admin@example.com' });
      const user =
        existingUser ||
        await User.create({
          name: 'Admin User',
          email: 'admin@example.com',
          password: 'password123',
        });

      const sampleChairs = [
        {
          name: 'Modern Lounge Chair',
          type: 'Lounge',
          material: 'Fabric',
          color: 'Charcoal',
          price: 249.99,
          description: 'A comfortable modern lounge chair with soft fabric and solid legs.',
          imageUrl: 'https://images.unsplash.com/photo-1549187774-b4e9b0445d63?auto=format&fit=crop&w=800&q=80',
          createdBy: user._id,
        },
        {
          name: 'Scandinavian Dining Chair',
          type: 'Dining',
          material: 'Wood',
          color: 'Natural',
          price: 129.99,
          description: 'A minimalist dining chair crafted from light wood and ergonomic design.',
          imageUrl: 'https://images.unsplash.com/photo-1493666438817-866a91353ca9?auto=format&fit=crop&w=800&q=80',
          createdBy: user._id,
        },
        {
          name: 'Executive Desk Chair',
          type: 'Office',
          material: 'Leather',
          color: 'Black',
          price: 189.99,
          description: 'An executive chair with adjustable height and supportive cushioning.',
          imageUrl: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80',
          createdBy: user._id,
        },
      ];

      await Chair.insertMany(sampleChairs);
      console.log('Seeded sample chair data to MongoDB.');
    }
  } catch (error) {
    console.error('Error seeding sample data:', error);
  }
};

mongoose.connection.on('connected', async () => {
  console.log('MongoDB connected');
  await seedSampleData();
});

mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err);
});

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'chairscatalogsecret',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ client: mongoose.connection.getClient() }),
    cookie: { maxAge: 1000 * 60 * 60 * 24 },
  })
);

app.use((req, res, next) => {
  res.locals.currentUser = req.session.userId || null;
  next();
});

app.get('/', (req, res) => {
  res.render('index');
});

app.use('/', authRoutes);
app.use('/', chairRoutes);

app.use((req, res) => {
  res.status(404).render('index', { message: 'Page not found.' });
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

export default app;
