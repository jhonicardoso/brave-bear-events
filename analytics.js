(() => {
  const id = "G-NGX6FHMRV6";
  const preferenceKey = "bravebear.analyticsConsent";
  const disableKey = "ga-disable-" + id;
  let preference = null;
  let loaded = false;

  try {
    preference = localStorage.getItem(preferenceKey);
  } catch {
    // Keep the choice in memory if storage is unavailable.
  }

  function applyConsent() {
    window[disableKey] = preference !== "accepted";
    if (window[disableKey] || loaded) return;

    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      if (!window[disableKey]) window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });

    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    document.head.append(tag);
  }

  applyConsent();

  const settings = document.createElement("button");
  settings.type = "button";
  settings.className = "analytics-cookie-settings";
  settings.textContent = "Preferências de cookies";

  const panel = document.createElement("section");
  panel.className = "analytics-cookie-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-labelledby", "cookie-title");
  panel.hidden = preference === "accepted" || preference === "rejected";
  panel.innerHTML = `
    <div class="cookie-copy">
      <p class="cookie-eyebrow">Sua privacidade, sua escolha</p>
      <h2 id="cookie-title">Cookies sob seu controle</h2>
      <p class="cookie-text">Usamos cookies necessários para o site funcionar e, com sua autorização, recursos analíticos. Você pode aceitar, rejeitar ou escolher por categoria. Consulte o <a href="contato.html">Aviso de Privacidade</a>.</p>
      <div class="cookie-options" hidden>
        <label class="cookie-option">
          <input type="checkbox" checked disabled />
          <span><b>Necessários</b> Mantêm o site funcionando. Sempre ativos.</span>
        </label>
        <label class="cookie-option">
          <input type="checkbox" data-category="analytics" />
          <span><b>Análise</b> Google Analytics, para medir o uso do site.</span>
        </label>
      </div>
    </div>
    <div class="cookie-actions">
      <button type="button" class="cookie-accept" data-consent="accepted">Aceitar todos</button>
      <button type="button" class="cookie-reject" data-consent="rejected">Rejeitar</button>
      <button type="button" class="cookie-customize" aria-expanded="false">Personalizar</button>
    </div>
  `;

  const options = panel.querySelector(".cookie-options");
  const analyticsToggle = panel.querySelector("[data-category=analytics]");
  const customize = panel.querySelector(".cookie-customize");

  function choose(value) {
    preference = value;
    try {
      localStorage.setItem(preferenceKey, preference);
    } catch {
      // Apply the choice to the current page even without storage.
    }
    applyConsent();
    panel.hidden = true;
    settings.focus();
  }

  settings.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    if (!panel.hidden) {
      analyticsToggle.checked = preference === "accepted";
      panel.querySelector(".cookie-accept")?.focus();
    }
  });
  customize.addEventListener("click", () => {
    if (options.hidden) {
      options.hidden = false;
      analyticsToggle.checked = preference === "accepted";
      customize.setAttribute("aria-expanded", "true");
      customize.textContent = "Salvar minhas escolhas";
      return;
    }
    choose(analyticsToggle.checked ? "accepted" : "rejected");
  });
  for (const button of panel.querySelectorAll("[data-consent]")) {
    button.addEventListener("click", () => choose(button.dataset.consent));
  }

  (document.querySelector("footer") || document.body).append(settings);
  document.body.append(panel);

  document.addEventListener("click", (event) => {
    if (window[disableKey] || !(event.target instanceof Element)) return;
    const link = event.target.closest("a[href]");
    if (!(link instanceof HTMLAnchorElement)) return;
    const hostname = link.hostname;
    if (hostname === "wa.me" || hostname === "api.whatsapp.com") {
      window.gtag("event", "whatsapp_click");
    }
  });
})();
