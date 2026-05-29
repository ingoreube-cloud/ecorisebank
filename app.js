const ADMIN = {
  username: 'admin@ebank.local',
  pin: 'admin2026',
};

const accounts = [
  {
    owner: 'Ingo Franc',
    username: 'ingofranc@gmail.com',
    pin: 'franc123',
    movements: [250, -120, -50, 980, -520, 600, -30, 780],
    movementDates: [],
    interestRate: 1.2,
    locale: 'fr-FR',
    currency: 'EUR',
    notifications: { email: true, sms: false },
    beneficiaries: [],
    accountProducts: [
      { name: 'Compte courant', status: 'Actif' },
      { name: 'Livret épargne', status: 'Actif' },
    ],
    savings: [
      { name: 'Livret A', balance: 1200 },
      { name: 'Plan épargne', balance: 5400 },
    ],
    investments: [
      { product: 'Actions', amount: 200, date: '2026-05-10' },
    ],
    supportRequests: [
      { subject: 'Bloqué sur transfert', message: 'Impossible de finaliser le virement.', status: 'Ouvert', date: '2026-05-28' },
    ],
  },
  {
    owner: 'Marie Dubois',
    username: 'md',
    pin: '2222',
    movements: [500, 340, -300, -20, -460, 200, 190, 1000],
    movementDates: [],
    interestRate: 1.5,
    locale: 'fr-FR',
    currency: 'EUR',
    notifications: { email: true, sms: false },
    beneficiaries: [],
    accountProducts: [
      { name: 'Compte courant', status: 'Actif' },
      { name: 'Compte joint', status: 'Actif' },
    ],
    savings: [
      { name: 'Livret A', balance: 900 },
    ],
    investments: [
      { product: 'Fonds', amount: 120, date: '2026-05-26' },
    ],
    supportRequests: [],
  },
];

const labelWelcome = document.getElementById('welcomeMessage');
const labelDate = document.getElementById('currentDate');
const labelBalance = document.getElementById('balance');
const labelIncome = document.getElementById('income');
const labelOutcome = document.getElementById('outcome');
const labelInterest = document.getElementById('interest');
const containerDashboard = document.getElementById('dashboard');
const containerLogin = document.getElementById('loginSection');
const containerMovements = document.getElementById('movements');
const statementFooter = document.getElementById('statementFooter');
const spendingChart = document.getElementById('spendingChart');

const btnLogout = document.getElementById('btnLogout');
const btnSort = document.getElementById('btnSort');
const btnMenu = document.getElementById('btnMenu');
const btnCloseSidebar = document.getElementById('btnCloseSidebar');
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebarOverlay');
const filterButtons = document.querySelectorAll('.btn--filter');

const loginForm = document.getElementById('loginForm');
const inputUsername = document.getElementById('inputUsername');
const inputPin = document.getElementById('inputPin');
const loginTab = document.getElementById('loginTab');
const signupTab = document.getElementById('signupTab');
const signupForm = document.getElementById('signupForm');
const signupName = document.getElementById('signupName');
const signupUsername = document.getElementById('signupUsername');
const signupPin = document.getElementById('signupPin');

const transferForm = document.getElementById('transferForm');
const transferName = document.getElementById('transferName');
const transferAccountNumber = document.getElementById('transferAccountNumber');
const transferBic = document.getElementById('transferBic');
const transferReason = document.getElementById('transferReason');
const transferAmount = document.getElementById('transferAmount');

const loanForm = document.getElementById('loanForm');
const loanAmount = document.getElementById('loanAmount');

const closeForm = document.getElementById('closeForm');
const closeUsername = document.getElementById('closeUsername');
const closePin = document.getElementById('closePin');

const serviceTabs = document.querySelectorAll('.service-tab');
const servicePanels = document.querySelectorAll('.service-panel');
const profileForm = document.getElementById('profileForm');
const serviceName = document.getElementById('serviceName');
const servicePin = document.getElementById('servicePin');
const notificationsForm = document.getElementById('notificationsForm');
const notifyEmail = document.getElementById('notifyEmail');
const notifySms = document.getElementById('notifySms');
const beneficiaryList = document.getElementById('beneficiaryList');
const addBeneficiaryForm = document.getElementById('addBeneficiaryForm');
const beneficiaryName = document.getElementById('beneficiaryName');
const beneficiaryEmail = document.getElementById('beneficiaryEmail');
const beneficiaryAccount = document.getElementById('beneficiaryAccount');
const beneficiaryBic = document.getElementById('beneficiaryBic');
const supportForm = document.getElementById('supportForm');
const supportSubject = document.getElementById('supportSubject');
const supportMessage = document.getElementById('supportMessage');

const accountTabs = document.querySelectorAll('.account-tab');
const accountPanels = document.querySelectorAll('.account-panel');
const accountProductList = document.getElementById('accountProductList');
const savingsList = document.getElementById('savingsList');
const newProductForm = document.getElementById('newProductForm');
const newProductName = document.getElementById('newProductName');
const newProductType = document.getElementById('newProductType');
const closeProductForm = document.getElementById('closeProductForm');
const closeProductName = document.getElementById('closeProductName');

const investmentTabs = document.querySelectorAll('.investment-tab');
const investmentPanels = document.querySelectorAll('.investment-panel');
const investmentList = document.getElementById('investmentList');
const investForm = document.getElementById('investForm');
const investProduct = document.getElementById('investProduct');
const investAmount = document.getElementById('investAmount');

