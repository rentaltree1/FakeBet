// FakeBet — Main App Controller

// ─────────── Toast system ───────────
const Toast = {
  show(msg, kind = '') {
    const host = document.getElementById('toast-host');
    if (!host) return;
    const el = document.createElement('div');
    el.className = `toast ${kind}`;
    el.textContent = msg;
    host.appendChild(el);
    setTimeout(() => el.remove(), 3600);
  },
  success(msg) { this.show(msg, 'success'); },
  error(msg) { this.show(msg, 'error'); },
};
window.Toast = Toast;

// ─────────── State ───────────
const State = {
  view: 'markets',          // markets | profile | leaderboard | userView
  searchQuery: '',
  category: 'All',
  viewedUser: null,         // profile of someone else when looking at their page
  priceTimer: null,
};

const CATEGORIES = ['All', 'Politics', 'Crypto', 'Tech', 'Sports', 'Entertainment', 'Economy', 'World', 'Pop Culture', 'Weather', 'Science'];

// ─────────── Root render ───────────
function render() {
  const root = document.getElementById('app-root');
  if (!Auth.current) {
    // Not signed in — bounce back to landing page
    window.location.href = 'index.html';
    return;
  }
  if (!Auth.profile) {
    root.innerHTML = `<div class="page"><div class="empty-state"><h3>Loading…</h3></div></div>`;
    return;
  }
  if (!Auth.profile.username) {
    renderUsernameSetup();
    return;
  }
  renderShell();
  if (State.view === 'markets')     renderMarketsView();
  else if (State.view === 'profile')     renderProfileView(Auth.profile, true);
  else if (State.view === 'leaderboard') renderLeaderboardView();
  else if (State.view === 'userView')    renderProfileView(State.viewedUser, false);
}

// ─────────── Username setup (first-time) ───────────
function renderUsernameSetup() {
  document.getElementById('app-root').innerHTML = `
    <div class="modal-backdrop" style="position:relative;background:transparent;">
      <div class="modal" style="margin-top:80px;">
        <h2 class="display" style="font-size:26px;font-weight:700;letter-spacing:-0.02em;margin-bottom:8px;">Choose your username</h2>
        <p style="color:var(--text-secondary);font-size:14px;margin-bottom:20px;">This is how other traders will find you. 3–20 characters, letters / numbers / underscores.</p>
        <div class="search-input" style="margin-bottom:16px;">
          <span style="color:var(--text-tertiary);">@</span>
          <input id="uname-input" placeholder="trader_123" autofocus maxlength="20" />
        </div>
        <div id="uname-error" style="color:var(--no);font-size:12px;font-family:var(--font-mono);margin-bottom:12px;min-height:18px;"></div>
        <button class="btn btn-primary btn-big" id="uname-save" style="width:100%;">
          Claim username
        </button>
      </div>
    </div>
  `;
  const input = document.getElementById('uname-input');
  const errEl = document.getElementById('uname-error');
  const saveBtn = document.getElementById('uname-save');

  const submit = async () => {
    const val = input.value.trim();
    errEl.textContent = '';
    try {
      saveBtn.disabled = true;
      saveBtn.textContent = 'Saving…';
      await Auth.setUsername(val);
      Toast.success(`Welcome, @${val}!`);
      render();
    } catch (e) {
      errEl.textContent = e.message;
      saveBtn.disabled = false;
      saveBtn.textContent = 'Claim username';
    }
  };
  saveBtn.onclick = submit;
  input.onkeydown = (e) => { if (e.key === 'Enter') submit(); };
}

