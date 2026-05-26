/**
 * ============================================================
 * server.js - Express REST API Server
 * ============================================================
 * Mock JWT Authentication Flow:
 *   1. POST /api/auth/login  → Returns JWT (signed with secret)
 *   2. All protected routes require Authorization: Bearer <token>
 *   3. Middleware verifies the JWT before processing requests
 *
 * Security Note: In production, use HTTPS, rotate JWT secrets,
 * store secrets in environment variables, and add rate limiting.
 * ============================================================
 */

const express = require('express');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');
const Bank = require('./models/Bank');

const app = express();
const PORT = 3000;

// ─── Mock JWT Secret ──────────────────────────────────────────────────────────
// In production: store in process.env.JWT_SECRET, never hardcode!
const JWT_SECRET = 'nexabank_super_secret_key_2024_do_not_expose';
const JWT_EXPIRY = '1h';

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── Bank Instance ────────────────────────────────────────────────────────────
const bank = new Bank('NexaBank');

// ─── Seed Default Accounts ──────────────────────────────────────────────────
(async () => {
  try {
    // Admin Professional (10000001)
    await bank.createAccount('Admin Professional', 'admin@nexabank.com', '1234', 'BUSINESS', 500000, 'professional');
    // Default Customer (10000002)
    await bank.createAccount('Default Customer', 'customer@nexabank.com', '5678', 'SAVINGS', 2500, 'customer');
    console.log('✅  Default accounts initialized: #10000001 (PIN 1234), #10000002 (PIN 5678)');
  } catch (err) {
    console.error('❌ Error initializing default accounts:', err.message);
  }
})();


// ─── JWT Auth Middleware ──────────────────────────────────────────────────────
/**
 * Verifies the Bearer JWT token from the Authorization header.
 * Attaches the decoded payload to req.user.
 */
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No token provided. Please login.' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // { accountNumber, holderName, role, type }
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Token expired or invalid. Please login again.' });
  }
};

/**
 * Requires the authenticated user to have 'professional' role.
 */
const requireProfessional = (req, res, next) => {
  if (req.user.role !== 'professional') {
    return res.status(403).json({ success: false, message: 'Access denied: requires Professional role.' });
  }
  next();
};

// ─── Utility ──────────────────────────────────────────────────────────────────
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch((err) => {
    res.status(400).json({ success: false, message: err.message });
  });

// ─── Routes: Authentication ───────────────────────────────────────────────────

// POST /api/auth/register — Create a new account
app.post('/api/auth/register', asyncHandler(async (req, res) => {
  const { holderName, email, pin, type, initialDeposit, role } = req.body;
  const account = await bank.createAccount(
    holderName, email, pin, type || 'SAVINGS',
    Number(initialDeposit) || 0, role || 'customer'
  );
  res.status(201).json({ success: true, data: account });
}));

// POST /api/auth/login — Authenticate and receive JWT
app.post('/api/auth/login', asyncHandler(async (req, res) => {
  const { accountNumber, pin } = req.body;
  const user = await bank.authenticate(accountNumber, pin);

  // Sign a JWT embedding the user's identity
  const token = jwt.sign(
    { accountNumber: user.accountNumber, holderName: user.holderName, role: user.role, type: user.type },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRY }
  );

  res.json({ success: true, token, user });
}));

// ─── Routes: Account ──────────────────────────────────────────────────────────

// GET /api/account/balance — Get own balance (customer)
app.get('/api/account/balance', authenticate, (req, res) => {
  try {
    const data = bank.getBalance(req.user.accountNumber);
    res.json({ success: true, data });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// GET /api/account/statement — Get own transaction history
app.get('/api/account/statement', authenticate, (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const data = bank.getStatement(req.user.accountNumber, limit);
    res.json({ success: true, data });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// GET /api/account/linked-list — Get LinkedList structure for visualization
app.get('/api/account/linked-list', authenticate, (req, res) => {
  try {
    const data = bank.getLinkedListStructure(req.user.accountNumber);
    res.json({ success: true, data });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// POST /api/account/transfer — Transfer funds
app.post('/api/account/transfer', authenticate, (req, res) => {
  try {
    const { toAccountNumber, amount, description } = req.body;
    const receipt = bank.transfer(
      req.user.accountNumber,
      toAccountNumber,
      parseFloat(amount),
      description
    );
    res.json({ success: true, data: receipt });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ─── Routes: Professional Admin ───────────────────────────────────────────────

// GET /api/admin/accounts — List all accounts (in-order BST traversal)
app.get('/api/admin/accounts', authenticate, requireProfessional, (req, res) => {
  const data = bank.getAllAccounts();
  res.json({ success: true, data });
});

// GET /api/admin/bst — Get BST tree structure for visualization
app.get('/api/admin/bst', authenticate, requireProfessional, (req, res) => {
  const data = bank.getBSTStructure();
  res.json({ success: true, data });
});

// GET /api/admin/stats — Get global bank statistics
app.get('/api/admin/stats', authenticate, requireProfessional, (req, res) => {
  const data = bank.getStats();
  res.json({ success: true, data });
});

// GET /api/admin/account/:id — Get any account's balance (professional only)
app.get('/api/admin/account/:id', authenticate, requireProfessional, (req, res) => {
  try {
    const data = bank.getBalance(req.params.id);
    res.json({ success: true, data });
  } catch (err) {
    res.status(404).json({ success: false, message: err.message });
  }
});

// GET /api/admin/account/:id/statement — Get any account's statement
app.get('/api/admin/account/:id/statement', authenticate, requireProfessional, (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const data = bank.getStatement(req.params.id, limit);
    res.json({ success: true, data });
  } catch (err) {
    res.status(404).json({ success: false, message: err.message });
  }
});

// POST /api/admin/transfer — Admin-initiated transfer between any two accounts
app.post('/api/admin/transfer', authenticate, requireProfessional, (req, res) => {
  try {
    const { fromAccountNumber, toAccountNumber, amount, description } = req.body;
    const receipt = bank.transfer(fromAccountNumber, toAccountNumber, parseFloat(amount), description);
    res.json({ success: true, data: receipt });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// GET /api/admin/linked-list/:id — Get LinkedList structure of any account
app.get('/api/admin/linked-list/:id', authenticate, requireProfessional, (req, res) => {
  try {
    const data = bank.getLinkedListStructure(req.params.id);
    res.json({ success: true, data });
  } catch (err) {
    res.status(404).json({ success: false, message: err.message });
  }
});

// ─── Expose the bank instance for the seed script ─────────────────────────────
module.exports = { app, bank };

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🏦  NexaBank Server running at http://localhost:${PORT}`);
  console.log(`📊  API Docs: http://localhost:${PORT}/api/admin/stats`);
  console.log(`🔐  JWT Auth enabled (mock mode)\n`);
});