const supportTabs = document.querySelectorAll('.support-tab');
const supportPanels = document.querySelectorAll('.support-panel');
const ticketList = document.getElementById('ticketList');
const ticketForm = document.getElementById('ticketForm');
const ticketSubject = document.getElementById('ticketSubject');
const ticketMessage = document.getElementById('ticketMessage');

const containerAdmin = document.getElementById('adminPanel');
const adminUserList = document.getElementById('adminUserList');
const adminEditForm = document.getElementById('adminEditForm');
const adminSelectUser = document.getElementById('adminSelectUser');
const adminEditName = document.getElementById('adminEditName');
const adminEditBalance = document.getElementById('adminEditBalance');
const adminCurrentBalance = document.getElementById('adminCurrentBalance');

let currentAccount = null;
let isAdminSession = false;
let sorted = false;
let filter = 'all';

const formatCurrency = (value, locale = 'fr-FR', currency = 'EUR') =>
  new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(value);

const MIN_HISTORY_DAYS = 60;
const MIN_GAP_HOURS = 6;
const MAX_GAP_DAYS = 10;

/** Fenêtre autorisée : entre 4 et 2 mois en arrière (aucune opération sur les 2 derniers mois). */
const getHistoryBounds = () => {
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  const minAgeMs = MIN_HISTORY_DAYS * dayMs;
  return {
    earliest: now - minAgeMs * 2,
    latest: now - minAgeMs,
  };
};

const jitterClock = (baseMs, index) => {
  const d = new Date(baseMs);
  const hours = 7 + ((index * 5 + Math.floor(Math.random() * 7)) % 14);
  const minutes = (index * 13 + Math.floor(Math.random() * 47)) % 60;
  d.setHours(hours, minutes, Math.floor(Math.random() * 59), Math.floor(Math.random() * 900));
  return d;
};

const clampMovementDate = (timeMs, index = 0) => {
  const { earliest, latest } = getHistoryBounds();
  const clamped = Math.min(latest, Math.max(earliest, timeMs));
  return jitterClock(clamped, index);
};

const formatMovementTime = (date, locale) =>
  new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);

const formatMovementDate = (date, locale) => {
  const calcDaysPassed = (date1, date2) =>
    Math.round(Math.abs(date2 - date1) / (1000 * 60 * 60 * 24));

  const daysPassed = calcDaysPassed(new Date(), date);
  let dayLabel;
  if (daysPassed === 0) dayLabel = 'Aujourd’hui';
  else if (daysPassed === 1) dayLabel = 'Hier';
  else if (daysPassed <= 7) dayLabel = `Il y a ${daysPassed} jours`;
  else {
    dayLabel = new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date);
  }

  return `${dayLabel} · ${formatMovementTime(date, locale)}`;
};

const ensureMovementDatesLength = account => {
  if (!account.movementDates) account.movementDates = [];
  while (account.movementDates.length < account.movements.length) {
    account.movementDates.push('');
  }
  if (account.movementDates.length > account.movements.length) {
    account.movementDates.length = account.movements.length;
  }
};

const historySpanMs = account => {
  if (account.movementDates.length < 2) return 0;
  const times = account.movementDates.map(d => new Date(d).getTime());
  return Math.max(...times) - Math.min(...times);
};

const getMinGapMs = () => MIN_GAP_HOURS * 60 * 60 * 1000;
const getMinSpanMs = () => MIN_HISTORY_DAYS * 24 * 60 * 60 * 1000;

/** Avance la date en respectant les écarts jour/heure habituels. */
const advanceMovementCursor = previousMs => {
  const minGapMs = getMinGapMs();
  const dayJump = 2 + Math.floor(Math.random() * MAX_GAP_DAYS);
  const hourJump = 1 + Math.floor(Math.random() * 9);
  const next =
    previousMs + dayJump * 24 * 60 * 60 * 1000 + hourJump * 60 * 60 * 1000;
  return Math.max(next, previousMs + minGapMs);
};

const movementDatesOutOfNorm = account => {
  const { earliest, latest } = getHistoryBounds();
  return account.movementDates.some(d => {
    const t = new Date(d).getTime();
    return Number.isNaN(t) || t < earliest || t > latest;
  });
};

/** Date pour une nouvelle opération : après la dernière, dans la fenêtre (> 2 mois), même norme. */
const assignDateToNewMovement = account => {
  const idx = account.movements.length - 1;
  if (idx < 0) return;

  ensureMovementDatesLength(account);
  const { earliest, latest } = getHistoryBounds();
  const minGapMs = getMinGapMs();

  const previousTimes = account.movementDates
    .slice(0, idx)
    .map(d => new Date(d).getTime())
    .filter(t => !Number.isNaN(t));

  const lastTime = previousTimes.length ? Math.max(...previousTimes) : earliest;
  const candidate = advanceMovementCursor(lastTime);
  let nextDate;

  if (candidate <= latest) {
    nextDate = clampMovementDate(candidate, idx);
  } else {
    const d = jitterClock(latest, idx);
    if (previousTimes.length) {
      const prevMs = Math.max(...previousTimes);
      if (d.getTime() - prevMs < minGapMs) {
        d.setTime(Math.min(latest, prevMs + minGapMs));
      }
      if (d.getHours() === new Date(prevMs).getHours()) {
        d.setHours((d.getHours() + 6) % 24);
        d.setMinutes((d.getMinutes() + 23) % 60);
      }
    }
    nextDate = clampMovementDate(d.getTime(), idx);
  }

  account.movementDates[idx] = nextDate.toISOString();

  if (
    movementDatesOutOfNorm(account) ||
    (account.movements.length > 1 && historySpanMs(account) < getMinSpanMs())
  ) {
    regularizeMovementHistory(account);
  }
};