// ─────────── Shell (nav) ───────────
function renderShell() {
  const root = document.getElementById('app-root');
  root.innerHTML = `
    <div class="app">
      <nav class="topnav">
        <div class="topnav-left">
          <a href="#" class="logo" data-view="markets">
            <span class="logo-mark"></span>
            <span class="logo-text">Fake<span class="bet">Bet</span></span>
          </a>
          <div class="tabs">
            <button class="tab ${State.view === 'markets' ? 'active' : ''}" data-view="markets">Markets</button>
            <button class="tab ${State.view === 'profile' ? 'active' : ''}" data-view="profile">Profile</button>
            <button class="tab ${State.view === 'leaderboard' ? 'active' : ''}" data-view="leaderboard">Leaderboard</button>
          </div>
        </div>
        <div class="topnav-right">
          <div class="balance-pill">
            <span class="label">Balance</span>
            <span id="balance-display">${PriceEngine.formatMoney(Auth.profile.balance)}</span>
          </div>
          <div class="user-chip" id="user-chip">
            ${Auth.profile.photoURL
              ? `<img src="${Auth.profile.photoURL}" alt="" />`
              : `<div style="width:28px;height:28px;border-radius:50%;background:var(--accent);display:grid;place-items:center;font-weight:700;color:#000;font-size:13px;">${Auth.profile.username[0].toUpperCase()}</div>`}
            <span class="uname">@${Auth.profile.username}</span>
          </div>
        </div>
      </nav>
      <div id="page-content"></div>
      <div class="mobile-tabs">
        <button class="mobile-tab ${State.view === 'markets' ? 'active' : ''}" data-view="markets">Markets</button>
        <button class="mobile-tab ${State.view === 'profile' ? 'active' : ''}" data-view="profile">Profile</button>
        <button class="mobile-tab ${State.view === 'leaderboard' ? 'active' : ''}" data-view="leaderboard">Leaders</button>
      </div>
    </div>
    <div class="toast-host" id="toast-host"></div>
    <div id="modal-host"></div>
  `;

  // Wire up nav
  document.querySelectorAll('[data-view]').forEach(el => {
    el.onclick = (e) => {
      e.preventDefault();
      State.view = el.dataset.view;
      State.viewedUser = null;
      render();
    };
  });

  // User chip menu — for now just sign-out
  document.getElementById('user-chip').onclick = () => showUserMenu();
}

function showUserMenu() {
  showModal(`
    <button class="tm-close" onclick="closeModal()">✕</button>
    <h2 class="display" style="font-size:22px;font-weight:700;margin-bottom:16px;">@${Auth.profile.username}</h2>
    <div style="display:flex;flex-direction:column;gap:8px;">
      <button class="btn btn-outline" onclick="State.view='profile';closeModal();render();">View profile</button>
      <button class="btn btn-outline" id="change-uname-btn">Change username</button>
      <button class="btn btn-outline" style="color:var(--no);border-color:rgba(255,97,102,0.3);" onclick="Auth.signOut()">Sign out</button>
    </div>
  `);
  document.getElementById('change-uname-btn').onclick = () => {
    closeModal();
    const newName = prompt('New username (3-20 chars, letters/numbers/underscores):', Auth.profile.username);
    if (!newName) return;
    Auth.setUsername(newName).then(() => {
      Toast.success(`Now known as @${newName}`);
      render();
    }).catch(e => Toast.error(e.message));
  };
}

// ─────────── Markets view ───────────
function renderMarketsView() {
  const pc = document.getElementById('page-content');
  pc.innerHTML = `
    <div class="page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Markets</h1>
          <p class="page-subtitle"><span class="live-dot"></span> &nbsp; ${MARKET_CATALOG.filter(m => !PriceEngine.isResolved(m)).length} live markets · prices update every 30s</p>
        </div>
      </div>
      <div class="toolbar">
        <div class="search-input" style="max-width:380px;">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="7" cy="7" r="5"/><path d="m13 13-3-3"/></svg>
          <input id="market-search" placeholder="Search markets…" value="${State.searchQuery}" />
        </div>
      </div>
      <div class="cat-filters" id="cat-filters">
        ${CATEGORIES.map(c => `
          <button class="cat-chip ${State.category === c ? 'active' : ''}" data-cat="${c}">${c}</button>
        `).join('')}
      </div>
      <div style="height:16px;"></div>
      <div class="markets-grid" id="markets-grid"></div>
    </div>
  `;

  document.getElementById('market-search').oninput = (e) => {
    State.searchQuery = e.target.value;
    renderMarketCards();
  };
  document.querySelectorAll('#cat-filters .cat-chip').forEach(el => {
    el.onclick = () => {
      State.category = el.dataset.cat;
      render();
    };
  });

  renderMarketCards();
  startPriceTicker();
}

