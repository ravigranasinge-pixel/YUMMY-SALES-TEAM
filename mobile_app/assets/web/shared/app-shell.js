// Yummy Foods Unified App Shell: Theme Switcher, 19-Module Navigation, Mobile Bottom Bar, Export & Firebase Hooks
(function () {
  var THEME_KEY = 'yf_theme';
  var ROLE_KEY = 'yf_active_role';

  var ROUTES = {
    'Dashboard': '../yummy_foods_sales_dashboard/code.html',
    'Sales Team': '../sales_team_leaderboard/code.html',
    'Employee Attendance': '../hierarchy_role_admin_panel/code.html?tab=leave',
    'Daily Sales Report': '../hierarchy_role_admin_panel/code.html?tab=dsr',
    'Customer Management': '../sales_partner_report_board/code.html',
    'Distributor Management': '../hierarchy_role_admin_panel/code.html?tab=stock',
    'Retailer Management': '../sales_partner_report_board/code.html?cat=RET',
    'Sales Orders': '../order_form_tiered_dropdown/code.html',
    'Product Catalogue': '../product_catalogue/code.html',
    'Sales Targets': '../sales_orders_daily_sales/code.html',
    'Target vs Achievement': '../sales_orders_daily_sales/code.html',
    'Market Visits': '../hierarchy_role_admin_panel/code.html?tab=dsr',
    'Daily Expenses': '../hierarchy_role_admin_panel/code.html?tab=tada',
    'Collection & Outstanding': '../sales_orders_daily_sales/code.html',
    'Incentives & Commission': '../sales_team_leaderboard/code.html',
    'Sales Performance': '../sales_team_leaderboard/code.html',
    'Reports & Analytics': '../sales_partner_report_board/code.html',
    'Tiered Price List': '../tiered_price_list_order_form/code.html',
    'Member Report Detail': '../member_partner_report_detail/code.html'
  };

  var ALL_NAV_ITEMS = [
    { key: 'Dashboard', icon: 'dashboard', folder: 'yummy_foods_sales_dashboard' },
    { key: 'Sales Team', icon: 'groups', folder: 'sales_team_leaderboard' },
    { key: 'Employee Attendance', icon: 'event_available', folder: 'hierarchy_role_admin_panel' },
    { key: 'Daily Sales Report', icon: 'summarize', folder: 'hierarchy_role_admin_panel' },
    { key: 'Customer Management', icon: 'storefront', folder: 'sales_partner_report_board' },
    { key: 'Distributor Management', icon: 'local_shipping', folder: 'hierarchy_role_admin_panel' },
    { key: 'Retailer Management', icon: 'store', folder: 'sales_partner_report_board' },
    { key: 'Sales Orders', icon: 'shopping_cart_checkout', folder: 'order_form_tiered_dropdown' },
    { key: 'Tiered Price List', icon: 'price_change', folder: 'tiered_price_list_order_form' },
    { key: 'Product Catalogue', icon: 'inventory_2', folder: 'product_catalogue' },
    { key: 'Sales Targets', icon: 'track_changes', folder: 'sales_orders_daily_sales' },
    { key: 'Target vs Achievement', icon: 'analytics', folder: 'sales_orders_daily_sales' },
    { key: 'Market Visits', icon: 'pin_drop', folder: 'hierarchy_role_admin_panel' },
    { key: 'Daily Expenses', icon: 'receipt_long', folder: 'hierarchy_role_admin_panel' },
    { key: 'Collection & Outstanding', icon: 'account_balance_wallet', folder: 'sales_orders_daily_sales' },
    { key: 'Incentives & Commission', icon: 'workspace_premium', folder: 'sales_team_leaderboard' },
    { key: 'Sales Performance', icon: 'trending_up', folder: 'sales_team_leaderboard' },
    { key: 'Reports & Analytics', icon: 'bar_chart', folder: 'sales_partner_report_board' },
    { key: 'Member Report Detail', icon: 'badge', folder: 'member_partner_report_detail' },
    { key: 'Notifications', icon: 'notifications', badge: '5' },
    { key: 'Settings', icon: 'settings' }
  ];

  // Security Gate: Require Double-Login Verification when opening preserved screens directly
  try {
    var hasDual = localStorage.getItem('yf_double_login_persist') === '1' &&
      (localStorage.getItem('yf_active_staff_persist') || localStorage.getItem('yf_admin_session_persist') === '1');
    if (!hasDual && window.top === window.self) {
      document.addEventListener('DOMContentLoaded', function () {
        var lockOv = document.createElement('div');
        lockOv.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#0f172a;color:#fff;display:flex;align-items:center;justify-content:center;padding:24px;font-family:sans-serif;text-align:center;';
        lockOv.innerHTML = '<div style="max-width:420px;background:#1e293b;border:1px solid #475569;border-radius:20px;padding:28px;">' +
          '<h2 style="margin:0 0 8px;font-size:20px;">Double Login Required</h2>' +
          '<p style="margin:0 0 18px;font-size:13px;color:#cbd5e1;">Please sign in via the Sales Staff / Partner Portal and complete Double Login Verification to open Sales Intelligence screens.</p>' +
          '<a href="../../#/staff" style="display:inline-block;padding:10px 18px;border-radius:10px;background:#EA580C;color:#fff;text-decoration:none;font-weight:bold;font-size:13px;">Return to Portal Login</a>' +
          '</div>';
        document.body.appendChild(lockOv);
      });
    }
  } catch (e) {}

  // Apply saved theme immediately
  function applyTheme(mode) {
    var isDark = mode === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    try { localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light'); } catch (e) {}
    var icon = document.getElementById('yf-theme-icon');
    if (icon) icon.textContent = isDark ? 'light_mode' : 'dark_mode';
  }

  var initialTheme = 'light';
  try {
    initialTheme = localStorage.getItem(THEME_KEY) || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  } catch (e) {}
  applyTheme(initialTheme);

  function currentFolder() {
    var parts = window.location.pathname.split('/');
    for (var i = parts.length - 1; i >= 0; i--) {
      if (parts[i] && parts[i] !== 'code.html') return parts[i];
    }
    return 'yummy_foods_sales_dashboard';
  }

  function showShellToast(msg) {
    var toast = document.getElementById('toast-banner');
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(function () { toast.hidden = true; }, 2600);
  }

  function rebuildUnifiedSidebar() {
    var nav = document.querySelector('#app-sidebar nav');
    if (!nav) return;
    var folder = currentFolder();
    var activePageTitle = {
      'yummy_foods_sales_dashboard': 'Dashboard',
      'sales_team_leaderboard': 'Sales Team',
      'hierarchy_role_admin_panel': 'Employee Attendance',
      'sales_partner_report_board': 'Reports & Analytics',
      'member_partner_report_detail': 'Member Report Detail',
      'order_form_tiered_dropdown': 'Sales Orders',
      'tiered_price_list_order_form': 'Tiered Price List',
      'product_catalogue': 'Product Catalogue',
      'sales_orders_daily_sales': 'Sales Targets'
    }[folder] || 'Dashboard';

    nav.innerHTML = '';
    ALL_NAV_ITEMS.forEach(function (item) {
      var isActive = item.key === activePageTitle;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-nav-item', item.key);
      btn.className = 'yf-nav-link w-full flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm rounded-md font-label text-label-md text-left transition-colors duration-state-change ' +
        (isActive ? 'bg-light-secondary text-light-on-secondary' : 'text-light-on-primary-container hover:bg-light-secondary/40 hover:text-light-on-primary');

      var left = document.createElement('span');
      left.className = 'flex items-center gap-gutter-md min-w-0';
      left.innerHTML = '<span class="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">' + item.icon + '</span><span class="truncate">' + item.key + '</span>';
      btn.appendChild(left);

      if (item.badge) {
        var badge = document.createElement('span');
        badge.className = 'inline-flex items-center justify-center min-w-[20px] h-5 px-gutter-xs rounded-full bg-light-tertiary text-light-on-tertiary font-label text-label-sm tabular-nums shrink-0';
        badge.textContent = item.badge;
        btn.appendChild(badge);
      }

      btn.addEventListener('click', function () {
        if (item.key === 'Settings') {
          openSettingsModal();
          closeMobileSidebar();
          return;
        }
        if (item.key === 'Notifications') {
          showShellToast('5 active sales & approval alerts');
          closeMobileSidebar();
          return;
        }
        var dest = ROUTES[item.key];
        if (dest) {
          window.location.href = dest;
        }
      });
      nav.appendChild(btn);
    });
  }

  function closeMobileSidebar() {
    var sidebar = document.getElementById('app-sidebar');
    var backdrop = document.getElementById('sidebar-backdrop');
    if (sidebar) sidebar.classList.add('-translate-x-full');
    if (backdrop) backdrop.hidden = true;
  }

  function injectHeaderControls() {
    var header = document.querySelector('header');
    if (!header) return;
    var rightGroup = header.lastElementChild;
    if (!rightGroup || document.getElementById('yf-theme-toggle')) return;

    // Firebase Live / Local Badge
    var fbPill = document.createElement('button');
    fbPill.id = 'yf-fb-pill';
    fbPill.type = 'button';
    fbPill.title = 'Firebase Sync Settings';
    fbPill.className = 'hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-label-sm font-label border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant cursor-pointer';
    fbPill.innerHTML = '<span class="w-2 h-2 rounded-full bg-accent"></span><span>Local Sync</span>';
    fbPill.addEventListener('click', openSettingsModal);

    // Theme Toggle Button
    var themeBtn = document.createElement('button');
    themeBtn.id = 'yf-theme-toggle';
    themeBtn.type = 'button';
    themeBtn.setAttribute('aria-label', 'Toggle dark or light theme');
    themeBtn.className = 'shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-secondary-container transition-colors duration-state-change';
    themeBtn.innerHTML = '<span id="yf-theme-icon" class="material-symbols-outlined text-title-md" aria-hidden="true">' + (document.documentElement.classList.contains('dark') ? 'light_mode' : 'dark_mode') + '</span>';
    themeBtn.addEventListener('click', function () {
      var next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
      applyTheme(next);
      showShellToast('Switched to ' + (next === 'dark' ? 'Dark' : 'Light') + ' Theme');
    });

    // Home / Back Button on screen header
    var homeBackBtn = document.createElement('button');
    homeBackBtn.id = 'yf-home-back-btn';
    homeBackBtn.type = 'button';
    homeBackBtn.setAttribute('aria-label', 'Home Back');
    homeBackBtn.className = 'shrink-0 inline-flex items-center gap-1 px-2.5 h-9 rounded-md bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-secondary-container font-label text-label-sm transition-colors duration-state-change';
    homeBackBtn.innerHTML = '<span class="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span><span class="hidden sm:inline">Home</span>';
    homeBackBtn.addEventListener('click', function () {
      if (window.history.length > 1) {
        window.history.back();
        return;
      }
      if (currentFolder() !== 'yummy_foods_sales_dashboard') {
        window.location.href = '../yummy_foods_sales_dashboard/code.html';
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    rightGroup.insertBefore(fbPill, rightGroup.firstChild);
    rightGroup.insertBefore(themeBtn, rightGroup.firstChild);
    rightGroup.insertBefore(homeBackBtn, rightGroup.firstChild);

    if (window.YummyFirebase) {
      window.YummyFirebase.onStatusChange(function (st) {
        if (!fbPill) return;
        if (st.connected && st.user) {
          fbPill.innerHTML = '<span class="w-2 h-2 rounded-full bg-success"></span><span>Firebase Live</span>';
        } else if (st.connected) {
          fbPill.innerHTML = '<span class="w-2 h-2 rounded-full bg-light-secondary"></span><span>Firebase Ready</span>';
        } else {
          fbPill.innerHTML = '<span class="w-2 h-2 rounded-full bg-accent"></span><span>Offline Sync</span>';
        }
      });
    }
  }

  function injectBottomNav() {
    if (document.getElementById('yf-bottom-nav')) return;
    var folder = currentFolder();
    var items = [
      { label: 'Home', icon: 'dashboard', href: '../yummy_foods_sales_dashboard/code.html', match: ['yummy_foods_sales_dashboard'] },
      { label: 'Orders', icon: 'shopping_cart_checkout', href: '../order_form_tiered_dropdown/code.html', match: ['order_form_tiered_dropdown', 'tiered_price_list_order_form', 'sales_orders_daily_sales'] },
      { label: 'Team', icon: 'groups', href: '../sales_team_leaderboard/code.html', match: ['sales_team_leaderboard', 'sales_partner_report_board', 'member_partner_report_detail'] },
      { label: 'Catalog', icon: 'inventory_2', href: '../product_catalogue/code.html', match: ['product_catalogue'] },
      { label: 'Hierarchy', icon: 'account_tree', href: '../hierarchy_role_admin_panel/code.html', match: ['hierarchy_role_admin_panel'] }
    ];

    var nav = document.createElement('nav');
    nav.id = 'yf-bottom-nav';
    nav.setAttribute('aria-label', 'Quick mobile navigation');
    items.forEach(function (it) {
      var a = document.createElement('a');
      a.href = it.href;
      a.className = 'yf-bnav-item' + (it.match.indexOf(folder) !== -1 ? ' active' : '');
      a.innerHTML = '<span class="material-symbols-outlined text-title-md" aria-hidden="true">' + it.icon + '</span><span>' + it.label + '</span>';
      nav.appendChild(a);
    });
    document.body.appendChild(nav);
  }

  function openSettingsModal() {
    var existing = document.getElementById('yf-settings-modal');
    if (existing) { existing.hidden = false; return; }

    var modal = document.createElement('div');
    modal.id = 'yf-settings-modal';
    modal.className = 'fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 p-4';
    modal.innerHTML =
      '<div class="bg-light-surface rounded-xl border border-light-outline-variant w-full max-w-md p-5 shadow-xl flex flex-col gap-4 max-h-[85vh] overflow-y-auto">' +
        '<div class="flex items-center justify-between">' +
          '<div>' +
            '<h3 class="font-headline text-headline-md text-light-on-surface">App Theme &amp; Firebase Sync</h3>' +
            '<p class="font-body text-body-sm text-light-on-surface-variant">Configure display mode, Firebase Auth &amp; Firestore sync</p>' +
          '</div>' +
          '<button id="yf-close-settings" type="button" class="w-9 h-9 rounded-md bg-light-surface-container text-light-on-surface inline-flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>' +
        '</div>' +
        '<div class="flex items-center justify-between rounded-md bg-light-surface-container-low border border-light-outline-variant p-3">' +
          '<div><p class="font-label text-label-md text-light-on-surface">Appearance Mode</p><p class="font-body text-body-sm text-light-on-surface-variant">Switch between Light &amp; Dark theme</p></div>' +
          '<button id="yf-modal-theme-btn" type="button" class="px-3 py-1.5 rounded-md bg-light-primary-container text-light-on-primary font-label text-label-sm">Toggle Theme</button>' +
        '</div>' +
        '<div class="flex flex-col gap-2">' +
          '<label for="yf-cfg-json" class="font-label text-label-sm text-light-on-surface">Firebase Web Config (JSON or JS snippet)</label>' +
          '<textarea id="yf-cfg-json" rows="4" placeholder=\'{"apiKey":"...","authDomain":"...","projectId":"..."}\' class="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low p-2.5 font-mono text-mono-sm text-light-on-surface"></textarea>' +
          '<button id="yf-save-cfg-btn" type="button" class="w-full py-2.5 rounded-md bg-light-secondary text-light-on-secondary font-label text-label-md">Connect Firebase Project</button>' +
        '</div>' +
        '<div class="flex flex-col gap-2 border-t border-light-outline-variant pt-3">' +
          '<p class="font-label text-label-sm text-light-on-surface">Firebase Auth Sign-In</p>' +
          '<input id="yf-fb-email" type="email" placeholder="Email (e.g. admin@yummybazar.in)" class="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-sm text-light-on-surface" />' +
          '<input id="yf-fb-pass" type="password" placeholder="Password" class="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-sm text-light-on-surface" />' +
          '<button id="yf-fb-login-btn" type="button" class="w-full py-2 rounded-md bg-light-primary-container text-light-on-primary font-label text-label-sm">Sign In with Firebase</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);

    var cfgBox = document.getElementById('yf-cfg-json');
    try {
      var saved = localStorage.getItem('yf_firebase_config');
      if (saved) cfgBox.value = saved;
    } catch (e) {}

    function parseCfg(raw) {
      var txt = (raw || '').trim();
      try {
        var j = JSON.parse(txt);
        if (j.apiKey && j.projectId) return j;
      } catch (e) {}
      var grab = function (k) {
        var m = txt.match(new RegExp('["\']?' + k + '["\']?\\s*:\\s*["\']([^"\']+)["\']'));
        return m ? m[1].trim() : '';
      };
      var apiKey = grab('apiKey');
      var projectId = grab('projectId');
      if (!apiKey || !projectId) throw new Error('Missing apiKey or projectId');
      return {
        apiKey: apiKey,
        authDomain: grab('authDomain') || (projectId + '.firebaseapp.com'),
        projectId: projectId,
        storageBucket: grab('storageBucket') || '',
        messagingSenderId: grab('messagingSenderId') || '',
        appId: grab('appId') || ''
      };
    }

    document.getElementById('yf-close-settings').addEventListener('click', function () { modal.hidden = true; });
    document.getElementById('yf-modal-theme-btn').addEventListener('click', function () {
      var next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
      applyTheme(next);
      showShellToast('Theme set to ' + next);
    });
    document.getElementById('yf-save-cfg-btn').addEventListener('click', async function () {
      try {
        var obj = parseCfg(cfgBox.value);
        await window.YummyFirebase.saveConfig(obj);
        showShellToast('Firebase connected: ' + obj.projectId);
      } catch (err) {
        showShellToast('Invalid Firebase config');
      }
    });
    document.getElementById('yf-fb-login-btn').addEventListener('click', async function () {
      try {
        var em = document.getElementById('yf-fb-email').value.trim();
        var pw = document.getElementById('yf-fb-pass').value;
        await window.YummyFirebase.signInWithEmail(em, pw);
        modal.hidden = true;
        showShellToast('Signed in via Firebase Auth');
      } catch (err) {
        showShellToast(err && err.message ? err.message : 'Sign-in failed');
      }
    });
  }

  function applyQueryParams() {
    var params = new URLSearchParams(window.location.search);
    var tab = params.get('tab');
    if (tab) {
      var tabBtn = document.querySelector('[data-ops-tab="' + tab + '"]');
      if (tabBtn) tabBtn.click();
    }
    var cat = params.get('cat');
    if (cat) {
      var catBtn = document.querySelector('[data-cat="' + cat + '"]');
      if (catBtn) catBtn.click();
    }
  }

  function wireRolePersistence() {
    var sel = document.getElementById('role-select');
    var pill = document.getElementById('active-role-pill');
    if (!sel) return;
    try {
      var savedRole = localStorage.getItem(ROLE_KEY);
      if (savedRole) {
        for (var i = 0; i < sel.options.length; i++) {
          if (sel.options[i].value === savedRole) {
            sel.value = savedRole;
            if (pill) pill.textContent = savedRole + ' View';
            break;
          }
        }
      }
    } catch (e) {}
    sel.addEventListener('change', function (e) {
      try { localStorage.setItem(ROLE_KEY, e.target.value); } catch (err) {}
    });
  }

  function wireRealExports() {
    document.querySelectorAll('.export-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var kind = btn.getAttribute('data-export') || 'PDF';
        if (kind === 'PDF') {
          setTimeout(function () { try { window.print(); } catch (e) {} }, 350);
        } else if (kind === 'Excel') {
          try {
            var rows = [['YUMMY FOODS Export', new Date().toISOString()]];
            document.querySelectorAll('h3').forEach(function (h) {
              rows.push([h.textContent.trim().replace(/,/g, ' ')]);
            });
            var csv = rows.map(function (r) { return r.join(','); }).join('\n');
            var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            var a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'yummy-foods-report.csv';
            a.click();
          } catch (e) {}
        }
      });
    });
  }

  function hookFirebaseSubmissions() {
    if (!window.YummyFirebase) return;

    // Hook Quick Action form
    var qaForm = document.getElementById('qa-form');
    if (qaForm) {
      qaForm.addEventListener('submit', function () {
        var party = (document.getElementById('qa-party') || {}).value || '';
        var amount = (document.getElementById('qa-amount') || {}).value || '';
        var title = (document.getElementById('qa-modal-title') || {}).textContent || 'Activity';
        window.YummyFirebase.addActivity({ type: title, title: title + ': ' + party, subtitle: amount });
      });
    }

    // Hook Daily Sales Order Form
    var newOrderForm = document.getElementById('new-order-form');
    if (newOrderForm) {
      newOrderForm.addEventListener('submit', function () {
        var cust = (document.getElementById('order-customer') || {}).value || '';
        var cat = (document.getElementById('order-category') || {}).value || '';
        var amt = Number((document.getElementById('order-amount') || {}).value || 0);
        var pay = (document.getElementById('order-payment') || {}).value || '';
        if (cust) {
          window.YummyFirebase.addOrder({
            tier: 'DIST',
            partyName: cust,
            notes: cat,
            paymentTerms: pay,
            grandTotal: amt,
            status: 'Pending'
          });
        }
      });
    }

    // Hook Tiered Dropdown Place Order
    var placeBtn = document.getElementById('place-order-btn');
    if (placeBtn) {
      placeBtn.addEventListener('click', function () {
        var party = (document.getElementById('party-dropdown') || {}).value || 'Channel Partner';
        var tier = (document.getElementById('tier-dropdown') || {}).value || 'DIST';
        var pay = (document.getElementById('payment-dropdown') || {}).value || 'NEFT';
        var totalStr = ((document.getElementById('sum-total') || {}).textContent || '0').replace(/[^\d.]/g, '');
        var totalNum = parseFloat(totalStr) || 0;
        if (totalNum > 0) {
          window.YummyFirebase.addOrder({ tier: tier, partyName: party, paymentTerms: pay, grandTotal: totalNum, status: 'Placed' });
        }
      });
    }

    // Hook Tiered Price List Submit Order
    var submitTierBtn = document.getElementById('submit-order-btn');
    if (submitTierBtn) {
      submitTierBtn.addEventListener('click', function () {
        var party = (document.getElementById('buyer-name') || {}).value || 'Channel Partner';
        var totalStr = ((document.getElementById('summary-total') || {}).textContent || '0').replace(/[^\d.]/g, '');
        var totalNum = parseFloat(totalStr) || 0;
        if (totalNum > 0) {
          window.YummyFirebase.addOrder({ tier: 'DIST', partyName: party, grandTotal: totalNum, status: 'Submitted' });
        }
      });
    }

    // Hook Member Report Detail Add Data Form
    var addDataForm = document.getElementById('add-data-form');
    if (addDataForm) {
      addDataForm.addEventListener('submit', function () {
        var lbl = (document.getElementById('data-label') || {}).value || '';
        var val = (document.getElementById('data-value') || {}).value || '';
        var code = (document.getElementById('p-code') || {}).textContent || 'MEMBER';
        if (lbl && val) window.YummyFirebase.addMemberNote(code, lbl, val);
      });
    }

    // Hook Partner Report Board Add Note
    var addNoteBtn = document.getElementById('add-note-btn');
    if (addNoteBtn) {
      addNoteBtn.addEventListener('click', function () {
        var val = (document.getElementById('extra-note-input') || {}).value || '';
        var code = (document.getElementById('detail-code') || {}).textContent || 'MEMBER';
        if (val.trim()) window.YummyFirebase.addMemberNote(code, 'Remark', val.trim());
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    rebuildUnifiedSidebar();
    injectHeaderControls();
    injectBottomNav();
    applyQueryParams();
    wireRolePersistence();
    wireRealExports();
    hookFirebaseSubmissions();
  });
})();
