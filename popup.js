/**
 * popup.js — Lógica del popup
 * Lee el estado guardado, actualiza la UI y comunica cambios al service worker.
 */

// ─── Referencias al DOM ───────────────────────────────────────────────────────
const toggleSwitch = document.getElementById("toggleSwitch");
const toggleCard   = document.getElementById("toggleCard");
const statusBar    = document.getElementById("statusBar");
const statusText   = document.getElementById("statusText");

// ─── Helpers de UI ────────────────────────────────────────────────────────────

/**
 * Actualiza todos los elementos visuales del popup según el estado activo/inactivo.
 * @param {boolean} isActive
 */
function applyUIState(isActive) {
  toggleSwitch.checked = isActive;

  if (isActive) {
    toggleCard.classList.add("active");
    statusBar.classList.add("active");
    statusText.textContent = "Activo — User-Agent modificado";
  } else {
    toggleCard.classList.remove("active");
    statusBar.classList.remove("active");
    statusText.textContent = "Inactivo — User-Agent sin modificar";
  }
}

// ─── Inicialización ───────────────────────────────────────────────────────────

/**
 * Al abrir el popup, leer el estado guardado en storage y reflejar en la UI.
 */
async function init() {
  const { enabled } = await chrome.storage.local.get({ enabled: false });
  applyUIState(enabled);
}

// ─── Eventos ──────────────────────────────────────────────────────────────────

/**
 * Cuando el usuario cambia el toggle, enviar el nuevo estado al service worker.
 */
toggleSwitch.addEventListener("change", async () => {
  const newState = toggleSwitch.checked;

  // Actualizar UI inmediatamente para respuesta visual
  applyUIState(newState);

  // Comunicar el cambio al background service worker
  chrome.runtime.sendMessage(
    { action: "setState", enabled: newState },
    (response) => {
      if (chrome.runtime.lastError) {
        console.error("[popup] Error al comunicar con background:", chrome.runtime.lastError.message);
        // Revertir UI en caso de error
        applyUIState(!newState);
        return;
      }

      if (!response?.success) {
        console.warn("[popup] El background reportó un fallo.");
        applyUIState(!newState);
      }
    }
  );
});

// ─── Arranque ─────────────────────────────────────────────────────────────────
init();
