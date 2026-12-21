/**
 * TRY OUT CPNS 2026 - LocalStorage Persistence & Recovery Module
 * Menangani penyimpanan lokal, validasi skema, migrasi versi,
 * penanganan data rusak, dan kondisi penyimpanan penuh/tidak tersedia.
 */
(function (root) {
  'use strict';

  const App = (root.TryOutCPNS = root.TryOutCPNS || {});
  const KEYS = (App.CONFIG && App.CONFIG.storageKeys) || {
    settings: 'tryoutcpns_settings',
    activeSession: 'tryoutcpns_active_session',
    history: 'tryoutcpns_history',
    version: 'tryoutcpns_version'
  };
  const CURRENT_VERSION = (App.CONFIG && App.CONFIG.app.storageSchemaVersion) || 1;

  let memoryFallback = {
    settings: null,
    activeSession: null,
    history: []
  };

  let storageAvailable = false;
  let lastError = null;

  function detectAvailability() {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return false;
      }
      const probeKey = '__tryoutcpns_probe__';
      window.localStorage.setItem(probeKey, '1');
      window.localStorage.removeItem(probeKey);
      return true;
    } catch (err) {
      lastError = err;
      return false;
    }
  }

  function defaultSettings() {
    return {
      participantName: '',
      applicantCategory: 'umum',
      disclaimerAccepted: false,
      updatedAt: new Date().toISOString()
    };
  }

  function safeParse(raw, fallback) {
    if (raw === null || raw === undefined || raw === '') {
      return fallback;
    }
    try {
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (err) {
      lastError = err;
      return fallback;
    }
  }

  function writeKey(key, value) {
    const serialized = JSON.stringify(value);
    if (!storageAvailable) {
      return { ok: false, reason: 'unavailable' };
    }
    try {
      window.localStorage.setItem(key, serialized);
      return { ok: true };
    } catch (err) {
      lastError = err;
      const isQuota =
        err &&
        (err.name === 'QuotaExceededError' ||
          err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
          err.code === 22 ||
          err.code === 1014);
      if (isQuota && App.UI && typeof App.UI.showToast === 'function') {
        App.UI.showToast(
          'Penyimpanan browser penuh. Hapus sebagian riwayat lama agar progres ujian tersimpan.',
          'danger'
        );
      }
      return { ok: false, reason: isQuota ? 'quota_exceeded' : 'write_error', error: err };
    }
  }

  function readKey(key, fallback) {
    if (!storageAvailable) {
      return fallback;
    }
    try {
      const raw = window.localStorage.getItem(key);
      return safeParse(raw, fallback);
    } catch (err) {
      lastError = err;
      return fallback;
    }
  }

  function validateSession(session) {
    if (!session || typeof session !== 'object') return false;
    if (typeof session.sessionId !== 'string' || !session.sessionId) return false;
    if (typeof session.packageId !== 'number' || session.packageId < 1 || session.packageId > 10) return false;
    if (typeof session.endTimestamp !== 'number' || !Number.isFinite(session.endTimestamp)) return false;
    if (typeof session.answers !== 'object' || session.answers === null) return false;
    if (typeof session.doubts !== 'object' || session.doubts === null) return false;
    return true;
  }

  function validateHistoryItem(item) {
    if (!item || typeof item !== 'object') return false;
    if (typeof item.sessionId !== 'string' || !item.sessionId) return false;
    if (typeof item.packageId !== 'number') return false;
    if (item.status !== 'completed') return false;
    if (!item.score || typeof item.score.total !== 'number') return false;
    return true;
  }

  function migrateIfNeeded() {
    if (!storageAvailable) return;
    const savedVerRaw = window.localStorage.getItem(KEYS.version);
    const savedVer = savedVerRaw ? parseInt(savedVerRaw, 10) : 0;

    if (!Number.isFinite(savedVer) || savedVer < CURRENT_VERSION) {
      // Validasi & bersihkan data rusak jika ada dari versi lama
      const settings = readKey(KEYS.settings, null);
      if (!settings || typeof settings !== 'object') {
        writeKey(KEYS.settings, defaultSettings());
      }
      const history = readKey(KEYS.history, []);
      if (!Array.isArray(history)) {
        writeKey(KEYS.history, []);
      } else {
        writeKey(KEYS.history, history.filter(validateHistoryItem));
      }
      window.localStorage.setItem(KEYS.version, String(CURRENT_VERSION));
    }
  }

  const Storage = {
    init: function () {
      storageAvailable = detectAvailability();
      if (storageAvailable) {
        migrateIfNeeded();
      }
      return storageAvailable;
    },

    isAvailable: function () {
      return storageAvailable;
    },

    getLastError: function () {
      return lastError;
    },

    getSettings: function () {
      if (!storageAvailable) {
        return memoryFallback.settings || defaultSettings();
      }
      const data = readKey(KEYS.settings, null);
      if (!data || typeof data !== 'object') {
        const defaults = defaultSettings();
        writeKey(KEYS.settings, defaults);
        return defaults;
      }
      return Object.assign(defaultSettings(), data);
    },

    saveSettings: function (partial) {
      const merged = Object.assign(this.getSettings(), partial || {}, {
        updatedAt: new Date().toISOString()
      });
      memoryFallback.settings = merged;
      return writeKey(KEYS.settings, merged);
    },

    getActiveSession: function () {
      const session = storageAvailable
        ? readKey(KEYS.activeSession, null)
        : memoryFallback.activeSession;
      if (!session) return null;
      if (!validateSession(session)) {
        // Data sesi rusak -> bersihkan agar aplikasi tidak macet
        this.clearActiveSession();
        return null;
      }
      return session;
    },

    saveActiveSession: function (session) {
      if (!validateSession(session)) {
        return { ok: false, reason: 'invalid_session' };
      }
      memoryFallback.activeSession = session;
      return writeKey(KEYS.activeSession, session);
    },

    clearActiveSession: function () {
      memoryFallback.activeSession = null;
      if (storageAvailable) {
        try {
          window.localStorage.removeItem(KEYS.activeSession);
        } catch (err) {
          lastError = err;
        }
      }
    },

    getHistory: function () {
      const rawList = storageAvailable
        ? readKey(KEYS.history, [])
        : memoryFallback.history;
      if (!Array.isArray(rawList)) {
        if (storageAvailable) writeKey(KEYS.history, []);
        return [];
      }
      // Hanya kembalikan sesi selesai yang valid
      return rawList
        .filter(validateHistoryItem)
        .sort(function (a, b) {
          return (b.completedAt || 0) - (a.completedAt || 0);
        });
    },

    getHistoryById: function (sessionId) {
      const list = this.getHistory();
      return list.find(function (item) {
        return item.sessionId === sessionId;
      }) || null;
    },

    addHistoryItem: function (record) {
      if (!validateHistoryItem(record)) {
        return { ok: false, reason: 'invalid_record' };
      }
      const list = this.getHistory();
      // Cegah penghitungan & penyimpanan hasil ganda untuk sessionId yang sama
      const exists = list.some(function (item) {
        return item.sessionId === record.sessionId;
      });
      if (exists) {
        return { ok: true, duplicate: true };
      }
      list.unshift(record);
      memoryFallback.history = list;
      return writeKey(KEYS.history, list);
    },

    deleteHistoryItem: function (sessionId) {
      const list = this.getHistory().filter(function (item) {
        return item.sessionId !== sessionId;
      });
      memoryFallback.history = list;
      return writeKey(KEYS.history, list);
    },

    clearHistory: function () {
      memoryFallback.history = [];
      return writeKey(KEYS.history, []);
    },

    resetAllData: function () {
      memoryFallback = {
        settings: defaultSettings(),
        activeSession: null,
        history: []
      };
      if (storageAvailable) {
        try {
          window.localStorage.removeItem(KEYS.settings);
          window.localStorage.removeItem(KEYS.activeSession);
          window.localStorage.removeItem(KEYS.history);
          window.localStorage.setItem(KEYS.version, String(CURRENT_VERSION));
        } catch (err) {
          lastError = err;
        }
      }
    }
  };

  App.Storage = Storage;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Storage;
  }
})(typeof window !== 'undefined' ? window : globalThis);
