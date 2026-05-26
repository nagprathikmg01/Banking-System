/**
 * ============================================================
 * NexaBank — Frontend Application Logic
 * Orbital Solar Professional Implementation
 * ============================================================
 */

const API = '/api';

// ─── State Management ────────────────────────────────────────────────────────
let state = {
    token: localStorage.getItem('nx_token'),
    user: JSON.parse(localStorage.getItem('nx_user')),
    allAccounts: [],
    currentPanel: 'overview',
    bstData: null
};

// ─── DOM Utilities ───────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);
const fmt = n => `$${parseFloat(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const fmtDate = iso => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

// ─── API Wrapper ─────────────────────────────────────────────────────────────
async function apiFetch(endpoint, options = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (state.token) headers['Authorization'] = `Bearer ${state.token}`;
    
    try {
        console.log(`API Request: ${endpoint}`);
        const res = await fetch(API + endpoint, { headers, ...options });
        const json = await res.json();
        if (!json.success) throw new Error(json.message || 'Server error');
        return json;
    } catch (err) {
        console.error(`API Error [${endpoint}]:`, err);
        if (err.message.includes('401') || err.message.includes('token')) {
            console.warn("Auth token invalid/expired.");
            logout();
        }
        throw err;
    }
}

// ─── Authentication Logic ────────────────────────────────────────────────────
window.showAuthTab = function(tab) {
    $('tab-login').classList.toggle('active', tab === 'login');
    $('tab-register').classList.toggle('active', tab === 'register');
    $('login-form').classList.toggle('hidden', tab !== 'login');
    $('register-form').classList.toggle('hidden', tab !== 'register');
    $('auth-error').classList.add('hidden');
}

async function handleLogin(e) {
    e.preventDefault();
    console.log("Login attempt...");
    const btn = $('login-btn');
    const text = btn.querySelector('.btn-text');
    
    text.textContent = 'Verifying...';
    btn.disabled = true;
    $('auth-error').classList.add('hidden');

    try {
        const res = await apiFetch('/auth/login', {
            method: 'POST',
            body: JSON.stringify({
                accountNumber: $('login-acc').value.trim(),
                pin: $('login-pin').value
            })
        });
        
        state.token = res.token;
        state.user = res.user;
        localStorage.setItem('nx_token', res.token);
        localStorage.setItem('nx_user', JSON.stringify(res.user));
        
        enterDashboard();
    } catch (err) {
        console.error("Login failed:", err);
        $('auth-error').textContent = err.message;
        $('auth-error').classList.remove('hidden');
    } finally {
        text.textContent = 'Access Account';
        btn.disabled = false;
    }
}

async function handleRegister(e) {
    e.preventDefault();
    console.log("Registration attempt...");
    const btn = $('register-btn');
    const text = btn.querySelector('.btn-text');
    
    text.textContent = 'Processing...';
    btn.disabled = true;
    
    try {
        const res = await apiFetch('/auth/register', {
            method: 'POST',
            body: JSON.stringify({
                holderName: $('reg-name').value,
                email: $('reg-email').value,
                pin: $('reg-pin').value,
                type: $('reg-type').value,
                initialDeposit: parseFloat($('reg-deposit').value) || 0,
                role: $('reg-role').value
            })
        });
        
        alert(`Account Created! Your Number is: ${res.data.accountNumber}. Please sign in.`);
        window.showAuthTab('login');
        $('login-acc').value = res.data.accountNumber;
    } catch (err) {
        console.error("Registration failed:", err);
        alert(err.message);
    } finally {
        text.textContent = 'Initialize Account';
        btn.disabled = false;
    }
}

window.logout = function() {
    state.token = null;
    state.user = null;
    localStorage.removeItem('nx_token');
    localStorage.removeItem('nx_user');
    location.reload();
}

// ─── Dashboard Navigation ───────────────────────────────────────────────────
function enterDashboard() {
    console.log("Entering dashboard...");
    if (!state.user || !state.user.accountNumber) {
        console.warn("Invalid user state, returning to login.");
        logout();
        return;
    }

    try {
        $('auth-screen').classList.remove('active');
        $('dashboard-screen').classList.add('active');
        
        // Set Profile
        const initials = state.user.holderName ? state.user.holderName.split(' ').map(n => n[0]).join('').toUpperCase() : '??';
        $('user-avatar').textContent = initials.slice(0, 2);
        $('user-name').textContent = state.user.holderName || 'Unknown User';
        $('user-meta').textContent = `#${state.user.accountNumber}`;
        $('user-role-badge').textContent = (state.user.role || 'customer').toUpperCase();
        
        if (state.user.role === 'professional') {
            $('nav-pro-group').classList.remove('hidden');
        }
        
        window.showPanel('overview');
    } catch (err) {
        console.error("Dashboard entry failed:", err);
        alert("System error entering dashboard. Please try clearing your cache.");
    }
}

