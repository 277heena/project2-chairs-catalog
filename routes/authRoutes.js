import express from 'express';
import User from '../models/User.js';

const router = express.Router();

router.get('/signup', (req, res) => {
  res.render('signup', { error: null, name: '', email: '' });
});

router.post('/signup', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.render('signup', {
      error: 'All fields are required.',
      name,
      email,
    });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.render('signup', {
        error: 'Email already registered.',
        name,
        email,
      });
    }

    const user = new User({ name, email, password });
    await user.save();
    req.session.userId = user._id;
    res.redirect('/catalog');
  } catch (error) {
    console.error(error);
    res.render('signup', {
      error: 'Unable to create account. Please try again.',
      name,
      email,
    });
  }
});

router.get('/login', (req, res) => {
  res.render('login', { error: null, email: '' });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.render('login', {
      error: 'Both email and password are required.',
      email,
    });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.render('login', {
        error: 'Invalid email or password.',
        email,
      });
    }

    const validPassword = await user.comparePassword(password);
    if (!validPassword) {
      return res.render('login', {
        error: 'Invalid email or password.',
        email,
      });
    }

    req.session.userId = user._id;
    res.redirect('/catalog');
  } catch (error) {
    console.error(error);
    res.render('login', {
      error: 'Unable to log in. Please try again.',
      email,
    });
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error(err);
    }
    res.clearCookie('connect.sid');
    res.redirect('/');
  });
});

export default router;
