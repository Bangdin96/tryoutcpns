/**
 * TRY OUT CPNS 2026 - Accurate Timestamp-Based Countdown Timer
 * Menggunakan Date.now() dan endTimestamp (bukan akumulasi setInterval)
 * agar akurat meski halaman direfresh, browser ditutup, atau tab tidak aktif.
 */
(function (root) {
  'use strict';

  const App = (root.TryOutCPNS = root.TryOutCPNS || {});

  function formatDuration(ms) {
    const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return (
      String(hours).padStart(2, '0') +
      ':' +
      String(minutes).padStart(2, '0') +
      ':' +
      String(seconds).padStart(2, '0')
    );
  }

  function formatElapsedReadable(ms) {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    if (minutes === 0) return seconds + ' detik';
    return minutes + ' menit ' + seconds + ' detik';
  }

  function createTimer(options) {
    const endTimestamp = options.endTimestamp;
    const onTick = options.onTick || function () {};
    const onWarning = options.onWarning || function () {};
    const onExpire = options.onExpire || function () {};
    const warningMinutes = options.warningMinutes || [15, 5, 1];
    const firedWarnings = new Set(options.alreadyFiredWarnings || []);

    let intervalId = null;
    let expired = false;

    function check() {
      if (expired) return;
      const now = Date.now();
      const remainingMs = Math.max(0, endTimestamp - now);
      const remainingMinutes = remainingMs / 60000;

      // Periksa peringatan 15 menit, 5 menit, 1 menit
      warningMinutes.forEach(function (minMark) {
        if (remainingMs > 0 && remainingMinutes <= minMark && !firedWarnings.has(minMark)) {
          firedWarnings.add(minMark);
          onWarning(minMark, Array.from(firedWarnings));
        }
      });

      let severity = 'normal';
      if (remainingMs <= 60 * 1000) {
        severity = 'critical';
      } else if (remainingMs <= 15 * 60 * 1000) {
        severity = 'warning';
      }

      onTick({
        remainingMs: remainingMs,
        formatted: formatDuration(remainingMs),
        severity: severity
      });

      if (remainingMs <= 0) {
        expired = true;
        stop();
        onExpire();
      }
    }

    function handleVisibilityChange() {
      if (!document.hidden && !expired) {
        check();
      }
    }

    function start() {
      stop();
      check();
      if (!expired) {
        intervalId = window.setInterval(check, 500);
        document.addEventListener('visibilitychange', handleVisibilityChange);
      }
    }

    function stop() {
      if (intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    }

    return {
      start: start,
      stop: stop,
      getRemainingMs: function () {
        return Math.max(0, endTimestamp - Date.now());
      }
    };
  }

  App.Timer = {
    createTimer: createTimer,
    formatDuration: formatDuration,
    formatElapsedReadable: formatElapsedReadable
  };
})(typeof window !== 'undefined' ? window : globalThis);