/** Étale les opérations sur ≥ 2 mois, toutes datées d’au moins 2 mois (aucune opération récente). */
const regularizeMovementHistory = account => {
  const count = account.movements.length;
  ensureMovementDatesLength(account);

  if (count === 0) {
    account.movementDates = [];
    return;
  }

  const { earliest, latest } = getHistoryBounds();
  const minSpanMs = getMinSpanMs();
  const minGapMs = getMinGapMs();
  const dates = [];
  let cursor = earliest;

  for (let i = 0; i < count; i++) {
    if (i > 0) {
      cursor = advanceMovementCursor(dates[i - 1].getTime());
    }

    const slotLatest = latest - (count - 1 - i) * minGapMs;
    if (cursor > slotLatest) {
      cursor = slotLatest - Math.floor(Math.random() * 4) * 60 * 60 * 1000;
    }

    dates.push(clampMovementDate(cursor, i));
    cursor = dates[i].getTime();
  }

  if (count > 1 && dates[count - 1].getTime() - dates[0].getTime() < minSpanMs) {
    const start = earliest;
    const step = minSpanMs / (count - 1);
    for (let i = 0; i < count; i++) {
      const t = Math.min(latest - (count - 1 - i) * minGapMs, start + step * i);
      dates[i] = clampMovementDate(t, i);
    }
  }

  if (count === 1) {
    dates[0] = clampMovementDate((earliest + latest) / 2, 0);
  }

  account.movementDates = dates.map(d => d.toISOString());
};

const updateActiveFilter = type => {
  filterButtons.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === type);
  });
};

const RELEVE_LABEL_IN = 'Régularisation relevé — entrée';
const RELEVE_LABEL_OUT = 'Régularisation relevé — sortie';

const isAdminAdjustmentLabel = label =>
  label.startsWith('Régularisation relevé') ||
  label === 'Régularisation — entrée' ||
  label === 'Régularisation — sortie';

const buildStatementLines = account => {
  ensureMovementDatesLength(account);
  ensureMovementLabels(account);

  return account.movements
    .map((amount, index) => ({
      amount,
      index,
      date: new Date(account.movementDates[index]),
      type: amount > 0 ? 'deposit' : 'withdrawal',
      label: account.movementLabels[index]?.trim() || '',
    }))
    .sort((a, b) => a.date - b.date || a.index - b.index);
};

const displayMovements = (account, sort = false, filterType = 'all') => {
  containerMovements.innerHTML = '';

  let lines = buildStatementLines(account).filter(
    line => filterType === 'all' || line.type === filterType
  );

  let running = 0;
  const chronological = buildStatementLines(account);
  const balanceByIndex = new Map();
  chronological.forEach(line => {
    running = roundAmount(running + line.amount);
    balanceByIndex.set(line.index, running);
  });

  if (sort) {
    lines = lines.slice().sort((a, b) => a.amount - b.amount);
  }

  if (lines.length === 0) {
    containerMovements.innerHTML = '<p class="empty-state">Aucune opération disponible.</p>';
    statementFooter.classList.add('hidden');
    spendingChart.innerHTML = '';
    return;
  }

  lines.forEach((line, i) => {
    const defaultLabel = line.type === 'deposit' ? 'Reçu' : 'Dépense';
    const operationLabel = line.label || defaultLabel;
    const balanceAfter = balanceByIndex.get(line.index);
    const balanceHtml =
      !sort && balanceAfter !== undefined
        ? `<p class="movement-balance">Solde : ${formatCurrency(balanceAfter, account.locale, account.currency)}</p>`
        : '';

    const html = `
      <div class="movement movement--${line.type}">
        <div>
          <span>#${i + 1} ${operationLabel}</span>
          <p>${formatCurrency(line.amount, account.locale, account.currency)}</p>
        </div>
        <div class="movement-meta">
          <p class="movement-datetime">${formatMovementDate(line.date, account.locale)}</p>
          ${balanceHtml}
          <span>${line.type === 'deposit' ? '+' : '-'}</span>
        </div>
      </div>
    `;
    containerMovements.insertAdjacentHTML('beforeend', html);
  });

  renderStatementFooter(account);
  renderSpendingChart(account);
};

const renderStatementFooter = account => {
  if (!statementFooter) return;

  const lines = buildStatementLines(account);
  if (!lines.length) {
    statementFooter.classList.add('hidden');
    return;
  }

  const totalIn = roundAmount(
    account.movements.filter(mov => mov > 0).reduce((sum, mov) => sum + mov, 0)
  );
  const totalOut = roundAmount(
    account.movements.filter(mov => mov < 0).reduce((sum, mov) => sum + mov, 0)
  );
  const statementBalance = getAccountBalance(account);
  const coherent = roundAmount(totalIn + totalOut) === roundAmount(statementBalance);

  statementFooter.classList.remove('hidden');
  statementFooter.innerHTML = `
    <div class="statement-footer__row">
      <span>Total entrées</span>
      <strong>${formatCurrency(totalIn, account.locale, account.currency)}</strong>
    </div>
    <div class="statement-footer__row">
      <span>Total sorties</span>
      <strong>${formatCurrency(totalOut, account.locale, account.currency)}</strong>
    </div>
    <div class="statement-footer__row statement-footer__row--total">
      <span>Solde du relevé</span>
      <strong>${formatCurrency(statementBalance, account.locale, account.currency)}</strong>
    </div>
    <p class="statement-footer__note ${coherent ? 'statement-footer__note--ok' : 'statement-footer__note--warn'}">
      ${
        coherent
          ? 'Le relevé est cohérent avec le solde affiché (entrées + sorties).'
          : 'Écart détecté — le relevé va être resynchronisé à la prochaine mise à jour.'
      }
    </p>
  `;
};

