/**
 * ============================================================
 * LinkedList.js - Transaction History Data Structure
 * ============================================================
 * Time Complexity Analysis:
 *   - Prepend (addFirst):  O(1)  — Constant time, update head pointer only
 *   - Append (addLast):    O(n)  — Must traverse entire list to find tail
 *   - Search (find):       O(n)  — Linear scan from head to target
 *   - Delete:              O(n)  — Linear scan to find predecessor
 *
 * Space Complexity: O(n) — One node per transaction entry
 *
 * Design Choice: We use LIFO prepend (addFirst) for transaction logs
 * so the most recent transaction appears first, which is the natural
 * order for financial statement display.
 * ============================================================
 */

class TransactionNode {
  /**
   * @param {Object} transaction - Transaction data
   * @param {string} transaction.id - Unique transaction ID
   * @param {string} transaction.type - 'CREDIT' | 'DEBIT' | 'TRANSFER_IN' | 'TRANSFER_OUT'
   * @param {number} transaction.amount - Transaction amount
   * @param {number} transaction.balanceAfter - Account balance after this transaction
   * @param {string} transaction.description - Human-readable description
   * @param {string} transaction.timestamp - ISO timestamp of transaction
   * @param {string} [transaction.counterparty] - Account number of other party
   */
  constructor(transaction) {
    this.data = transaction;
    this.next = null; // Pointer to next (older) transaction
  }
}

class LinkedList {
  constructor() {
    this.head = null;  // Most recent transaction
    this.size = 0;
  }

  /**
   * Add a new transaction at the HEAD (most recent first).
   * Time Complexity: O(1)
   * @param {Object} transaction
   */
  prepend(transaction) {
    const node = new TransactionNode(transaction);
    node.next = this.head;
    this.head = node;
    this.size++;
  }

  /**
   * Convert the linked list to an array for serialization/API responses.
   * Time Complexity: O(n)
   * @param {number} [limit] - Optional max number of records to return
   * @returns {Object[]}
   */
  toArray(limit = Infinity) {
    const result = [];
    let current = this.head;
    let count = 0;
    while (current !== null && count < limit) {
      result.push(current.data);
      current = current.next;
      count++;
    }
    return result;
  }

  /**
   * Get the structure snapshot for visualization (node pointers).
   * Returns an array of { data, hasNext } objects for the debug view.
   * Time Complexity: O(n)
   * @param {number} [limit=10]
   * @returns {Object[]}
   */
  toStructureArray(limit = 10) {
    const result = [];
    let current = this.head;
    let count = 0;
    while (current !== null && count < limit) {
      result.push({
        data: current.data,
        hasNext: current.next !== null,
      });
      current = current.next;
      count++;
    }
    return result;
  }

  /**
   * Peek at the most recent transaction.
   * Time Complexity: O(1)
   * @returns {Object|null}
   */
  peek() {
    return this.head ? this.head.data : null;
  }

  getSize() {
    return this.size;
  }
}

module.exports = { LinkedList, TransactionNode };