function renderMarketCards() {
  const grid = document.getElementById('markets-grid');
  if (!grid) return;

  const q = State.searchQuery.toLowerCase();
  let markets = MARKET_CATALOG.slice();

  if (State.category !== 'All') {
    markets = markets.filter(m => m.category === State.category);
  }
  if (q) {
    markets = markets.filter(m =>
      m.title.toLowerCase().includes(q) || m.category.toLowerCase().includes(q));
  }

  // Sort: live markets by volume desc, resolved last
  markets.sort((a, b) => {
    const ra = PriceEngine.isResolved(a) ? 1 : 0;
    const rb = PriceEngine.isResolved(b) ? 1 : 0;
    if (ra !== rb) return ra - rb;
    return (b.volume || 0) - (a.volume || 0);
  });

  grid.innerHTML = markets.map(market => renderMarketCard(market)).join('');

  // Wire up clicks
  grid.querySelectorAll('.market-card').forEach(card => {
    const id = card.dataset.id;
    card.querySelectorAll('[data-side]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        openTradeModal(id, btn.dataset.side, 'buy');
      };
    });
    card.onclick = () => openTradeModal(id, 'yes', 'buy');
  });
}

function renderMarketCard(market) {
  const live = PriceEngine.getLivePrice(market);
  const resolved = PriceEngine.isResolved(market);
  const resolution = resolved ? PriceEngine.getResolution(market) : null;
  const deadline = PriceEngine.getMarketDeadline(market);
  const timeLeft = deadline - Date.now();

  return `
    <div class="market-card ${resolved ? 'resolved' : ''}" data-id="${market.id}">
      <div class="mc-top">
        <span class="cat-tag">${market.category}</span>
        <span class="deadline">${resolved ? 'closed' : PriceEngine.formatTimeLeft(timeLeft)}</span>
      </div>
      <div class="mc-title">${escapeHTML(market.title)}</div>
      ${resolved
        ? `<div class="resolution-banner ${resolution === 'YES' ? 'yes' : 'no'}">Resolved ${resolution}</div>`
        : `<div class="mc-actions">
            <button class="btn btn-yes" data-side="yes">
              <span class="label">YES</span>
              <span class="price" data-id="${market.id}" data-side="yes">${live.yes}¢</span>
            </button>
            <button class="btn btn-no" data-side="no">
              <span class="label">NO</span>
              <span class="price" data-id="${market.id}" data-side="no">${live.no}¢</span>
            </button>
          </div>`}
      <div class="mc-stats">
        <span>Vol: $${(market.volume || 0).toLocaleString()}</span>
        <span>${resolved ? '' : (Auth.profile.positions?.[market.id] ? '◉ Position' : '')}</span>
      </div>
    </div>
  `;
}

// Re-render prices every TICK
function startPriceTicker() {
  if (State.priceTimer) clearInterval(State.priceTimer);
  State.priceTimer = setInterval(() => {
    if (State.view !== 'markets') return;
    document.querySelectorAll('.market-card .price').forEach(el => {
      const id = el.dataset.id;
      const side = el.dataset.side;
      const market = MARKET_CATALOG.find(m => m.id === id);
      if (!market) return;
      const live = PriceEngine.getLivePrice(market);
      const newPrice = side === 'yes' ? live.yes : live.no;
      const prevText = el.textContent.replace('¢', '');
      const prev = parseInt(prevText, 10);
      el.textContent = `${newPrice}¢`;
      if (!isNaN(prev) && prev !== newPrice) {
        const cls = newPrice > prev ? 'flash-up' : 'flash-down';
        el.classList.remove('flash-up', 'flash-down');
        void el.offsetWidth; // restart animation
        el.classList.add(cls);
      }
    });
  }, 4000); // refresh visual every 4s (prices change every TICK_MS = 30s but render keeps it smooth)
}

