/* Shared Hindi interface and push-to-talk commands for MEMOCARE. */
(function () {
  if (window.MemoLanguage) return;
  const visualStyles = document.createElement('link');
  visualStyles.rel = 'stylesheet';
  visualStyles.href = new URL('ambient-visuals.css', document.currentScript?.src || window.location.href).href;
  document.head.appendChild(visualStyles);
  const fileName = window.location.pathname.split('/').pop().replace(/\.html$/i, '') || 'index';
  document.documentElement.dataset.memocarePage = window.location.pathname.includes('/games/') ? 'games' : fileName;
  const googleStyle = document.createElement('style');
  googleStyle.textContent = 'body{top:0!important}.goog-te-banner-frame.skiptranslate,.goog-te-balloon-frame.skiptranslate,#goog-gt-tt,.goog-te-menu-frame,.goog-te-gadget,.goog-logo-link,.goog-te-gadget-icon,.VIpgJd-ZVi9od-aZ2wEe-wOHMyf,.VIpgJd-ZVi9od-ORHb-OEVmcd{display:none!important}#memocareTranslate{display:none!important}';
  document.head.appendChild(googleStyle);
  const translations = {
    'Home':'होम', 'Routine':'दिनचर्या', 'Medicines':'दवाइयाँ', 'Medicine':'दवा',
    'Calendar':'कैलेंडर', 'Alarms':'अलार्म', 'Safety':'सुरक्षा', 'Family':'परिवार',
    'Contacts':'संपर्क', 'Games':'खेल', 'AI':'सहायक', 'Back':'वापस', 'Close':'बंद करें',
    'Save':'सहेजें', 'Cancel':'रद्द करें', 'Delete':'हटाएँ', 'Edit':'बदलें', 'Add':'जोड़ें',
    'Sign out':'साइन आउट', 'Change Name':'नाम बदलें', 'My Account':'मेरा खाता',
    'Voice language':'आवाज़ की भाषा', 'English':'अंग्रेज़ी', 'Hindi':'हिन्दी',
    'Set as HOME':'घर के रूप में सेट करें', 'Map Pointer':'नक्शा सूचक', 'Share Location':'स्थान साझा करें',
    'Simulate Alert':'अलर्ट जाँचें', 'Manual Location':'मैन्युअल स्थान', 'Safety Radius':'सुरक्षा सीमा',
    'Audio Alert':'ऑडियो अलर्ट', 'Alert Paused':'अलर्ट रुका है', 'Stop Alert':'अलर्ट रोकें',
    'Set Location':'स्थान सेट करें', 'Update Radius':'सीमा बदलें', 'Emergency':'आपातकाल',
    'Add Routine':'दिनचर्या जोड़ें', 'Save routine':'दिनचर्या सहेजें', 'Add Appointment':'मुलाकात जोड़ें',
    'Save appointment':'मुलाकात सहेजें', 'Previous':'पिछला', 'Next':'अगला',
    'Choose the language used for spoken guidance and alerts.':'बोली जाने वाली सहायता और अलर्ट की भाषा चुनें।',
    'Your name':'आपका नाम', 'Voice commands':'आवाज़ आदेश', 'Listening…':'सुन रहा है…',
    'Memory Cards Game':'मेमोरी कार्ड खेल', 'Memory Cards':'मेमोरी कार्ड',
    'Jigsaw Puzzle':'जिगसॉ पहेली', 'Word Search':'शब्द खोज', 'New Puzzle':'नई पहेली',
    'New Game':'नया खेल', 'Score:':'अंक:', 'Moves:':'चालें:', 'Matched:':'मिले हुए जोड़े:',
    'Pieces Placed:':'रखे गए टुकड़े:', 'Puzzle Grid':'पहेली ग्रिड', 'Pieces to Place':'रखने के लिए टुकड़े',
    'Shuffle Pieces':'टुकड़े मिलाएँ', 'You':'आप', 'Player':'खिलाड़ी', 'Bot':'बॉट', 'Computer':'कंप्यूटर',
    'Last Number Called':'आखिरी बुलाया गया नंबर', 'Call Next Number':'अगला नंबर बुलाएँ',
    'Called numbers: none yet':'अभी कोई नंबर नहीं बुलाया गया है', 'Bingo':'बिंगो'
  };
  const originals = new WeakMap();
  const attrs = ['placeholder', 'title', 'aria-label'];
  const isHindi = () => {
    if (window.memoAccount && memoAccount.language() === 'hi') return true;
    const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
    return match ? decodeURIComponent(match[1]) === '/en/hi' : false;
  };
  const translate = value => translations[value.trim()] || value;

  function applyLanguage(root = document.body) {
    const hindi = isHindi();
    document.documentElement.lang = hindi ? 'hi' : 'en';
    if (!root) return;
    // Some embedded webviews do not expose NodeFilter as a global.  Using the
    // numeric fallbacks keeps the English/Hindi switch safe in those browsers.
    const nodeFilter = window.NodeFilter || { SHOW_TEXT: 4, FILTER_ACCEPT: 1, FILTER_REJECT: 2 };
    const walker = document.createTreeWalker(root, nodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        return parent && !['SCRIPT', 'STYLE', 'TEXTAREA', 'OPTION'].includes(parent.tagName) && node.nodeValue.trim()
          ? nodeFilter.FILTER_ACCEPT : nodeFilter.FILTER_REJECT;
      }
    });
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      if (!originals.has(node)) originals.set(node, node.nodeValue);
      node.nodeValue = hindi ? translate(originals.get(node)) : originals.get(node);
    });
    root.querySelectorAll && root.querySelectorAll('*').forEach(element => attrs.forEach(attr => {
      if (!element.hasAttribute(attr)) return;
      const key = `attr:${attr}`;
      let saved = originals.get(element);
      if (!saved) { saved = {}; originals.set(element, saved); }
      if (!(key in saved)) saved[key] = element.getAttribute(attr);
      element.setAttribute(attr, hindi ? translate(saved[key]) : saved[key]);
    }));
  }

  // The translation element translates the entire rendered page, including
  // headings, cards, buttons, form labels, footer text, and future content.
  // It is only loaded for Hindi; English is always the original source page.
  function translateWholePage() {
    if (!isHindi() || window.google?.translate || document.getElementById('memocareTranslate')) return;
    const holder = document.createElement('div');
    holder.id = 'memocareTranslate'; holder.style.cssText = 'position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden';
    document.body.appendChild(holder);
    window.googleTranslateElementInit = () => new google.translate.TranslateElement({ pageLanguage: 'en', includedLanguages: 'en,hi', autoDisplay: false }, 'memocareTranslate');
    const script = document.createElement('script');
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.async = true; document.head.appendChild(script);
  }

  let started = false;
  const start = () => {
    if (started || !document.body) return;
    started = true;
    applyLanguage(); translateWholePage();
  };
  document.addEventListener('memocare:languagechange', () => requestAnimationFrame(() => { applyLanguage(); translateWholePage(); }));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
  // Browsers can restore an old page from the back/forward cache without
  // running its scripts again. Reloading that cached page preserves the saved
  // Hindi preference instead of showing a stale English version.
  window.addEventListener('pageshow', event => {
    if (event.persisted && isHindi()) window.location.reload();
  });
  window.MemoLanguage = { apply: applyLanguage };
})();