const getAccountBalance = account =>
  account.movements.reduce((acc, mov) => acc + mov, 0);

const roundAmount = value => Math.round(Number(value) * 100) / 100;

const ensureMovementLabels = account => {
  if (!account.movementLabels) {
    account.movementLabels = account.movements.map(() => '');
  }
  while (account.movementLabels.length < account.movements.length) {
    account.movementLabels.push('');
  }
  if (account.movementLabels.length > account.movements.length) {
    account.movementLabels.length = account.movements.length;
  }
};

const pushMovement = (account, amount, label = '') => {
  account.movements.push(amount);
  ensureMovementLabels(account);
  account.movementLabels.push(label);
  assignDateToNewMovement(account);
};

const stripAdminAdjustments = account => {
  ensureMovementLabels(account);
  ensureMovementDatesLength(account);

  const movements = [];
  const movementDates = [];
  const movementLabels = [];

  account.movements.forEach((amount, i) => {
    const label = account.movementLabels[i] || '';
    if (isAdminAdjustmentLabel(label)) return;
    movements.push(amount);
    movementDates.push(account.movementDates[i]);
    movementLabels.push(label);
  });

  account.movements = movements;
  account.movementDates = movementDates;
  account.movementLabels = movementLabels;
};

const fixStatementRounding = (account, targetBalance) => {
  const target = roundAmount(targetBalance);
  const drift = roundAmount(target - getAccountBalance(account));
  if (drift === 0 || account.movements.length === 0) return;

  const idx = account.movements.length - 1;
  account.movements[idx] = roundAmount(account.movements[idx] + drift);
};

/** Met à jour le relevé (historique) pour qu’il reflète exactement le solde cible. */
const syncStatementToBalance = (account, targetBalance) => {
  const target = roundAmount(targetBalance);
  if (!Number.isFinite(target)) return { changed: false, diff: 0 };

  stripAdminAdjustments(account);

  let diff = roundAmount(target - getAccountBalance(account));
  if (diff === 0) {
    account.statementBalance = target;
    regularizeMovementHistory(account);
    return { changed: false, diff: 0 };
  }

  const label = diff > 0 ? RELEVE_LABEL_IN : RELEVE_LABEL_OUT;
  pushMovement(account, diff, label);
  fixStatementRounding(account, target);
  account.statementBalance = roundAmount(getAccountBalance(account));

  diff = roundAmount(target - account.statementBalance);
  return { changed: true, diff };
};

const setAccountBalance = (account, targetBalance) =>
  syncStatementToBalance(account, targetBalance);

const calcDisplayBalance = account => {
  account.balance = getAccountBalance(account);
  labelBalance.textContent = formatCurrency(account.balance, account.locale, account.currency);
};

const calcDisplaySummary = account => {
  const incomes = account.movements
    .filter(mov => mov > 0)
    .reduce((sum, mov) => sum + mov, 0);
  const outcomes = account.movements
    .filter(mov => mov < 0)
    .reduce((sum, mov) => sum + mov, 0);
  const interest = account.movements
    .filter(mov => mov > 0)
    .map(deposit => (deposit * account.interestRate) / 100)
    .filter(int => int >= 1)
    .reduce((sum, int) => sum + int, 0);

  labelIncome.textContent = formatCurrency(incomes, account.locale, account.currency);
  labelOutcome.textContent = formatCurrency(Math.abs(outcomes), account.locale, account.currency);
  labelInterest.textContent = formatCurrency(interest, account.locale, account.currency);
};

const ensureStatementCoherent = account => {
  const target = account.statementBalance ?? getAccountBalance(account);
  const current = getAccountBalance(account);
  if (roundAmount(target) !== roundAmount(current)) {
    syncStatementToBalance(account, current);
    account.statementBalance = roundAmount(getAccountBalance(account));
  }
};

const updateUI = account => {
  ensureStatementCoherent(account);
  displayMovements(account, sorted, filter);
  calcDisplayBalance(account);
  calcDisplaySummary(account);
  account.statementBalance = roundAmount(getAccountBalance(account));
};

const activateServicePanel = panelKey => {
  serviceTabs.forEach(tab => {
    tab.classList.toggle('active', tab.dataset.panel === panelKey);
  });
  const panelId = `service${panelKey.charAt(0).toUpperCase() + panelKey.slice(1)}`;
  servicePanels.forEach(panel => {
    panel.classList.toggle('active', panel.id === panelId);
  });
};

const displayServices = () => {
  if (!currentAccount) return;
  activateServicePanel('profile');
  updateServiceForms(currentAccount);
};

const renderBeneficiaries = account => {
  beneficiaryList.innerHTML = '';
  if (!account.beneficiaries.length) {
    beneficiaryList.innerHTML = '<li class="empty-state">Aucun bénéficiaire enregistré.</li>';
    return;
  }

  account.beneficiaries.forEach((benef, index) => {
    const item = document.createElement('li');
    item.className = 'beneficiary-item';
    item.innerHTML = `
      <div>
        <strong>${benef.name}</strong>
        <p>${benef.email}</p>
        <small>${benef.account} • ${benef.bic}</small>
      </div>
      <button type="button" class="btn btn--danger btn--small" data-index="${index}">Supprimer</button>
    `;
    beneficiaryList.appendChild(item);
  });
};