// ─────────── Trade modal ───────────
function openTradeModal(marketId, side, mode = 'buy') {
  const market = MARKET_CATALOG.find(m => m.id === marketId);
  if (!market) return;
  if (PriceEngine.isResolved(market)) {
    Toast.error('Market closed');
    return;
  }

  let state = {
    market,
    side,         // 'yes' or 'no'
    mode,         // 'buy' or 'sell'
    qty: 10,
  };

  const renderModal = () => {
    const live = PriceEngine.getLivePrice(market);
    const price = state.side === 'yes' ? live.yes : live.no;
    const pos = Auth.profile.positions?.[marketId];
    const holdings = pos ? (state.side === 'yes' ? pos.yes : pos.no) : 0;
    const avgPrice = pos ? Math.round(state.side === 'yes' ? pos.avgYes : pos.avgNo) : 0;

    const fee = PriceEngine.computeFee(state.qty, price);
    const gross = state.qty * price;

    let breakdown;
    if (state.mode === 'buy') {
      const total = gross + fee;
      const maxPayout = state.qty * 100;
      const maxProfit = maxPayout - total;
      breakdown = `
        <div class="row"><span>Price</span><span>${price}¢ × ${state.qty}</span></div>
        <div class="row"><span>Subtotal</span><span>${PriceEngine.formatMoney(gross)}</span></div>
        <div class="row"><span>Fee</span><span>${PriceEngine.formatMoney(fee)}</span></div>
        <div class="row total"><span>Total cost</span><span>${PriceEngine.formatMoney(total)}</span></div>
        <div class="row profit"><span>Max payout if ${state.side.toUpperCase()} wins</span><span>${PriceEngine.formatMoney(maxPayout)}</span></div>
        <div class="row profit"><span>Max profit</span><span>+${PriceEngine.formatMoney(maxProfit)}</span></div>
      `;
    } else {
      const net = gross - fee;
      const costBasis = avgPrice * state.qty;
      const realized = net - costBasis;
      breakdown = `
        <div class="row"><span>Sell price</span><span>${price}¢ × ${state.qty}</span></div>
        <div class="row"><span>Gross</span><span>${PriceEngine.formatMoney(gross)}</span></div>
        <div class="row"><span>Fee</span><span>-${PriceEngine.formatMoney(fee)}</span></div>
        <div class="row total"><span>You receive</span><span>${PriceEngine.formatMoney(net)}</span></div>
        <div class="row profit" style="color:${realized >= 0 ? 'var(--yes)' : 'var(--no)'};">
          <span>Realized P/L</span><span>${realized >= 0 ? '+' : ''}${PriceEngine.formatMoney(realized)}</span>
        </div>
      `;
    }

    const canExecute = state.mode === 'buy'
      ? Auth.profile.balance >= gross + fee
      : holdings >= state.qty && state.qty > 0;

    return `
      <button class="tm-close" onclick="closeModal()">✕</button>
      <div class="tm-cat">${market.category} · ${PriceEngine.formatTimeLeft(PriceEngine.getMarketDeadline(market) - Date.now())} left</div>
      <div class="tm-title">${escapeHTML(market.title)}</div>

      <div class="tm-side-tabs">
        <button class="tm-side-tab ${state.mode === 'buy' ? 'active' : ''}" data-mode="buy">Buy</button>
        <button class="tm-side-tab ${state.mode === 'sell' ? 'active' : ''}" data-mode="sell" ${holdings === 0 ? 'disabled style="opacity:0.4;"' : ''}>Sell</button>
      </div>

      <div class="tm-tabs">
        <button class="tm-tab yes ${state.side === 'yes' ? 'active' : ''}" data-tab="yes">
          YES &nbsp;<span class="mono">${live.yes}¢</span>
        </button>
        <button class="tm-tab no ${state.side === 'no' ? 'active' : ''}" data-tab="no">
          NO &nbsp;<span class="mono">${live.no}¢</span>
        </button>
      </div>

      ${holdings > 0 ? `
        <div class="tm-current-pos">
          <span class="pos-label">Your position</span>
          <span class="pos-val">${holdings} ${state.side.toUpperCase()} @ ${avgPrice}¢ avg</span>
        </div>` : ''}

      <div class="qty-row">
        <button class="qty-btn" data-qty="-1">−</button>
        <input id="qty-input" type="number" min="1" value="${state.qty}" />
        <span class="qty-label">contracts</span>
        <button class="qty-btn" data-qty="+1">+</button>
      </div>

      <div class="qty-presets">
        <button class="qty-preset" data-preset="1">1</button>
        <button class="qty-preset" data-preset="10">10</button>
        <button class="qty-preset" data-preset="50">50</button>
        <button class="qty-preset" data-preset="100">100</button>
        ${state.mode === 'buy' ? `
          <button class="qty-preset" data-preset="max">Max</button>
        ` : `
          <button class="qty-preset" data-preset="maxsell">All ${holdings}</button>
        `}
      </div>

      <div class="tm-breakdown">${breakdown}</div>

      <div class="tm-actions">
        <button class="btn btn-outline" onclick="closeModal()" style="flex:0 0 auto;">Cancel</button>
        <button class="btn ${state.side === 'yes' ? 'btn-yes' : 'btn-no'}" id="submit-trade" ${!canExecute ? 'disabled' : ''}>
          ${state.mode === 'buy' ? 'Buy' : 'Sell'} ${state.qty} ${state.side.toUpperCase()}
        </button>
      </div>
    `;
  };

  const wire = () => {
    document.querySelectorAll('[data-mode]').forEach(el => {
      el.onclick = () => {
        if (el.disabled) return;
        state.mode = el.dataset.mode;
        update();
      };
    });
    document.querySelectorAll('[data-tab]').forEach(el => {
      el.onclick = () => { state.side = el.dataset.tab; update(); };
    });
    const qtyInput = document.getElementById('qty-input');
    qtyInput.oninput = (e) => {
      state.qty = Math.max(1, parseInt(e.target.value || '0', 10));
      update();
    };
    document.querySelectorAll('[data-qty]').forEach(el => {
      el.onclick = () => {
        state.qty = Math.max(1, state.qty + parseInt(el.dataset.qty, 10));
        update();
      };
    });
    document.querySelectorAll('[data-preset]').forEach(el => {
      el.onclick = () => {
        const p = el.dataset.preset;
        const live = PriceEngine.getLivePrice(market);
        const price = state.side === 'yes' ? live.yes : live.no;
        if (p === 'max') {
          state.qty = Math.max(1, Math.floor(Auth.profile.balance / (price + 2))); // leave room for fee
        } else if (p === 'maxsell') {
          const pos = Auth.profile.positions?.[marketId];
          state.qty = pos ? (state.side === 'yes' ? pos.yes : pos.no) : 1;
        } else {
          state.qty = parseInt(p, 10);
        }
        update();
      };
    });
    document.getElementById('submit-trade').onclick = () => submit();
  };

  const update = () => {
    document.querySelector('.modal').innerHTML = renderModal();
    wire();
  };

  const submit = async () => {
    const btn = document.getElementById('submit-trade');
    btn.disabled = true; btn.textContent = 'Submitting…';
    try {
      const live = PriceEngine.getLivePrice(market);
      const price = state.side === 'yes' ? live.yes : live.no;
      if (state.mode === 'buy') {
        const r = await Trading.buy({ marketId, side: state.side, qty: state.qty, price });
        Toast.success(`Bought ${r.qty} ${state.side.toUpperCase()} at ${r.price}¢`);
      } else {
        const r = await Trading.sell({ marketId, side: state.side, qty: state.qty, price });
        Toast.success(`Sold ${r.qty} ${state.side.toUpperCase()} at ${r.price}¢`);
      }
      closeModal();
      // Refresh balance display + cards
      const bd = document.getElementById('balance-display');
      if (bd) bd.textContent = PriceEngine.formatMoney(Auth.profile.balance);
      renderMarketCards();
    } catch (e) {
      Toast.error(e.message);
      btn.disabled = false;
    }
  };

  showModal(renderModal(), 'trade-modal');
  wire();
}

