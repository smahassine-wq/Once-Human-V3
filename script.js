// --- i18n Logic ---
let currentLang = 'en';
let messageQueue = [];

function getNestedTranslation(obj, path) {
  return path.split('.').reduce((acc, part) => acc && acc[part], obj);
}

function updateTranslations() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const translation = getNestedTranslation(resources[currentLang], key);
    if (translation) {
      if (el.tagName === 'INPUT' && el.type === 'placeholder') {
        el.placeholder = translation;
      } else {
        el.innerHTML = translation.replace(/\n/g, '<br>');
      }
    }
  });
  
  // Update language selector text
  document.getElementById('current-lang').textContent = currentLang.toUpperCase();
}

function changeLanguage(lang) {
  currentLang = lang;
  updateTranslations();
  messageQueue = []; // Clear queue to use new language toasts
  document.getElementById('lang-menu').classList.add('hidden');
}

// --- Language Selector ---
document.getElementById('lang-btn').addEventListener('click', (e) => {
  e.stopPropagation();
  document.getElementById('lang-menu').classList.toggle('hidden');
});

document.addEventListener('click', () => {
  document.getElementById('lang-menu').classList.add('hidden');
});

// --- Player Count ---
let survivorsCount = 1311457;
const countElement = document.getElementById('survivors-count');

function formatNumber(num) {
  return num.toLocaleString('fr-FR').replace(/,/g, ' ');
}

async function fetchPlayerCount() {
  try {
    const res = await fetch('https://api.allorigins.win/get?url=' + encodeURIComponent('https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=2139460'));
    const data = await res.json();
    const parsed = JSON.parse(data.contents);
    if (parsed?.response?.player_count) {
      survivorsCount = parsed.response.player_count;
      countElement.textContent = formatNumber(survivorsCount);
    }
  } catch (e) {
    console.error('Error fetching player count:', e);
  }
}

fetchPlayerCount();
setInterval(() => {
  survivorsCount += Math.floor(Math.random() * 5) - 2;
  countElement.textContent = formatNumber(survivorsCount);
}, 5000);
setInterval(fetchPlayerCount, 5 * 60 * 1000);

// --- Audio Toggle ---
const audio = document.getElementById('bg-audio');
const audioBtn = document.getElementById('audio-btn');
let isMuted = false;
let hasInteracted = false;

audio.volume = 0.3;

function updateAudioIcon() {
  const iconMuted = document.getElementById('icon-muted');
  const iconUnmuted = document.getElementById('icon-unmuted');
  if (iconMuted && iconUnmuted) {
    if (isMuted) {
      iconMuted.classList.remove('hidden');
      iconUnmuted.classList.add('hidden');
    } else {
      iconMuted.classList.add('hidden');
      iconUnmuted.classList.remove('hidden');
    }
  }
}

function handleInteraction() {
  if (!hasInteracted) {
    hasInteracted = true;
    isMuted = false;
    audio.play().catch(e => {
      console.log("Autoplay blocked by browser. Waiting for user interaction.");
      isMuted = true;
    });
    updateAudioIcon();
  }
}

['click', 'keydown', 'touchstart', 'scroll'].forEach(evt => {
  document.addEventListener(evt, handleInteraction, { once: true });
});

audioBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  hasInteracted = true;
  isMuted = !isMuted;
  if (isMuted) {
    audio.pause();
  } else {
    audio.play();
  }
  updateAudioIcon();
});

// --- FAQ Accordion ---
document.querySelectorAll('.faq-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const content = btn.nextElementSibling;
    const icon = btn.querySelector('.faq-icon');
    
    // Toggle current
    if (content.style.maxHeight) {
      content.style.maxHeight = null;
      content.classList.remove('pb-5', 'opacity-100');
      content.classList.add('opacity-0');
      icon.classList.remove('rotate-180');
    } else {
      content.style.maxHeight = content.scrollHeight + 20 + "px";
      content.classList.add('pb-5', 'opacity-100');
      content.classList.remove('opacity-0');
      icon.classList.add('rotate-180');
    }
  });
});

// --- Toast Notifications ---
const toastEl = document.getElementById('toast');
const toastText = document.getElementById('toast-text');
const toastClose = document.getElementById('toast-close');

function getNextMessage() {
  if (messageQueue.length === 0) {
    const currentToasts = resources[currentLang]?.toasts || resources['en'].toasts;
    messageQueue = [...currentToasts].sort(() => Math.random() - 0.5);
  }
  return messageQueue.pop();
}

function showNextToast() {
  toastText.textContent = getNextMessage();
  toastEl.classList.remove('-translate-x-full', 'opacity-0');
  toastEl.classList.add('translate-x-0', 'opacity-100');

  setTimeout(() => {
    toastEl.classList.remove('translate-x-0', 'opacity-100');
    toastEl.classList.add('-translate-x-full', 'opacity-0');
  }, 5000);
}

setTimeout(showNextToast, 2000);
setInterval(showNextToast, 15000);

toastClose.addEventListener('click', () => {
  toastEl.classList.remove('translate-x-0', 'opacity-100');
  toastEl.classList.add('-translate-x-full', 'opacity-0');
});

// Initialize translations
updateTranslations();
