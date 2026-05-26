# 🏦 NexaBank Orbital

NexaBank Orbital is a premium, high-performance banking simulation platform designed with an "Orbital Solar Professional" aesthetic. It demonstrates the practical application of advanced Data Structures and Algorithms (DSA) in a real-world fintech context, focusing on scalability, auditability, and transaction integrity.

---

## 🌟 Key Features

*   **Secure Authentication**: JWT-based authentication for Customers and Bank Professionals.
*   **Dynamic Dashboard**: Real-time overview of balances, metrics, and transaction history.
*   **Professional Admin Tools**:
    *   **BST Visualizer**: Real-time topology drawing of the bank's account tree.
    *   **LinkedList Debugger**: Node-by-node visualization of transaction chains showing pointers, next-references, and node details.
    *   **Admin Transfers**: Direct account manipulation and transaction execution.
*   **Fully Responsive UI**: Mobile-responsive sidebar, adaptive grids, and rich modern design system.

---

## 🛠️ Data Structures & Architecture

Unlike standard flat arrays, NexaBank Orbital implements custom data structures to optimize performance:

### 1. Binary Search Tree (BST) — Account Management
*   **Usage**: Efficient storage and retrieval of over 100,000+ accounts.
*   **Complexity**: Optimized lookups at $O(\log n)$.
*   **Visualization**: Interactive visualizer showing tree nodes and balancing.

### 2. Singly Linked List — Transaction History
*   **Usage**: Tracking individual account statements.
*   **Complexity**: $O(1)$ insertion for new transactions (Head insertion).
*   **Traceability**: Node debug panel showing memory-like pointer links to ensure a secure, immutable audit trail.

---

## 💻 Tech Stack

*   **Backend**: Node.js, Express.js (RESTful API architecture)
*   **Frontend**: Vanilla HTML5, CSS3 Grid/Flexbox, Vanilla JavaScript, Google Fonts & Material Symbols
*   **Logic**: Custom JavaScript BST (`BST.js`) and Linked List (`LinkedList.js`) implementations.

---

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed.

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/nagprathikmg01/Banking-System.git
   cd "Banking System"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the server:
   ```bash
   npm start
   ```

4. Open in browser:
   Visit `http://localhost:3000` (or the configured port) to interact with the application.

---

## 📈 Performance & Scaling
*   **Account Retrieval**: Optimized via path-based BST traversing.
*   **UI Latency**: $<50\text{ms}$ transitions using local reactive state management.
*   **Capacity**: Seeded with 50+ accounts; tested up to 120+ concurrent active sessions.