// ─────────── Profile view ───────────
function renderProfileView(profile, isMe) {
  const pc = document.getElementById('page-content');
  if (!profile) {
    pc.innerHTML = `<div class="page"><div class="empty-state"><h3>User not found</h3></div></div>`;
    return;
  }
  const stats = profile.stats || { trades: 0, won: 0, lost: 0, profitCents: 0 };
  const positionEntries = Object.entries(profile.positions || {});

  pc.innerHTML = `
    <div class="page">
      ${!isMe ? `<button class="btn btn-ghost" id="back-btn" style="margin-bottom:8px;">← Back</button>` : ''}
      <div class="profile-hero">
        <div class="avatar">
          ${profile.photoURL ? `<img src="${profile.photoURL}" alt="" />` : (profile.username || '?')[0].toUpperCase()}
        </div>
        <div class="info">
          <div class="uname">@${profile.username || '???'}</div>
          <div class="meta">${profile.displayName || ''} ${isMe ? '· that\'s you' : ''}</div>
        </div>
        ${isMe ? '' : `<button class="btn btn-outline" id="copy-profile">Copy link</button>`}
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="label">Balance</div>
          <div class="value">${PriceEngine.formatMoney(profile.balance)}</div>
        </div>
        <div class="stat-card">
          <div class="label">Total P/L</div>
          <div class="value" style="color:${stats.profitCents >= 0 ? 'var(--yes)' : 'var(--no)'};">
            ${stats.profitCents >= 0 ? '+' : ''}${PriceEngine.formatMoney(stats.profitCents)}
          </div>
        </div>
        <div class="stat-card">
          <div class="label">Trades</div>
          <div class="value">${stats.trades || 0}</div>
        </div>
        <div class="stat-card">
          <div class="label">Win Rate</div>
          <div class="value">${stats.trades > 0 ? Math.round((stats.won / Math.max(stats.won + stats.lost, 1)) * 100) : 0}%</div>
        </div>
      </div>

      <h3 class="section-title">Open Positions</h3>
      ${positionEntries.length === 0
        ? `<div class="empty-state"><h3>No positions yet</h3>${isMe ? 'Head to <a href="#" data-go="markets" style="color:var(--accent);">Markets</a> to place a bet.' : ''}</div>`
        : `<div class="pos-table">
            <div class="pos-row header">
              <div>Market</div>
              <div>Side</div>
              <div class="mono" style="text-align:right;">Qty</div>
              <div class="mono col-hide-mobile" style="text-align:right;">Avg</div>
              <div class="mono col-hide-mobile" style="text-align:right;">Now</div>
              <div class="mono col-hide-mobile" style="text-align:right;">P/L</div>
            </div>
            ${positionEntries.flatMap(([id, p]) => renderPositionRows(id, p, isMe)).join('')}
          </div>`
      }
    </div>
  `;

  if (!isMe) {
    document.getElementById('back-btn').onclick = () => {
      State.view = 'leaderboard'; State.viewedUser = null; render();
    };
    const copyBtn = document.getElementById('copy-profile');
    if (copyBtn) copyBtn.onclick = () => {
      navigator.clipboard.writeText(window.location.origin + window.location.pathname + '#u/' + profile.username);
      Toast.success('Link copied');
    };
  }
  document.querySelectorAll('[data-go]').forEach(el => {
    el.onclick = (e) => { e.preventDefault(); State.view = el.dataset.go; render(); };
  });
  document.querySelectorAll('.pos-row[data-market]').forEach(row => {
    row.onclick = () => {
      if (!isMe) return;
      const marketId = row.dataset.market;
      const side = row.dataset.side;
      openTradeModal(marketId, side, 'sell');
    };
  });
}