const updateServiceForms = account => {
  serviceName.value = account.owner;
  servicePin.value = '';
  notifyEmail.checked = account.notifications?.email ?? true;
  notifySms.checked = account.notifications?.sms ?? false;
  renderBeneficiaries(account);
};

const activateTab = (tabs, panels, panelKey, prefix) => {
  tabs.forEach(tab => {
    tab.classList.toggle('active', tab.dataset.panel === panelKey);
  });
  const panelId = `${prefix}${panelKey.charAt(0).toUpperCase() + panelKey.slice(1)}`;
  panels.forEach(panel => {
    panel.classList.toggle('active', panel.id === panelId);
  });
};

const renderAccountProducts = account => {
  accountProductList.innerHTML = account.accountProducts
    .map(product => `<li>${product.name} • ${product.status}</li>`)
    .join('') || '<li class="empty-state">Aucun produit actif.</li>';
};

const renderSavings = account => {
  savingsList.innerHTML = account.savings
    .map(item => `<li>${item.name} • ${formatCurrency(item.balance, account.locale, account.currency)}</li>`)
    .join('') || '<li class="empty-state">Aucun produit d’épargne.</li>';
};

const renderInvestments = account => {
  investmentList.innerHTML = account.investments.length
    ? account.investments
        .map(inv => `<li>${inv.product} • ${formatCurrency(inv.amount, account.locale, account.currency)} • ${inv.date}</li>`)
        .join('')
    : '<li class="empty-state">Aucun investissement en portefeuille.</li>';
};

const renderTickets = account => {
  ticketList.innerHTML = account.supportRequests.length
    ? account.supportRequests
        .map(ticket => `<li><strong>${ticket.subject}</strong><p>${ticket.message}</p><small>${ticket.status} • ${ticket.date}</small></li>`)
        .join('')
    : '<li class="empty-state">Aucun ticket en cours.</li>';
};

const displayAccounts = account => {
  activateTab(accountTabs, accountPanels, 'summary', 'account');
  renderAccountProducts(account);
  renderSavings(account);
};

const displayInvestments = account => {
  activateTab(investmentTabs, investmentPanels, 'portfolio', 'investment');
  renderInvestments(account);
};

const displaySupportPage = account => {
  activateTab(supportTabs, supportPanels, 'faq', 'support');
  renderTickets(account);
};

// Show only the requested view. Each view maps to one or more selectors
const viewsMap = {
  dashboard: ['#dashboard'],
  transfer: ['#pageTransfer'],
  loan: ['#pageLoan'],
  cards: ['#pageCards'],
  services: ['#pageServices'],
  accounts: ['#pageAccounts'],
  investments: ['#pageInvestment'],
  support: ['#pageSupport'],
};

const hideAllViews = () => {
  // hide all known view elements
  Object.values(viewsMap).flat().forEach(sel => {
    document.querySelectorAll(sel).forEach(el => el.classList.add('hidden'));
  });
};

const showView = view => {
  hideAllViews();
  const selectors = viewsMap[view] || viewsMap.dashboard;
  selectors.forEach(sel => document.querySelectorAll(sel).forEach(el => el.classList.remove('hidden')));
  // update page state when shown
  if (view === 'services' && currentAccount) displayServices();
  if (view === 'accounts' && currentAccount) displayAccounts(currentAccount);
  if (view === 'investments' && currentAccount) displayInvestments(currentAccount);
  if (view === 'support' && currentAccount) displaySupportPage(currentAccount);
  // ensure the movements container is refreshed when showing dashboard
  if (view === 'dashboard' && currentAccount) updateUI(currentAccount);
  // update hash so view persists across reloads
  try {
    history.replaceState(null, '', `#${view}`);
  } catch (e) {}
  closeSidebar();
};

// --- Session persistence (localStorage) ---
const SESSION_KEY = 'ebank_session_v1';

const saveSession = (username, pin, role = 'user') => {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ username, pin, role }));
  } catch (e) {
    console.warn('Could not save session', e);
  }
};

const isAdminLogin = (username, pin) =>
  username === ADMIN.username && String(pin) === String(ADMIN.pin);

const fillAdminEditForm = username => {
  const account = accounts.find(acc => acc.username === username);
  if (!account) {
    adminEditName.value = '';
    adminEditBalance.value = '';
    adminCurrentBalance.textContent = 'Solde actuel : —';
    return;
  }
  const balance = getAccountBalance(account);
  adminEditName.value = account.owner;
  adminEditBalance.value = balance.toFixed(2);
  adminCurrentBalance.textContent = `Solde actuel : ${formatCurrency(balance, account.locale, account.currency)}`;
};

const renderAdminUserList = () => {
  adminUserList.innerHTML = '';
  adminSelectUser.innerHTML = '<option value="">— Choisir un compte —</option>';

  accounts.forEach(account => {
    const balance = getAccountBalance(account);
    const li = document.createElement('li');
    li.dataset.username = account.username;
    li.innerHTML = `
      <strong>${account.owner}</strong>
      <span>${account.username} • ${formatCurrency(balance, account.locale, account.currency)}</span>
    `;
    li.addEventListener('click', () => {
      adminUserList.querySelectorAll('li').forEach(item => item.classList.remove('selected'));
      li.classList.add('selected');
      adminSelectUser.value = account.username;
      fillAdminEditForm(account.username);
    });
    adminUserList.appendChild(li);

    const option = document.createElement('option');
    option.value = account.username;
    option.textContent = `${account.owner} (${account.username})`;
    adminSelectUser.appendChild(option);
  });
};

