import express from 'express';
import Chair from '../models/Chair.js';

const router = express.Router();

const requireLogin = (req, res, next) => {
  if (!req.session.userId) {
    return res.redirect('/login');
  }
  next();
};

router.get('/catalog', async (req, res) => {
  try {
    const chairs = await Chair.find({}).populate('createdBy', 'name');
    res.render('catalog', { chairs });
  } catch (error) {
    console.error(error);
    res.render('catalog', { chairs: [] });
  }
});

router.get('/chairs/new', requireLogin, (req, res) => {
  res.render('add-chair', { error: null, chair: {} });
});

router.post('/chairs', requireLogin, async (req, res) => {
  const { name, type, material, color, price, description, imageUrl } = req.body;
  if (!name || !type || !material || !color || !price || !description || !imageUrl) {
    return res.render('add-chair', {
      error: 'Please complete every field.',
      chair: req.body,
    });
  }

  try {
    const chair = new Chair({
      name,
      type,
      material,
      color,
      price: parseFloat(price),
      description,
      imageUrl,
      createdBy: req.session.userId,
    });
    await chair.save();
    res.redirect('/catalog');
  } catch (error) {
    console.error(error);
    res.render('add-chair', {
      error: 'Unable to add chair. Please try again.',
      chair: req.body,
    });
  }
});

export default router;
