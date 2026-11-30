(() => {
  const installButton = document.getElementById('installApp');
  const standaloneQuery = window.matchMedia('(display-mode: standalone)');
  let installPrompt = null;

  const isNativeApp = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());

  const isInstalledApp = () =>
    isNativeApp ||
    standaloneQuery.matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    window.navigator.standalone === true;

  const updateInstallButton = () => {
    if (!installButton) return;
    // O botão só existe na experiência aberta pelo navegador.
    installButton.hidden = isInstalledApp();
  };

  updateInstallButton();
  standaloneQuery.addEventListener?.('change', updateInstallButton);
  window.addEventListener('pageshow', updateInstallButton);

  if (!isNativeApp && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(error => {
        console.warn('Pet Life: não foi possível registrar o modo instalável.', error);
      });
    });
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    updateInstallButton();
  });

  if (installButton) {
    installButton.addEventListener('click', async () => {
      if (isInstalledApp()) {
        updateInstallButton();
        return;
      }

      if (installPrompt) {
        installPrompt.prompt();
        const choice = await installPrompt.userChoice;
        installPrompt = null;
        if (choice?.outcome === 'accepted') installButton.hidden = true;
        return;
      }

      const ua = navigator.userAgent || '';
      const isIOS = /iphone|ipad|ipod/i.test(ua);
      const isAndroid = /android/i.test(ua);
      let instructions;
      if (isIOS) {
        instructions = 'Para instalar o Pet Life no iPhone/iPad:\n1. Abra este site no Safari.\n2. Toque em Compartilhar.\n3. Escolha “Adicionar à Tela de Início”.';
      } else if (isAndroid) {
        instructions = 'O navegador ainda não liberou a instalação automática.\n\nNo Chrome: toque no menu ⋮ e procure “Instalar aplicativo” ou “Adicionar à tela inicial”.\n\nSe essa opção também não aparecer, atualize a página e confirme que está usando o endereço HTTPS do Pet Life no Chrome.';
      } else {
        instructions = 'A instalação automática ainda não está disponível neste navegador. Tente pelo Chrome ou Edge atualizado e use o menu do navegador para instalar o Pet Life.';
      }
      window.alert(instructions);
    });
  }

  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    updateInstallButton();
    if (installButton) installButton.hidden = true;
  });
})();
