/**
 * PBN Navigation Module
 * Handles screen transitions, history, animations, and UI state
 */

const Navigation = (() => {
  const state = {
    currentScreen: null,
    previousScreen: null,
    history: [],
    maxHistory: 10,
    transitionSpeed: 300,
    animationType: 'fade' // fade, slide, scale
  };

  const screens = {
    splash: '#splash',
    menu: '#menu',
    login: '#login',
    register: '#register',
    feed: '#feed',
    directory: '#directory',
    profile: '#profile'
  };

  /**
   * Initialize navigation system
   */
  function init(options = {}) {
    state.transitionSpeed = options.transitionSpeed || 300;
    state.animationType = options.animationType || 'fade';
    
    // Add transition class to app container
    const app = document.getElementById('app');
    if (app) {
      app.style.setProperty('--transition-speed', `${state.transitionSpeed}ms`);
    }

    // Handle back button
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' || (e.key === 'ArrowLeft' && e.altKey)) {
        goBack();
      }
    });

    // Prevent touch swipe conflicts
    let touchStartX = 0;
    document.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
    }, false);

    document.addEventListener('touchend', (e) => {
      const touchEndX = e.changedTouches[0].clientX;
      if (touchEndX < touchStartX - 50) {
        // Swiped left
      } else if (touchEndX > touchStartX + 50) {
        // Swiped right - could trigger back
      }
    }, false);
  }

  /**
   * Show a specific screen with animation
   */
  function show(screenName, options = {}) {
    const screenEl = document.querySelector(screens[screenName]);
    if (!screenEl) {
      console.error(`Screen "${screenName}" not found`);
      return;
    }

    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => {
      screen.classList.remove('active');
    });

    // Update history
    if (state.currentScreen !== screenName) {
      state.previousScreen = state.currentScreen;
      state.currentScreen = screenName;
      
      if (state.history[state.history.length - 1] !== screenName) {
        state.history.push(screenName);
        if (state.history.length > state.maxHistory) {
          state.history.shift();
        }
      }
    }

    // Apply animation
    if (!options.instant) {
      screenEl.style.animation = `${state.animationType}In ${state.transitionSpeed}ms ease forwards`;
    }

    // Show screen
    screenEl.classList.add('active');

    // Dispatch custom event
    document.dispatchEvent(new CustomEvent('screen-changed', {
      detail: { screen: screenName, previous: state.previousScreen }
    }));

    // Callback
    if (options.onComplete) {
      setTimeout(options.onComplete, state.transitionSpeed);
    }

    return screenEl;
  }

  /**
   * Go back to previous screen
   */
  function goBack() {
    if (state.history.length > 1) {
      state.history.pop();
      const prevScreen = state.history[state.history.length - 1];
      show(prevScreen);
    }
  }

  /**
   * Check if a screen is currently active
   */
  function isActive(screenName) {
    return state.currentScreen === screenName;
  }

  /**
   * Get navigation history
   */
  function getHistory() {
    return [...state.history];
  }

  /**
   * Clear history
   */
  function clearHistory() {
    state.history = [];
    state.currentScreen = null;
    state.previousScreen = null;
  }

  /**
   * Pre-load resources for a screen
   */
  function preload(screenName) {
    const screenEl = document.querySelector(screens[screenName]);
    if (screenEl) {
      // Trigger any preload handlers
      const event = new CustomEvent('screen-preload', { detail: { screen: screenName } });
      screenEl.dispatchEvent(event);
    }
  }

  /**
   * Register custom screens
   */
  function registerScreen(name, selector) {
    screens[name] = selector;
  }

  /**
   * Get current screen name
   */
  function getCurrent() {
    return state.currentScreen;
  }

  /**
   * Get screen element
   */
  function getScreen(screenName) {
    return document.querySelector(screens[screenName]);
  }

  /**
   * Set animation type
   */
  function setAnimation(type) {
    state.animationType = type;
  }

  // Public API
  return {
    init,
    show,
    goBack,
    isActive,
    getHistory,
    clearHistory,
    preload,
    registerScreen,
    getCurrent,
    getScreen,
    setAnimation,
    // Direct navigation functions for backward compatibility
    splash: () => show('splash'),
    menu: () => show('menu'),
    login: () => show('login'),
    register: () => show('register'),
    feed: () => show('feed'),
    directory: () => show('directory'),
    profile: () => show('profile')
  };
})();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Navigation;
}