function renderPositionRows(marketId, p, isMe) {
  const market = MARKET_CATALOG.find(m => m.id === marketId);
  const title = market?.title || p.marketTitle || marketId;
  const live = market ? PriceEngine.getLivePrice(market) : { yes: 0, no: 0 };
  const rows = [];
  if (p.yes > 0) {
    const pnl = (live.yes - Math.round(p.avgYes)) * p.yes;
    rows.push(`
      <div class="pos-row" data-market="${marketId}" data-side="yes">
        <div>${escapeHTML(title)}</div>
        <div><span class="side yes">YES</span></div>
        <div class="mono" style="text-align:right;">${p.yes}</div>
        <div class="mono col-hide-mobile" style="text-align:right;">${Math.round(p.avgYes)}¢</div>
        <div class="mono col-hide-mobile" style="text-align:right;">${live.yes}¢</div>
        <div class="mono col-hide-mobile" style="text-align:right;color:${pnl >= 0 ? 'var(--yes)' : 'var(--no)'};">${pnl >= 0 ? '+' : ''}${PriceEngine.formatMoney(pnl)}</div>
      </div>
    `);
  }
  if (p.no > 0) {
    const pnl = (live.no - Math.round(p.avgNo)) * p.no;
    rows.push(`
      <div class="pos-row" data-market="${marketId}" data-side="no">
        <div>${escapeHTML(title)}</div>
        <div><span class="side no">NO</span></div>
        <div class="mono" style="text-align:right;">${p.no}</div>
        <div class="mono col-hide-mobile" style="text-align:right;">${Math.round(p.avgNo)}¢</div>
        <div class="mono col-hide-mobile" style="text-align:right;">${live.no}¢</div>
        <div class="mono col-hide-mobile" style="text-align:right;color:${pnl >= 0 ? 'var(--yes)' : 'var(--no)'};">${pnl >= 0 ? '+' : ''}${PriceEngine.formatMoney(pnl)}</div>
      </div>
    `);
  }
  return rows;
}

