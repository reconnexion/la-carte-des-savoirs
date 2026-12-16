import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import type { I18nProvider } from '@refinedev/core';
import { englishMessages, frenchMessages, mergeMessages } from '@activitypods/refine-antd';

import en from './locales/en.json';
import fr from './locales/fr.json';

const APP_LANG = (import.meta.env.VITE_APP_LANG as string) || 'fr';

i18next.use(initReactI18next).init({
  resources: {
    en: { translation: mergeMessages(englishMessages, en) },
    fr: { translation: mergeMessages(frenchMessages, fr) }
  },
  lng: APP_LANG,
  fallbackLng: 'en',
  interpolation: { escapeValue: false }
});

/**
 * Language is fixed per deployment (via VITE_APP_LANG) -- there is no in-app language switcher.
 * `changeLocale` is still wired up (it's part of Refine's `I18nProvider` contract) but nothing
 * in this app calls it today.
 *
 * The app's own screens keep their hardcoded French strings: the locale files only cover the
 * strings rendered by Refine itself (notifications, buttons), and override some of `@activitypods/refine-antd`.
 */
export const i18nProvider: I18nProvider = {
  // Refine calls `translate(key, options, defaultMessage)` for its own built-in strings (and so
  // do `LoginPage` / `BackgroundChecks`) -- forwarding the third argument as i18next's
  // `defaultValue` means a key we haven't translated falls back to that English default rather
  // than rendering the raw key. Refine also uses a `translate(key, defaultMessage)` shorthand
  // (e.g. `translate('location.location', 'location')` for a resource's name in notifications),
  // where the second argument is the default message itself, not an options object.
  translate: (key: string, options?: any, defaultMessage?: string) =>
    typeof options === 'string'
      ? (i18next.t(key, { defaultValue: options }) as string)
      : (i18next.t(key, { ...options, defaultValue: defaultMessage }) as string),
  changeLocale: (lang: string) => i18next.changeLanguage(lang),
  getLocale: () => i18next.language
};

export default i18next;
