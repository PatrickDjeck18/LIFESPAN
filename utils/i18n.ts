import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { NativeModules, Platform } from 'react-native';

import en from '../constants/locales/en.json';
import es from '../constants/locales/es.json';
import fr from '../constants/locales/fr.json';
import ja from '../constants/locales/ja.json';
import de from '../constants/locales/de.json';

const resources = {
  en: { translation: en },
  es: { translation: es },
  fr: { translation: fr },
  ja: { translation: ja },
  de: { translation: de },
};

const getDeviceLocale = (): string => {
  // 1: Intl (Hermes/Web) - Most reliable for dynamic language changes
  try {
    if (typeof Intl !== 'undefined') {
      const locale = Intl.DateTimeFormat().resolvedOptions().locale;
      if (locale) return locale.split('-')[0].split('_')[0];
    }
  } catch (intlErr) {
    // ignore
  }

  // 2: React Native NativeModules (iOS/Android) - Direct OS query
  try {
    if (Platform.OS === 'ios') {
      const settings = NativeModules.SettingsManager?.settings;
      const locale = settings?.AppleLocale || settings?.AppleLanguages?.[0];
      if (locale) return locale.split('_')[0].split('-')[0];
    } else if (Platform.OS === 'android') {
      const locale = NativeModules.I18nManager?.localeIdentifier;
      if (locale) return locale.split('_')[0].split('-')[0];
    }
  } catch (err) {
    // ignore
  }

  // 3: Expo Localization
  try {
    const Localization = require('expo-localization');
    const locales = Localization.getLocales();
    if (locales && locales.length > 0) {
      const code = locales[0].languageCode;
      if (code) return code.split('-')[0].split('_')[0];
    }
  } catch (e) {
    // ignore
  }
  
  return 'en';
};

const getLanguage = () => {
  const code = getDeviceLocale();
  return resources[code as keyof typeof resources] ? code : 'en';
};

export const updateLanguage = () => {
  const currentLang = getLanguage();
  if (i18n.language !== currentLang) {
    i18n.changeLanguage(currentLang);
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: getLanguage(),
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