// ─────────── Leaderboard view ───────────
async function renderLeaderboardView() {
  const pc = document.getElementById('page-content');
  pc.innerHTML = `
    <div class="page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Leaderboard</h1>
          <p class="page-subtitle">Top traders by balance · search any username to see their profile</p>
        </div>
      </div>
      <div class="search-users search-input" style="max-width:480px;">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="7" cy="7" r="5"/><path d="m13 13-3-3"/></svg>
        <input id="user-search" placeholder="Search any username…" />
      </div>
      <div id="search-results"></div>
      <div id="lb-content"><div class="empty-state"><h3>Loading…</h3></div></div>
    </div>
  `;

  // Search wiring
  let searchTimer = null;
  document.getElementById('user-search').oninput = (e) => {
    const q = e.target.value.trim();
    clearTimeout(searchTimer);
    if (!q) {
      document.getElementById('search-results').innerHTML = '';
      return;
    }
    searchTimer = setTimeout(async () => {
      const results = await Auth.searchUsernames(q, 8);
      renderSearchResults(results);
    }, 250);
  };

  // Top 50 leaderboard
  const top = await Auth.getLeaderboard(50);
  const myIndex = top.findIndex(p => p.uid === Auth.current.uid);
  document.getElementById('lb-content').innerHTML = `
    <div class="lb-list">
      <div class="lb-row header">
        <div>Rank</div>
        <div>Trader</div>
        <div class="col-hide-mobile">Balance</div>
        <div class="col-hide-mobile">Total P/L</div>
        <div class="col-hide-mobile">Trades</div>
      </div>
      ${top.map((p, i) => renderLbRow(p, i + 1)).join('')}
    </div>
    ${myIndex === -1 ? `<p style="margin-top:14px;color:var(--text-tertiary);font-size:13px;">You're outside the top 50. Keep trading!</p>` : ''}
  `;
  wireLbRows();
}

function renderLbRow(p, rank) {
  const stats = p.stats || { profitCents: 0, trades: 0 };
  const isMe = p.uid === Auth.current.uid;
  const rankClass = rank === 1 ? 'top1' : rank === 2 ? 'top2' : rank === 3 ? 'top3' : '';
  const profitColor = (stats.profitCents || 0) >= 0 ? 'var(--yes)' : 'var(--no)';
  return `
    <div class="lb-row ${isMe ? 'is-me' : ''}" data-username="${p.username || ''}">
      <div class="lb-rank ${rankClass}">#${rank}</div>
      <div class="lb-user">
        <div class="avatar-sm">${p.photoURL ? `<img src="${p.photoURL}"/>` : (p.username || '?')[0].toUpperCase()}</div>
        <div>
          <div style="font-weight:600;">@${p.username}</div>
          <div style="font-size:11px;color:var(--text-tertiary);font-family:var(--font-mono);">${p.displayName || ''}</div>
        </div>
      </div>
      <div class="lb-bal col-hide-mobile">${PriceEngine.formatMoney(p.balance)}</div>
      <div class="lb-stats col-hide-mobile" style="color:${profitColor};">${(stats.profitCents || 0) >= 0 ? '+' : ''}${PriceEngine.formatMoney(stats.profitCents || 0)}</div>
      <div class="lb-stats col-hide-mobile">${stats.trades || 0}</div>
    </div>
  `;
}

function renderSearchResults(users) {
  const host = document.getElementById('search-results');
  if (users.length === 0) {
    host.innerHTML = `<div style="padding:8px 16px;color:var(--text-tertiary);font-size:13px;">No matches.</div>`;
    return;
  }
  host.innerHTML = `
    <div class="lb-list" style="margin-bottom:16px;">
      ${users.map((p, i) => renderLbRow(p, '·')).join('')}
    </div>
  `;
  wireLbRows();
}

function wireLbRows() {
  document.querySelectorAll('.lb-row[data-username]').forEach(row => {
    const u = row.dataset.username;
    if (!u) return;
    row.onclick = async () => {
      const profile = await Auth.findByUsername(u);
      if (!profile) { Toast.error('User not found'); return; }
      State.viewedUser = profile;
      State.view = 'userView';
      render();
    };
  });
}

// ─────────── Modal helpers ───────────
function showModal(html, extraClass = '') {
  closeModal();
  const host = document.getElementById('modal-host');
  host.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal ${extraClass}" style="position:relative;">${html}</div>
    </div>
  `;
  document.getElementById('modal-backdrop').onclick = (e) => {
    if (e.target.id === 'modal-backdrop') closeModal();
  };
}
function closeModal() {
  document.getElementById('modal-host').innerHTML = '';
}
window.closeModal = closeModal;
window.showModal = showModal;

