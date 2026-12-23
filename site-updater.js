(() => {
  if (!("serviceWorker" in navigator)) return;
  let refreshing = false;

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (refreshing) return;
    refreshing = true;
    try {
      if (sessionStorage.getItem("zenus-update-reload") === "1") return;
      sessionStorage.setItem("zenus-update-reload", "1");
    } catch (_) {}
    location.reload();
  });

  window.addEventListener("load", async () => {
    try { setTimeout(() => sessionStorage.removeItem("zenus-update-reload"), 5000); } catch (_) {}
    try {
      const reg = await navigator.serviceWorker.register("./sw.js", {scope: "./"});
      const check = () => reg.update().catch(() => {});
      check();
      setInterval(check, 60000);
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") check();
      });
      reg.addEventListener("updatefound", () => {
        const worker = reg.installing;
        if (!worker) return;
        worker.addEventListener("statechange", () => {
          if (worker.state === "installed" && navigator.serviceWorker.controller)
            worker.postMessage("SKIP_WAITING");
        });
      });
      if (reg.waiting && navigator.serviceWorker.controller)
        reg.waiting.postMessage("SKIP_WAITING");
    } catch (err) {
      console.warn("ZenusGaming updater could not start:", err);
    }
  });
})();
