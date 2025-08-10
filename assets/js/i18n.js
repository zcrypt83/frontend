
const translations = {};
let currentLanguage = 'en';

async function loadTranslations(lang) {
    try {
        const response = await fetch(`./assets/locales/${lang}.json`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        translations[lang] = await response.json();
        currentLanguage = lang;
        applyTranslations();
    } catch (error) {
        console.error(`Could not load translations for ${lang}:`, error);
    }
}

function applyTranslations() {
    document.querySelectorAll('[data-translate]').forEach(element => {
        const key = element.getAttribute('data-translate');
        if (translations[currentLanguage] && translations[currentLanguage][key]) {
            element.textContent = translations[currentLanguage][key];
        } else {
            // Fallback to English if translation is missing
            if (translations['en'] && translations['en'][key]) {
                element.textContent = translations['en'][key];
            } else {
                console.warn(`Missing translation for key: ${key} in language: ${currentLanguage}`);
            }
        }
    });
}

function setLanguage(lang) {
    localStorage.setItem('preferredLanguage', lang);
    loadTranslations(lang);
}

function initializeLanguage() {
    const preferredLanguage = localStorage.getItem('preferredLanguage');
    const browserLanguage = navigator.language.split('-')[0]; // 'en-US' -> 'en'

    if (preferredLanguage) {
        loadTranslations(preferredLanguage);
    } else if (browserLanguage) {
        loadTranslations(browserLanguage);
    } else {
        loadTranslations('en'); // Default to English
    }
}

// Expose functions to the global scope if needed, or call initializeLanguage directly
// window.setLanguage = setLanguage;
// window.initializeLanguage = initializeLanguage;

// Call initializeLanguage when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', initializeLanguage);