const showAdminPanel = () => {
  isAdminSession = true;
  currentAccount = null;
  hideAllViews();
  containerLogin.classList.add('hidden');
  containerDashboard.classList.add('hidden');
  containerAdmin.classList.remove('hidden');
  labelWelcome.textContent = 'Espace administrateur';
  btnMenu.classList.add('hidden');
  closeSidebar();
  renderAdminUserList();
  adminSelectUser.value = '';
  fillAdminEditForm('');
};

const hideAdminPanel = () => {
  isAdminSession = false;
  containerAdmin.classList.add('hidden');
};

const clearSession = () => {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch (e) {
    /* ignore */
  }
};

const tryAutoLogin = () => {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return false;
    const { username, pin, role } = JSON.parse(raw);
    if (role === 'admin' && isAdminLogin(username, pin)) {
      showAdminPanel();
      return true;
    }
    const acc = accounts.find(a => a.username === username && String(a.pin) === String(pin));
    if (acc) {
      currentAccount = acc;
      hideAdminPanel();
      btnMenu.classList.remove('hidden');
      containerDashboard.classList.remove('hidden');
      containerLogin.classList.add('hidden');
      labelWelcome.textContent = `Bienvenue, ${currentAccount.owner.split(' ')[0]}`;
      displayDate(currentAccount.locale);
      updateUI(currentAccount);
      return true;
    }
  } catch (e) {
    console.warn('Auto-login failed', e);
  }
  return false;
};

const logout = () => {
  containerDashboard.classList.add('hidden');
  hideAdminPanel();
  btnMenu.classList.remove('hidden');
  containerLogin.classList.remove('hidden');
  labelWelcome.textContent = 'Connectez-vous pour accéder à votre compte';
  closeSidebar();
  clearSession();
  currentAccount = null;
  isAdminSession = false;
};

const openSidebar = () => {
  sidebar.classList.remove('hidden');
  sidebar.classList.add('open');
  sidebarOverlay.classList.remove('hidden');
};

const closeSidebar = () => {
  sidebar.classList.remove('open');
  sidebarOverlay.classList.add('hidden');
  sidebar.classList.add('hidden');
};

const displayDate = (locale = 'fr-FR') => {
  const now = new Date();
  const options = { day: 'numeric', month: 'long', year: 'numeric' };
  labelDate.textContent = now.toLocaleDateString(locale, options);
};

const createAccount = (owner, username, pin) => ({
  owner,
  username,
  pin,
  movements: [0],
  movementDates: [],
  interestRate: 1.2,
  locale: 'fr-FR',
  currency: 'EUR',
  notifications: { email: true, sms: false },
  beneficiaries: [],
  accountProducts: [
    { name: 'Compte courant', status: 'Actif' },
  ],
  savings: [
    { name: 'Livret A', balance: 0 },
  ],
  investments: [],
  supportRequests: [],
});

const createUsernameFromOwner = owner =>
  owner
    .toLowerCase()
    .split(' ')
    .map(name => name[0])
    .join('');

loginTab.addEventListener('click', () => {
  loginForm.classList.remove('hidden');
  signupForm.classList.add('hidden');
  loginTab.classList.add('active');
  signupTab.classList.remove('active');
});

signupTab.addEventListener('click', () => {
  loginForm.classList.add('hidden');
  signupForm.classList.remove('hidden');
  loginTab.classList.remove('active');
  signupTab.classList.add('active');
});

loginForm.addEventListener('submit', function (e) {
  e.preventDefault();
  const username = inputUsername.value.trim().toLowerCase();
  const pin = inputPin.value;

  if (isAdminLogin(username, pin)) {
    showAdminPanel();
    saveSession(username, pin, 'admin');
    inputUsername.value = inputPin.value = '';
    inputPin.blur();
    return;
  }

  currentAccount = accounts.find(acc => acc.username === username);

  if (currentAccount?.pin === pin) {
    hideAdminPanel();
    btnMenu.classList.remove('hidden');
    containerDashboard.classList.remove('hidden');
    containerLogin.classList.add('hidden');
    labelWelcome.textContent = `Bienvenue, ${currentAccount.owner.split(' ')[0]}`;
    displayDate(currentAccount.locale);
    updateUI(currentAccount);
    saveSession(username, pin, 'user');
    inputUsername.value = inputPin.value = '';
    inputPin.blur();
  } else {
    alert('Identifiant ou mot de passe incorrect.');
  }
});

adminSelectUser.addEventListener('change', function () {
  const username = this.value;
  adminUserList.querySelectorAll('li').forEach(li => {
    li.classList.toggle('selected', li.dataset.username === username);
  });
  fillAdminEditForm(username);
});

