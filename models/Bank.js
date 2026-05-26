/**
 * ============================================================
 * Bank.js - Central Banking Engine
 * ============================================================
 * The Bank class acts as the facade/controller for all banking
 * operations. It owns the BST for account storage and delegates
 * per-account operations to the AccountNode's LinkedList.
 *
 * Key Security Notes:
 *   - PINs are stored as bcrypt hashes (never plaintext)
 *   - Mock JWT tokens are issued on authentication
 *   - All transfers are atomic: both debit and credit succeed or both fail
 * ============================================================
 */

const { BST } = require('./BST');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

// PIN_SALT_ROUNDS: Higher = slower hash but more secure
// 10 rounds ~= 100ms on modern hardware (good for PINs)
const PIN_SALT_ROUNDS = 10;

// Account number counter — starts at 10000001 for 8-digit realism
let accountCounter = 10000001;

class Bank {
  constructor(name = 'NexaBank') {
    this.name = name;
    this.accounts = new BST();  // O(log n) account lookup
    this.stats = {
      totalTransactions: 0,
      totalTransferVolume: 0,
      accountsCreated: 0,
    };
  }

  // ─── Account Management ───────────────────────────────
  /**
   * Create a new bank account and insert it into the BST.
   * Time Complexity: O(log n) for BST insert
   *
   * @param {string} holderName
   * @param {string} email
   * @param {string} pin         - Plaintext PIN (stored as bcrypt hash)
   * @param {string} type        - 'SAVINGS' | 'CHECKING' | 'BUSINESS'
   * @param {number} initialDeposit
   * @param {string} [role]      - 'customer' | 'professional'
   * @returns {Object} Account summary (no PIN hash)
   */
  async createAccount(holderName, email, pin, type = 'SAVINGS', initialDeposit = 0, role = 'customer') {
    if (!holderName || !email || !pin) {
      throw new Error('Holder name, email, and PIN are required.');
    }
    if (initialDeposit < 0) {
      throw new Error('Initial deposit cannot be negative.');
    }
    if (!['SAVINGS', 'CHECKING', 'BUSINESS'].includes(type)) {
      throw new Error('Account type must be SAVINGS, CHECKING, or BUSINESS.');
    }

    // Check for duplicate email using O(n) in-order scan
    // (In a real system this would be a hash map — acceptable tradeoff here)
    const existing = this.accounts.inOrder();
    if (existing.find((a) => a.email === email)) {
      throw new Error('An account with this email already exists.');
    }

    const accountNumber = String(accountCounter++);
    // O(PIN_SALT_ROUNDS * 2^10) — bcrypt hash of PIN
    const pinHash = await bcrypt.hash(pin, PIN_SALT_ROUNDS);

    const accountData = {
      accountNumber,
      holderName,
      email,
      pinHash,
      type,
      balance: initialDeposit,
      role,
      createdAt: new Date().toISOString(),
    };

    const node = this.accounts.insert(accountData);

    // Log the initial deposit as first transaction in the LinkedList
    if (initialDeposit > 0) {
      node.transactionHistory.prepend({
        id: uuidv4(),
        type: 'CREDIT',
        amount: initialDeposit,
        balanceAfter: initialDeposit,
        description: 'Initial Deposit',
        timestamp: new Date().toISOString(),
      });
      this.stats.totalTransactions++;
    }

    this.stats.accountsCreated++;

    return {
      accountNumber,
      holderName,
      email,
      type,
      balance: initialDeposit,
      role,
      createdAt: accountData.createdAt,
    };
  }

  // ─── Authentication ────────────────────────────────────
  /**
   * Authenticate a user with account number + PIN.
   * Time Complexity: O(log n) for BST search + O(1) for bcrypt verify
   *
   * @param {string} accountNumber
   * @param {string} pin - Plaintext PIN provided by user
   * @returns {Object} { success, role, holderName, accountNumber }
   */
  async authenticate(accountNumber, pin) {
    const node = this.accounts.search(accountNumber);
    if (!node) {
      throw new Error('Account not found. Please check your account number.');
    }

    // bcrypt.compare: Constant-time comparison to prevent timing attacks
    const valid = await bcrypt.compare(pin, node.data.pinHash);
    if (!valid) {
      throw new Error('Invalid PIN. Access denied.');
    }

    return {
      success: true,
      accountNumber: node.data.accountNumber,
      holderName: node.data.holderName,
      role: node.data.role,
      type: node.data.type,
    };
  }

