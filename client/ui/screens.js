 
const SCREENS = ["join", "lobby", "game", "pause"];

let currentScreen = null;

/**
 * Show a screen by name
 * @param {"join" | "lobby" | "game" | "pause"} name
 */
export function showScreen(name) {
  if (!SCREENS.includes(name)) {
    throw new Error(`Unknown screen: ${name}`);
  }

  SCREENS.forEach((screen) => {
    const el = document.getElementById(`screen-${screen}`);
    if (!el) return;

    if (screen === name) {
      el.classList.remove("hidden");
      el.classList.add("active");
    } else {
      el.classList.add("hidden");
      el.classList.remove("active");
    }
  });

  currentScreen = name;
}

/**
 * Get current active screen
 */
export function getCurrentScreen() {
  return currentScreen;
}
