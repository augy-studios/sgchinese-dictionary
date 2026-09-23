'use strict';

// Service worker registration and the "new version is ready" bar. The one
// place the site registers its worker. Classic script, wrapped so its state
// stays out of the shared global scope.

(function () {
  const SW_URL = "/sw.js";

  let registration = null;
  let waitingWorker = null;
  let reloading = false;
  // For this page view only. Never stored: "Not now" means not now.
  let dismissed = false;

  function watchForUpdate() {
    if (!registration) return;

    // A worker already waiting when the page opened. This is the ordinary case
    // on the second page view after a deploy; without it the bar would only
    // reach somebody who had the page open when the new worker finished
    // installing.
    if (registration.waiting && navigator.serviceWorker.controller) {
      waitingWorker = registration.waiting;
      render();
    }

    registration.addEventListener("updatefound", () => {
      const installing = registration.installing;
      if (!installing) return;

      installing.addEventListener("statechange", () => {
        // `installed` with a controller present means an update. With no
        // controller it is a first install, and there is nothing to prompt
        // about.
        if (installing.state === "installed" && navigator.serviceWorker.controller) {
          waitingWorker = registration.waiting ?? installing;
          render();
        }
      });
    });

    // The browser only checks for a new worker on navigation, and this is a
    // single page app. Coming back to a tab left open since yesterday is the
    // moment to look.
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible" || !navigator.onLine) return;
      registration.update().catch(() => {});
    });
  }

  function registerWorker() {
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker
      .register(SW_URL)
      .then((reg) => {
        registration = reg;
        watchForUpdate();
      })
      .catch((cause) => {
        // A refused registration is not a reason to break the page. Private
        // browsing in some browsers, and any http origin that is not
        // localhost, land here.
        console.warn("service worker registration failed:", cause);
      });

    // The swap, once somebody has accepted it. Reloading here rather than in
    // the click handler means the reload is served by the new worker, not the
    // one being replaced. The flag guards against controllerchange firing
    // twice and starting a reload loop.
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (reloading) return;
      reloading = true;
      window.location.reload();
    });
  }

  function render() {
    const existing = document.querySelector(".update-notice");

    if (!waitingWorker || dismissed) {
      existing?.remove();
      return;
    }

    const bar = existing ?? document.createElement("div");
    bar.className = "update-notice";
    // status, not alert: nothing is wrong.
    bar.setAttribute("role", "status");
    bar.setAttribute("aria-label", "Update");
    bar.innerHTML = `
      <div class="update-notice-inner">
        <p>A new version of SG Chinese Dictionary is ready.</p>
        <button type="button" class="btn-page btn-primary" data-sw-update>Reload</button>
        <button type="button" class="btn-page" data-sw-later>Not now</button>
      </div>
    `;

    bar.querySelector("[data-sw-update]").addEventListener("click", () => {
      // The only place anything asks for skipWaiting. The reload happens on
      // controllerchange, not here.
      waitingWorker?.postMessage("skip-waiting");
    });

    bar.querySelector("[data-sw-later]").addEventListener("click", () => {
      dismissed = true;
      render();
    });

    if (!existing) document.body.prepend(bar);
  }

  // Registration on load, not immediately: installing fetches everything the
  // worker precaches, and starting that while the page is still fetching its
  // own assets makes a first visit slower for no gain.
  if (document.readyState === "complete") registerWorker();
  else window.addEventListener("load", registerWorker, { once: true });
})();
