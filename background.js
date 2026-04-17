/**
 * background.js — Service Worker
 * Gestiona las reglas dinámicas de declarativeNetRequest para modificar
 * el header User-Agent en requests hacia geoguessr.com.
 */

// ID único para la regla dinámica (debe ser un entero positivo)
const RULE_ID = 1;

// User-Agent personalizado que emula el cliente Steam/Electron de GeoGuessr
const CUSTOM_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) geoguessr-steam-edition/1.0.0 Chrome/146.0.7680.188 Electron/41.2.1 Safari/537.36";

// Rutas de íconos según estado
const ICONS = {
  active: {
    16:  "icons/active_16.png",
    48:  "icons/active_48.png",
    128: "icons/active_128.png",
  },
  inactive: {
    16:  "icons/inactive_16.png",
    48:  "icons/inactive_48.png",
    128: "icons/inactive_128.png",
  },
};

/**
 * Actualiza el ícono de la extensión según el estado activo/inactivo.
 * @param {boolean} isActive
 */
function updateIcon(isActive) {
  chrome.action.setIcon({ path: isActive ? ICONS.active : ICONS.inactive });
  chrome.action.setTitle({
    title: isActive ? "GeoGuessr UA Spoofer — Activo" : "GeoGuessr UA Spoofer — Inactivo",
  });
}

/**
 * Activa la regla dinámica que modifica el header User-Agent.
 * Elimina cualquier regla anterior con el mismo ID antes de agregar la nueva.
 */
async function enableRule() {
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: [RULE_ID],
    addRules: [
      {
        id: RULE_ID,
        priority: 1,
        action: {
          type: "modifyHeaders",
          requestHeaders: [
            {
              header: "user-agent",
              operation: "set",
              value: CUSTOM_USER_AGENT,
            },
          ],
        },
        condition: {
          // Coincide con cualquier URL que contenga geoguessr.com (incluyendo subdominios)
          urlFilter: "||geoguessr.com",
          resourceTypes: [
            "main_frame",
            "sub_frame",
            "xmlhttprequest",
            "script",
            "stylesheet",
            "image",
            "font",
            "object",
            "media",
            "websocket",
            "other",
          ],
        },
      },
    ],
  });

  console.log("[GeoGuessr UA Spoofer] Regla activada.");
  updateIcon(true);
}

/**
 * Desactiva la regla dinámica eliminándola por su ID.
 */
async function disableRule() {
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: [RULE_ID],
  });

  console.log("[GeoGuessr UA Spoofer] Regla desactivada.");
  updateIcon(false);
}

/**
 * Inicializa el estado al arrancar el service worker.
 * Lee el estado guardado en storage y aplica la regla correspondiente.
 */
async function initialize() {
  const { enabled } = await chrome.storage.local.get({ enabled: false });
  console.log(`[GeoGuessr UA Spoofer] Inicializando — estado: ${enabled ? "activo" : "inactivo"}`);

  if (enabled) {
    await enableRule();
  } else {
    // Asegurar que no haya reglas residuales al iniciar desactivado
    await disableRule();
  }
}

// ─── Listeners ───────────────────────────────────────────────────────────────

/**
 * Al instalar o actualizar la extensión, inicializar el estado.
 */
chrome.runtime.onInstalled.addListener(async () => {
  console.log("[GeoGuessr UA Spoofer] Extensión instalada/actualizada.");
  await initialize();
});

/**
 * Al arrancar el service worker (p.ej. después de que el navegador se reinicia),
 * restaurar el estado guardado.
 */
chrome.runtime.onStartup.addListener(async () => {
  await initialize();
});

/**
 * Escucha mensajes del popup para cambiar el estado de la extensión.
 * Mensaje esperado: { action: "setState", enabled: boolean }
 */
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.action === "setState") {
    const { enabled } = message;

    // Guardar el nuevo estado en storage
    chrome.storage.local.set({ enabled }).then(async () => {
      if (enabled) {
        await enableRule();
      } else {
        await disableRule();
      }
      sendResponse({ success: true, enabled });
    });

    // Retornar true para indicar respuesta asíncrona
    return true;
  }
});