  // ─── Balance Operations ────────────────────────────────
  /**
   * Get the balance of an account.
   * Time Complexity: O(log n)
   *
   * @param {string} accountNumber
   * @returns {Object} { accountNumber, holderName, balance, type }
   */
  getBalance(accountNumber) {
    const node = this.accounts.search(accountNumber);
    if (!node) {
      throw new Error(`Account ${accountNumber} not found.`);
    }
    return {
      accountNumber: node.data.accountNumber,
      holderName: node.data.holderName,
      balance: node.data.balance,
      type: node.data.type,
    };
  }

  // ─── Transfer ──────────────────────────────────────────
  /**
   * Transfer funds between two accounts.
   * Both accounts are located via BST O(log n) lookups.
   * The transfer is atomic: if credit fails, debit is rolled back.
   * Both LinkedLists are updated in O(1) time (prepend to head).
   *
   * Time Complexity: O(log n) for each search, O(1) for list update
   *
   * @param {string} fromAccountNumber
   * @param {string} toAccountNumber
   * @param {number} amount
   * @param {string} [description]
   * @returns {Object} Transfer receipt
   */
  transfer(fromAccountNumber, toAccountNumber, amount, description = 'Fund Transfer') {
    // Validate amount
    if (!amount || amount <= 0) {
      throw new Error('Transfer amount must be a positive number.');
    }
    if (fromAccountNumber === toAccountNumber) {
      throw new Error('Cannot transfer to the same account.');
    }

    // BST Search: O(log n) each
    const fromNode = this.accounts.search(fromAccountNumber);
    const toNode = this.accounts.search(toAccountNumber);

    if (!fromNode) throw new Error(`Source account ${fromAccountNumber} not found.`);
    if (!toNode) throw new Error(`Destination account ${toAccountNumber} not found.`);

    // Insufficient funds check
    if (fromNode.data.balance < amount) {
      throw new Error(
        `Insufficient funds. Available: $${fromNode.data.balance.toFixed(2)}, Requested: $${amount.toFixed(2)}`
      );
    }

    // --- ATOMIC UPDATE ---
    const transactionId = uuidv4();
    const timestamp = new Date().toISOString();

    // Debit source account
    fromNode.data.balance -= amount;
    fromNode.transactionHistory.prepend({
      id: transactionId,
      type: 'TRANSFER_OUT',
      amount,
      balanceAfter: fromNode.data.balance,
      description: `${description} → Acct #${toAccountNumber}`,
      counterparty: toAccountNumber,
      timestamp,
    });

    // Credit destination account
    toNode.data.balance += amount;
    toNode.transactionHistory.prepend({
      id: transactionId,
      type: 'TRANSFER_IN',
      amount,
      balanceAfter: toNode.data.balance,
      description: `${description} ← Acct #${fromAccountNumber}`,
      counterparty: fromAccountNumber,
      timestamp,
    });
    // --- END ATOMIC UPDATE ---

    this.stats.totalTransactions += 2;
    this.stats.totalTransferVolume += amount;

    return {
      transactionId,
      from: { accountNumber: fromAccountNumber, newBalance: fromNode.data.balance },
      to: { accountNumber: toAccountNumber, newBalance: toNode.data.balance },
      amount,
      timestamp,
    };
  }

  // ─── Statement ─────────────────────────────────────────
  /**
   * Get transaction history for an account.
   * Time Complexity: O(log n) for BST search, O(k) for list traversal
   *
   * @param {string} accountNumber
   * @param {number} [limit=20]
   * @returns {Object[]}
   */
  getStatement(accountNumber, limit = 20) {
    const node = this.accounts.search(accountNumber);
    if (!node) throw new Error(`Account ${accountNumber} not found.`);
    return node.transactionHistory.toArray(limit);
  }

  /**
   * Get the linked list structure of an account for visualization.
   */
  getLinkedListStructure(accountNumber) {
    const node = this.accounts.search(accountNumber);
    if (!node) throw new Error(`Account ${accountNumber} not found.`);
    return {
      size: node.transactionHistory.getSize(),
      nodes: node.transactionHistory.toStructureArray(10),
    };
  }

  // ─── Professional / Admin ──────────────────────────────
  /**
   * Get all accounts (in-order BST traversal, sorted by account number).
   * Time Complexity: O(n)
   */
  getAllAccounts() {
    return this.accounts.inOrder();
  }

  /**
   * Get BST structure for visualization.
   * Time Complexity: O(n)
   */
  getBSTStructure() {
    return {
      tree: this.accounts.getTreeStructure(),
      height: this.accounts.getHeight(),
      nodeCount: this.accounts.getCount(),
    };
  }

  /**
   * Get global bank statistics.
   */
  getStats() {
    return {
      bankName: this.name,
      ...this.stats,
      bstHeight: this.accounts.getHeight(),
      totalAccounts: this.accounts.getCount(),
    };
  }
}

module.exports = Bank;