adminEditForm.addEventListener('submit', function (e) {
  e.preventDefault();
  if (!isAdminSession) return;

  const username = adminSelectUser.value;
  const account = accounts.find(acc => acc.username === username);
  if (!account) {
    alert('Sélectionnez un compte client.');
    return;
  }

  const newName = adminEditName.value.trim();
  const newBalance = Number(adminEditBalance.value);

  if (!newName) {
    alert('Le nom affiché est requis.');
    return;
  }

  if (!Number.isFinite(newBalance)) {
    alert('Indiquez un solde valide.');
    return;
  }

  const previousBalance = getAccountBalance(account);
  account.owner = newName;
  const { changed } = syncStatementToBalance(account, newBalance);
  account.statementBalance = roundAmount(getAccountBalance(account));

  renderAdminUserList();
  adminSelectUser.value = username;
  fillAdminEditForm(username);
  adminUserList.querySelectorAll('li').forEach(li => {
    li.classList.toggle('selected', li.dataset.username === username);
  });

  if (currentAccount?.username === username) {
    updateUI(currentAccount);
  }

  const finalBalance = getAccountBalance(account);
  const totalIn = account.movements.filter(m => m > 0).reduce((s, m) => s + m, 0);
  const totalOut = account.movements.filter(m => m < 0).reduce((s, m) => s + m, 0);
  let regularisationNote = '';
  if (changed && newBalance > previousBalance) {
    regularisationNote =
      ' Une ligne « Régularisation relevé — entrée » a été ajoutée au relevé.';
  } else if (changed && newBalance < previousBalance) {
    regularisationNote =
      ' Une ligne « Régularisation relevé — sortie » a été ajoutée au relevé.';
  }

  alert(
    `Compte mis à jour : ${newName}\n` +
      `Solde : ${formatCurrency(finalBalance, account.locale, account.currency)}\n` +
      `Relevé : entrées ${formatCurrency(totalIn, account.locale, account.currency)} / ` +
      `sorties ${formatCurrency(totalOut, account.locale, account.currency)}` +
      ` = solde affiché.${regularisationNote}`
  );
});

signupForm.addEventListener('submit', function (e) {
  e.preventDefault();
  const owner = signupName.value.trim();
  const username = signupUsername.value.trim().toLowerCase();
  const pin = signupPin.value.trim();

  if (!owner || !username || !pin || pin.length < 6) {
    alert('Complétez tous les champs et utilisez un mot de passe d’au moins 6 caractères.');
    return;
  }

  if (username === ADMIN.username) {
    alert('Cet identifiant est réservé.');
    return;
  }

  if (accounts.some(acc => acc.username === username)) {
    alert('Cet email est déjà utilisé. Choisissez-en un autre.');
    return;
  }

  const newAccount = createAccount(owner, username, pin);
  regularizeMovementHistory(newAccount);
  accounts.push(newAccount);
  signupName.value = signupUsername.value = signupPin.value = '';
  alert(`Compte créé ! Email : ${username}`);
  loginTab.click();
});

btnLogout.addEventListener('click', logout);
btnMenu.addEventListener('click', openSidebar);
btnCloseSidebar.addEventListener('click', closeSidebar);
sidebarOverlay.addEventListener('click', closeSidebar);

serviceTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    activateServicePanel(tab.dataset.panel);
  });
});

accountTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    activateTab(accountTabs, accountPanels, tab.dataset.panel, 'account');
  });
});

investmentTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    activateTab(investmentTabs, investmentPanels, tab.dataset.panel, 'investment');
  });
});

supportTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    activateTab(supportTabs, supportPanels, tab.dataset.panel, 'support');
  });
});

newProductForm.addEventListener('submit', function (e) {
  e.preventDefault();
  if (!currentAccount) return;
  currentAccount.accountProducts.push({ name: newProductName.value.trim(), status: 'En attente' });
  newProductName.value = '';
  alert('Demande de nouveau produit enregistrée.');
  renderAccountProducts(currentAccount);
});

closeProductForm.addEventListener('submit', function (e) {
  e.preventDefault();
  if (!currentAccount) return;
  const name = closeProductName.value.trim();
  currentAccount.accountProducts = currentAccount.accountProducts.filter(prod => prod.name.toLowerCase() !== name.toLowerCase());
  closeProductName.value = '';
  alert('Produit fermé ou supprimé.');
  renderAccountProducts(currentAccount);
});

investForm.addEventListener('submit', function (e) {
  e.preventDefault();
  if (!currentAccount) return;
  const amount = Number(investAmount.value);
  const product = investProduct.value;
  if (amount > 0 && currentAccount.balance >= amount) {
    currentAccount.investments.push({ product, amount, date: new Date().toISOString().slice(0, 10) });
    currentAccount.movements.push(-amount);
    ensureMovementLabels(currentAccount);
    assignDateToNewMovement(currentAccount);
    investAmount.value = '';
    renderInvestments(currentAccount);
    updateUI(currentAccount);
    alert('Investissement effectué.');
  } else {
    alert('Montant invalide ou solde insuffisant.');
  }
});

ticketForm.addEventListener('submit', function (e) {
  e.preventDefault();
  if (!currentAccount) return;
  const subject = ticketSubject.value.trim();
  const message = ticketMessage.value.trim();
  if (!subject || !message) {
    alert('Veuillez remplir l’objet et le message.');
    return;
  }
  currentAccount.supportRequests.push({ subject, message, status: 'Ouvert', date: new Date().toLocaleDateString() });
  ticketSubject.value = ticketMessage.value = '';
  renderTickets(currentAccount);
  alert('Ticket de support envoyé.');
});

