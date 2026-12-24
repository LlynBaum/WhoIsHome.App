import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

import en from '@/constants/locales/en.json';
import de from '@/constants/locales/de.json';

export type SupportedLanguage = 'en' | 'de';

export function resolveSystemLanguage(): SupportedLanguage {
    const code = Localization.getLocales()[0]?.languageCode?.toLowerCase();
    if (code && code.startsWith('de')) {
        return 'de';
    }
    return 'en';
}

i18n.use(initReactI18next).init({
    fallbackLng: 'en',
    lng: resolveSystemLanguage(),
    resources: {
        en: { translation: en },
        de: { translation: de },
    },
    interpolation: {
        escapeValue: false,
    },
});

export default i18n;