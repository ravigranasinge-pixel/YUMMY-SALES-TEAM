// Yummy Foods Firebase Runtime Configuration
// Configured automatically from localStorage ('yf_firebase_config') when updated in the Backend Panel or Mobile Settings,
// or replace the empty placeholders below with your Firebase project's Web SDK config before building.
window.YF_FIREBASE_CONFIG = (function () {
  try {
    var saved = localStorage.getItem('yf_firebase_config');
    if (saved) {
      var parsed = JSON.parse(saved);
      if (parsed && parsed.apiKey && parsed.projectId) return parsed;
    }
  } catch (e) {}
  return {
    apiKey: '',
    authDomain: '',
    projectId: '',
    storageBucket: '',
    messagingSenderId: '',
    appId: ''
  };
})();
