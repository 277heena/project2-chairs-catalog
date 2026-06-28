import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';

describe('Chairs Catalog App', () => {
  it('should load the homepage', async () => {
    const response = await request(app).get('/');
    expect(response.status).toBe(200);
    expect(response.text).toContain('Welcome to Chairs Catalog');
  });

  it('should load the catalog page', async () => {
    const response = await request(app).get('/catalog');
    expect(response.status).toBe(200);
    expect(response.text).toContain('Chair Catalog');
  });

  it('should load the login page', async () => {
    const response = await request(app).get('/login');
    expect(response.status).toBe(200);
    expect(response.text).toContain('Log In');
  });

  it('should load the signup page', async () => {
    const response = await request(app).get('/signup');
    expect(response.status).toBe(200);
    expect(response.text).toContain('Create an Account');
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });
});