window.toggleSidebar = function() {
    $('sidebar').classList.toggle('open');
}

window.showPanel = function(panelName) {
    state.currentPanel = panelName;
    
    // Close sidebar on mobile after selection
    $('sidebar').classList.remove('open');

    
    // Toggle Active Panels
    document.querySelectorAll('.panel').forEach(p => p.classList.add('hidden'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    
    const panel = $(`panel-${panelName}`);
    if (panel) panel.classList.remove('hidden');
    
    const navItem = $(`nav-${panelName}`);
    if (navItem) navItem.classList.add('active');
    
    const titles = {
        overview: 'Account Overview',
        transfer: 'Transfer Funds',
        statement: 'Account Statement',
        accounts: 'All Accounts',
        'admin-transfer': 'Admin Transfer',
        bst: 'BST Visualizer',
        linkedlist: 'LinkedList Debug'
    };
    $('topbar-title').textContent = titles[panelName] || 'Dashboard';
    
    // Load Data based on panel
    if (panelName === 'overview') refreshOverview();
    if (panelName === 'statement') loadStatement();
    if (panelName === 'accounts') loadAllAccounts();
    if (panelName === 'bst') loadBSTViz();
    if (panelName === 'linkedlist') {
        $('ll-account').value = state.user.accountNumber;
        loadLinkedList();
    }
}


// ─── Overview Logic ──────────────────────────────────────────────────────────
async function refreshOverview() {
    try {
        const [balRes, stmtRes] = await Promise.all([
            apiFetch('/account/balance'),
            apiFetch('/account/statement?limit=5')
        ]);
        
        $('balance-display').textContent = fmt(balRes.data.balance);
        $('balance-type-badge').textContent = balRes.data.type;
        $('balance-acct-num').textContent = `Account #${balRes.data.accountNumber}`;
        
        renderTransactionList(stmtRes.data, 'recent-txn-list');
        $('txn-count-label').textContent = `LinkedList: ${stmtRes.data.length} nodes`;
        
        // Sparkline
        drawSparkline('balance-sparkline', stmtRes.data.map(t => t.balanceAfter), balRes.data.balance);
        
        // Global Stats if Pro
        if (state.user.role === 'professional') {
            const statsRes = await apiFetch('/admin/stats');
            $('stat-accounts').textContent = statsRes.data.totalAccounts;
            $('stat-txns').textContent = statsRes.data.totalTransactions;
            $('stat-bst-h').textContent = statsRes.data.bstHeight;
            $('stat-volume').textContent = fmt(statsRes.data.totalTransferVolume);
            $('stats-row').classList.remove('hidden');
        }
    } catch (err) { console.error(err); }
}

function renderTransactionList(txns, containerId) {
    const container = $(containerId);
    if (!txns.length) {
        container.innerHTML = '<p style="padding: 2rem; text-align: center; color: var(--outline);">No transactions yet.</p>';
        return;
    }
    
    const icons = {
        CREDIT: { icon: 'south_east', cls: 'credit' },
        DEBIT: { icon: 'north_east', cls: 'debit' },
        TRANSFER_IN: { icon: 'swap_horiz', cls: 'credit' },
        TRANSFER_OUT: { icon: 'swap_horiz', cls: 'debit' }
    };

    container.innerHTML = txns.map(t => {
        const i = icons[t.type] || { icon: 'payments', cls: 'credit' };
        const isPos = ['CREDIT', 'TRANSFER_IN'].includes(t.type);
        return `
            <div class="txn-item">
                <div style="display: flex; align-items: center;">
                    <div class="txn-icon ${i.cls}">
                        <span class="material-symbols-outlined">${i.icon}</span>
                    </div>
                    <div>
                        <div class="text-bold text-sm">${t.description}</div>
                        <div class="text-xs" style="color: var(--outline); margin-top: 2px;">${fmtDate(t.timestamp)}</div>
                    </div>
                </div>
                <div style="text-align: right;">
                    <div class="text-bold ${isPos ? 'amount-positive' : 'amount-negative'}" style="color: ${isPos ? 'var(--success)' : 'var(--error)'}">
                        ${isPos ? '+' : '-'}${fmt(t.amount)}
                    </div>
                    <div class="text-xs" style="color: var(--outline);">Bal: ${fmt(t.balanceAfter)}</div>
                </div>
            </div>
        `;
    }).join('');
}

function drawSparkline(id, values, current) {
    const canvas = $(id);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0,0,w,h);
    
    const points = [...values.slice().reverse(), current];
    if (points.length < 2) return;
    
    const min = Math.min(...points) * 0.98;
    const max = Math.max(...points) * 1.02;
    const range = max - min;
    
    ctx.beginPath();
    ctx.strokeStyle = '#004ac6';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    points.forEach((v, i) => {
        const x = (i / (points.length - 1)) * w;
        const y = h - ((v - min) / range) * h;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();
    
    // Gradient
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    const grad = ctx.createLinearGradient(0,0,0,h);
    grad.addColorStop(0, 'rgba(0, 74, 198, 0.2)');
    grad.addColorStop(1, 'rgba(0, 74, 198, 0)');
    ctx.fillStyle = grad;
    ctx.fill();
}

// ─── Transfers ───────────────────────────────────────────────────────────────
async function handleTransfer(e) {
    e.preventDefault();
    const resEl = $('transfer-result');
    try {
        const res = await apiFetch('/account/transfer', {
            method: 'POST',
            body: JSON.stringify({
                toAccountNumber: $('tf-to').value.trim(),
                amount: parseFloat($('tf-amount').value),
                description: $('tf-desc').value || 'Transfer'
            })
        });
        resEl.textContent = `✅ Success! Transaction ID: ${res.data.transactionId.slice(0,8)}`;
        resEl.className = 'badge success';
        resEl.classList.remove('hidden');
        $('transfer-form').reset();
    } catch (err) {
        resEl.textContent = `❌ ${err.message}`;
        resEl.className = 'badge error';
        resEl.classList.remove('hidden');
    }
}

async function handleAdminTransfer(e) {
    e.preventDefault();
    const resEl = $('admin-transfer-result');
    try {
        const res = await apiFetch('/admin/transfer', {
            method: 'POST',
            body: JSON.stringify({
                fromAccountNumber: $('atf-from').value.trim(),
                toAccountNumber: $('atf-to').value.trim(),
                amount: parseFloat($('atf-amount').value),
                description: $('atf-desc').value || 'Admin Transfer'
            })
        });
        resEl.textContent = `✅ Authorized! TX: ${res.data.transactionId.slice(0,8)}`;
        resEl.className = 'badge success';
        resEl.classList.remove('hidden');
        $('admin-transfer-form').reset();
    } catch (err) {
        resEl.textContent = `❌ ${err.message}`;
        resEl.className = 'badge error';
        resEl.classList.remove('hidden');
    }
}

// ─── Statement ───────────────────────────────────────────────────────────────
async function loadStatement() {
    try {
        const res = await apiFetch('/account/statement');
        const tbody = $('statement-tbody');
        tbody.innerHTML = res.data.map(t => `
            <tr>
                <td class="font-mono text-xs">${fmtDate(t.timestamp)}</td>
                <td><span class="badge">${t.type}</span></td>
                <td class="text-sm">${t.description}</td>
                <td class="text-bold" style="color: ${['CREDIT', 'TRANSFER_IN'].includes(t.type) ? 'var(--success)' : 'var(--error)'}">
                    ${fmt(t.amount)}
                </td>
                <td class="font-mono">${fmt(t.balanceAfter)}</td>
            </tr>
        `).join('');
    } catch (err) { console.error(err); }
}

// ─── All Accounts (Pro) ──────────────────────────────────────────────────────
async function loadAllAccounts() {
    try {
        const res = await apiFetch('/admin/accounts');
        state.allAccounts = res.data;
        renderAccountsTable(res.data);
    } catch (err) { console.error(err); }
}

function filterAccounts() {
    const q = $('acc-search').value.toLowerCase();
    const filtered = state.allAccounts.filter(a => 
        a.holderName.toLowerCase().includes(q) || a.accountNumber.includes(q)
    );
    renderAccountsTable(filtered);
}

function renderAccountsTable(accounts) {
    $('accounts-count-label').textContent = `${accounts.length} accounts`;
    $('accounts-tbody').innerHTML = accounts.map(a => `
        <tr>
            <td class="font-mono text-bold">${a.accountNumber}</td>
            <td>${a.holderName}</td>
            <td><span class="badge">${a.type}</span></td>
            <td class="text-bold" style="color: var(--success)">${fmt(a.balance)}</td>
            <td>${a.transactionCount}</td>
            <td class="text-xs" style="color: var(--outline)">${new Date(a.createdAt).toLocaleDateString()}</td>
            <td>
                <button class="badge" style="background: var(--primary); color: white; cursor: pointer; border: none;" onclick="showAccountModal('${a.accountNumber}')">View</button>
            </td>
        </tr>
    `).join('');
}

// ─── Modal Logic ─────────────────────────────────────────────────────────────
async function showAccountModal(num) {
    try {
        const res = await apiFetch(`/admin/account/${num}`);
        const a = res.data;
        $('modal-title').textContent = `Account #${a.accountNumber}`;
        $('modal-body').innerHTML = `
            <div style="display: grid; grid-template-cols: 1fr 1fr; gap: 1rem; margin-bottom: 2rem;">
                <div>
                    <label class="uppercase-caps" style="color: var(--outline)">Holder</label>
                    <div class="text-bold">${a.holderName}</div>
                </div>
                <div>
                    <label class="uppercase-caps" style="color: var(--outline)">Balance</label>
                    <div class="text-bold" style="color: var(--success)">${fmt(a.balance)}</div>
                </div>
            </div>
            <p class="uppercase-caps" style="margin-bottom: 1rem; border-bottom: 1px solid var(--surface-dim); padding-bottom: 0.5rem;">Quick Stats</p>
            <div class="text-sm">Type: ${a.type}</div>
            <div class="text-sm">Transactions: ${a.transactionCount}</div>
            <div class="text-sm">Created: ${fmtDate(a.createdAt)}</div>
        `;
        $('modal-overlay').classList.remove('hidden');
    } catch (err) { alert(err.message); }
}

function closeModal() {
    $('modal-overlay').classList.add('hidden');
}

// ─── BST Visualizer ──────────────────────────────────────────────────────────
async function loadBSTViz() {
    try {
        const res = await apiFetch('/admin/bst');
        state.bstData = res.data;
        $('bst-node-count').textContent = res.data.nodeCount;
        $('bst-height-val').textContent = res.data.height;
        $('bst-ideal-height').textContent = Math.ceil(Math.log2(res.data.nodeCount + 1)) || 0;
        drawBST(res.data.tree);
    } catch (err) { console.error(err); }
}

function drawBST(tree) {
    const canvas = $('bst-canvas');
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0,0,w,h);
    
    if (!tree) return;
    
    const nodes = [];
    const traverse = (node, depth, left, right) => {
        if (!node) return;
        const x = (left + right) / 2;
        const y = depth * 80 + 60;
        nodes.push({ ...node, x, y });
        traverse(node.left, depth + 1, left, x);
        traverse(node.right, depth + 1, x, right);
    };
    
    traverse(tree, 0, 0, w);
    
    // Draw Lines
    ctx.strokeStyle = '#c3c6d6';
    ctx.lineWidth = 2;
    nodes.forEach(n => {
        if (n.left) {
            const l = nodes.find(c => c.accountNumber === n.left.accountNumber);
            if (l) { ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(l.x, l.y); ctx.stroke(); }
        }
        if (n.right) {
            const r = nodes.find(c => c.accountNumber === n.right.accountNumber);
            if (r) { ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(r.x, r.y); ctx.stroke(); }
        }
    });
    
    // Draw Nodes
    nodes.forEach(n => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, 24, 0, Math.PI * 2);
        ctx.fillStyle = n.depth === 0 ? '#004ac6' : '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#004ac6';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.fillStyle = n.depth === 0 ? '#ffffff' : '#004ac6';
        ctx.font = 'bold 10px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(n.accountNumber.toString().slice(-4), n.x, n.y + 4);
    });
}