profileForm.addEventListener('submit', function (e) {
  e.preventDefault();
  if (!currentAccount) return;
  const name = serviceName.value.trim();
  const pin = servicePin.value.trim();

  if (!name) {
    alert('Le nom est requis.');
    return;
  }

  currentAccount.owner = name;
  if (pin.length >= 4) currentAccount.pin = pin;
  servicePin.value = '';
  alert('Profil mis à jour.');
  updateUI(currentAccount);
});

notificationsForm.addEventListener('submit', function (e) {
  e.preventDefault();
  if (!currentAccount) return;
  currentAccount.notifications = {
    email: notifyEmail.checked,
    sms: notifySms.checked,
  };
  alert('Préférences de notification mises à jour.');
});

addBeneficiaryForm.addEventListener('submit', function (e) {
  e.preventDefault();
  if (!currentAccount) return;
  const name = beneficiaryName.value.trim();
  const email = beneficiaryEmail.value.trim();
  const account = beneficiaryAccount.value.trim();
  const bic = beneficiaryBic.value.trim();
  if (!name || !email || !account || !bic) {
    alert('Complétez tous les champs bénéficiaire.');
    return;
  }
  currentAccount.beneficiaries.push({ name, email, account, bic });
  beneficiaryName.value = beneficiaryEmail.value = beneficiaryAccount.value = beneficiaryBic.value = '';
  renderBeneficiaries(currentAccount);
  alert('Bénéficiaire ajouté.');
});

beneficiaryList.addEventListener('click', function (e) {
  if (!currentAccount) return;
  const btn = e.target.closest('button[data-index]');
  if (!btn) return;
  const index = Number(btn.dataset.index);
  currentAccount.beneficiaries.splice(index, 1);
  renderBeneficiaries(currentAccount);
  alert('Bénéficiaire supprimé.');
});

supportForm.addEventListener('submit', function (e) {
  e.preventDefault();
  if (!currentAccount) return;
  const subject = supportSubject.value.trim();
  const message = supportMessage.value.trim();
  if (!subject || !message) {
    alert('Merci de préciser l’objet et le message.');
    return;
  }
  supportSubject.value = supportMessage.value = '';
  alert('Votre demande a bien été envoyée au support.');
});

transferForm.addEventListener('submit', function (e) {
  e.preventDefault();
  if (!currentAccount) return;

  alert('Virement impossible. Veuillez contacter le service bancaire.');
});

loanForm.addEventListener('submit', function (e) {
  e.preventDefault();
  if (!currentAccount) return;

  alert('Prêt indisponible.');
});

closeForm.addEventListener('submit', function (e) {
  e.preventDefault();

  if (
    closeUsername.value === currentAccount?.username &&
    closePin.value === currentAccount?.pin
  ) {
    const index = accounts.findIndex(acc => acc.username === currentAccount.username);
    accounts.splice(index, 1);
    logout();
    alert('Compte fermé avec succès.');
  } else {
    alert('Informations de fermeture incorrectes.');
  }

  closeUsername.value = closePin.value = '';
});

btnSort.addEventListener('click', function () {
  sorted = !sorted;
  btnSort.textContent = sorted ? 'Trier ◢' : 'Trier';
  updateUI(currentAccount);
});

filterButtons.forEach(btn =>
  btn.addEventListener('click', function () {
    filter = this.dataset.filter;
    updateActiveFilter(filter);
    updateUI(currentAccount);
  })
);

// Wire menu links (both top menu cards and sidebar) to show only the requested view
document.querySelectorAll('.menu-card, .sidebar-link').forEach(link => {
  link.addEventListener('click', function (e) {
    e.preventDefault();
    const view = this.dataset.view || (this.getAttribute('href') || '').replace('#', '').trim();
    // normalize some hrefs
    const map = { transfer: 'transfer', loan: 'loan', cards: 'cards', services: 'services', accounts: 'accounts', investments: 'investments', support: 'support', dashboard: 'dashboard' };
    const v = map[view] || view || 'dashboard';
    showView(v);
  });
});

const renderSpendingChart = account => {
  const chartData = account.movements
    .map((mov, i) => ({
      amount: Math.abs(mov),
      type: mov > 0 ? 'deposit' : 'withdrawal',
      label: new Date(account.movementDates[i]).toLocaleDateString(account.locale, {
        day: '2-digit',
        month: 'short',
      }),
    }))
    .slice(-6);

  if (!chartData.length) {
    spendingChart.innerHTML = '';
    return;
  }

  const maxValue = Math.max(...chartData.map(item => item.amount));

  spendingChart.innerHTML = chartData
    .map(
      item => `
        <div class="spending-bar">
          <div class="spending-bar__fill" style="height: ${item.amount > 0 ? (item.amount / maxValue) * 100 : 5}%; background: ${
            item.type === 'deposit' ? 'linear-gradient(180deg, #37b24d, #2f9e44)' : 'linear-gradient(180deg, #fa5252, #c92a2a)'
          };"></div>
          <div class="spending-bar__value">${formatCurrency(item.amount, account.locale, account.currency)}</div>
          <div class="spending-bar__label">${item.label}</div>
        </div>
      `
    )
    .join('');
};

accounts.forEach(regularizeMovementHistory);

// On load: try auto-login and restore view from hash (if any)
tryAutoLogin();
const initialHash = (location.hash || '').replace('#', '').trim() || 'dashboard';
if (isAdminSession) {
  hideAllViews();
} else if (currentAccount) {
  showView(initialHash);
} else {
  hideAllViews();
}

window.addEventListener('hashchange', () => {
  const v = (location.hash || '').replace('#', '').trim() || 'dashboard';
  if (currentAccount) showView(v);
});
