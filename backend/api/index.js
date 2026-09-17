// Vercel Serverless Function — wraps Express app
require('dotenv').config();
const connectDB = require('../src/config/db');
const app = require('../src/app');

// Cache the DB connection across invocations (warm starts)
let isConnected = false;

module.exports = async (req, res) => {
  if (!isConnected) {
    await connectDB();
    isConnected = true;
  }
  return app(req, res);
};