// ─── LinkedList Visualizer ───────────────────────────────────────────────────
async function loadLinkedList() {
    const num = $('ll-account').value.trim();
    const container = $('ll-viz');
    
    try {
        const res = await apiFetch(`/admin/linked-list/${num}`);
        const { nodes, size } = res.data;
        
        if (size === 0) {
            container.innerHTML = '<p style="text-align:center; padding: 3rem;">No history found for this account.</p>';
            return;
        }

        container.innerHTML = `
            <div style="display: flex; align-items: flex-start; gap: 1rem; overflow-x: auto; padding: 2rem 0;">
                ${nodes.map((n, i) => `
                    <div style="flex-shrink: 0; width: 220px; background: white; border: 1px solid var(--outline-variant); border-radius: 12px; padding: 1.25rem; box-shadow: var(--shadow-ambient);">
                        <p class="uppercase-caps" style="color: var(--outline); font-size: 9px; margin-bottom: 0.5rem;">Node [${i}]</p>
                        <div class="text-bold text-sm" style="margin-bottom: 0.25rem;">${n.data.type}</div>
                        <div class="font-mono text-bold" style="color: var(--primary); font-size: 1.125rem;">${fmt(n.data.amount)}</div>
                        <div class="text-xs" style="color: var(--outline); margin-top: 1rem;">NEXT → ${n.hasNext ? `Node[${i+1}]` : 'NULL'}</div>
                    </div>
                    ${n.hasNext ? '<div style="flex-shrink: 0; align-self: center; color: var(--outline-variant);"><span class="material-symbols-outlined">arrow_forward</span></div>' : ''}
                `).join('')}
            </div>
        `;
    } catch (err) { container.innerHTML = `<p style="color: var(--error); padding: 2rem;">Error: ${err.message}</p>`; }
}

// ─── Initialization ──────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    // Attach Listeners
    if ($('login-form')) $('login-form').addEventListener('submit', handleLogin);
    if ($('register-form')) $('register-form').addEventListener('submit', handleRegister);
    
    if (state.token && state.user) {
        enterDashboard();
    }
});

