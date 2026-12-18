// Yummy Foods Firebase Auth + Firestore Sync Bridge (with offline local cache fallback)
(function () {
  var STORE_KEY = 'yf_local_store_v1';
  var listeners = [];
  var fbApp = null;
  var fbAuth = null;
  var fbDb = null;
  var currentUser = null;
  var connected = false;

  function loadLocal() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {
      orders: [],
      skus: [],
      notes: [],
      activities: [],
      leaveDecisions: {},
      tadaDecisions: {},
      session: {
        role: localStorage.getItem('yf_active_role') || 'Admin',
        label: localStorage.getItem('yf_session_label') || 'Admin (Master Access)'
      }
    };
  }

  function saveLocal(data) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function notify() {
    listeners.forEach(function (fn) {
      try { fn({ connected: connected, user: currentUser }); } catch (e) {}
    });
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function isConfigured() {
    var c = window.YF_FIREBASE_CONFIG;
    return !!(c && c.apiKey && c.projectId);
  }

  async function init() {
    if (!isConfigured()) {
      notify();
      return false;
    }
    try {
      if (!window.firebase) {
        await loadScript('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
        await loadScript('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js');
        await loadScript('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js');
      }
      if (!window.firebase.apps.length) {
        fbApp = window.firebase.initializeApp(window.YF_FIREBASE_CONFIG);
      } else {
        fbApp = window.firebase.app();
      }
      fbAuth = window.firebase.auth();
      fbDb = window.firebase.firestore();
      try {
        await fbDb.enablePersistence({ synchronizeTabs: true });
      } catch (e) {}
      connected = true;
      fbAuth.onAuthStateChanged(function (user) {
        currentUser = user;
        notify();
      });
      notify();
      return true;
    } catch (err) {
      connected = false;
      notify();
      return false;
    }
  }

  async function signInWithEmail(email, password) {
    if (!fbAuth) throw new Error('Firebase not connected');
    var res = await fbAuth.signInWithEmailAndPassword(email, password);
    currentUser = res.user;
    notify();
    return res.user;
  }

  async function signOut() {
    if (fbAuth) await fbAuth.signOut();
    currentUser = null;
    notify();
  }

  async function addOrder(order) {
    var store = loadLocal();
    var record = Object.assign({
      id: order.orderNo || ('#SO-' + Date.now().toString().slice(-4)),
      createdAt: new Date().toISOString()
    }, order);
    store.orders.unshift(record);
    saveLocal(store);

    if (fbDb && currentUser) {
      try {
        await fbDb.collection('orders').add(Object.assign({}, record, {
          createdByUid: currentUser.uid,
          createdAt: window.firebase.firestore.FieldValue.serverTimestamp(),
          updatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
        }));
      } catch (e) {}
    }
    return record;
  }

  async function addActivity(act) {
    var store = loadLocal();
    store.activities.unshift(Object.assign({ createdAt: new Date().toISOString() }, act));
    saveLocal(store);
    if (fbDb && currentUser) {
      try {
        await fbDb.collection('activities').add(Object.assign({}, act, {
          actorUid: currentUser.uid,
          createdAt: window.firebase.firestore.FieldValue.serverTimestamp()
        }));
      } catch (e) {}
    }
  }

  async function addSku(sku) {
    var store = loadLocal();
    store.skus.unshift(sku);
    saveLocal(store);
    if (fbDb && currentUser) {
      try {
        await fbDb.collection('products').add(Object.assign({}, sku, {
          updatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
        }));
      } catch (e) {}
    }
  }

  async function addMemberNote(memberCode, label, value) {
    var store = loadLocal();
    var note = { memberCode: memberCode, label: label, value: value, createdAt: new Date().toISOString() };
    store.notes.unshift(note);
    saveLocal(store);
    if (fbDb && currentUser) {
      try {
        await fbDb.collection('member_notes').add(Object.assign({}, note, {
          createdByUid: currentUser.uid,
          createdAt: window.firebase.firestore.FieldValue.serverTimestamp()
        }));
      } catch (e) {}
    }
  }

  async function saveConfig(cfgObj) {
    localStorage.setItem('yf_firebase_config', JSON.stringify(cfgObj));
    window.YF_FIREBASE_CONFIG = cfgObj;
    if (window.firebase && window.firebase.apps && window.firebase.apps.length) {
      try {
        await Promise.all(window.firebase.apps.map(function (a) { return a.delete(); }));
      } catch (e) {}
      fbApp = null;
      fbAuth = null;
      fbDb = null;
      currentUser = null;
      connected = false;
    }
    return init();
  }

  window.YummyFirebase = {
    init: init,
    isConfigured: isConfigured,
    isConnected: function () { return connected; },
    getUser: function () { return currentUser; },
    signInWithEmail: signInWithEmail,
    signOut: signOut,
    addOrder: addOrder,
    addActivity: addActivity,
    addSku: addSku,
    addMemberNote: addMemberNote,
    getLocalStore: loadLocal,
    saveConfig: saveConfig,
    onStatusChange: function (fn) { listeners.push(fn); }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