// ─────────── Utilities ───────────
function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]);
}

// ─────────── Boot ───────────
window.addEventListener('DOMContentLoaded', () => {
  if (!window.FIREBASE_CONFIGURED) {
    document.getElementById('app-root').innerHTML = `
      <div style="padding:40px;max-width:600px;margin:80px auto;text-align:center;">
        <h1 class="display" style="font-size:32px;margin-bottom:12px;">Firebase not configured</h1>
        <p style="color:var(--text-secondary);margin-bottom:20px;">Open <code style="background:var(--bg-elevated);padding:2px 6px;border-radius:4px;font-family:var(--font-mono);">js/firebase-config.js</code> and paste in your Firebase project config. See README for full setup.</p>
        <a class="btn btn-primary" href="index.html">← Back to home</a>
      </div>
    `;
    return;
  }

  // URL hash routing: #u/<username>
  const hashMatch = window.location.hash.match(/^#u\/(.+)$/);

  Auth.onChange(async () => {
    if (!Auth.current) {
      window.location.href = 'index.html';
      return;
    }
    if (!Auth.profile) return;
    // Auto-resolve any markets that ended while user was away
    if (Auth.profile.username) {
      Trading.resolvePendingPositions().catch(console.error);
    }
    // Handle deep-link to user profile
    if (hashMatch && Auth.profile.username) {
      const username = decodeURIComponent(hashMatch[1]);
      const p = await Auth.findByUsername(username);
      if (p) { State.viewedUser = p; State.view = 'userView'; }
      window.location.hash = ''; // clear so refresh goes home
    }
    render();
  });
});
