export interface LanguageSetting {
  uiLanguage: UiLanguage;
}

export enum UiLanguage {
  EN = 'en',
  ZH_TW = 'zh-TW',
  JA = 'ja',
}

export const SUPPORTED_LANGUAGES: { id: UiLanguage; name: string }[] = [
  { id: UiLanguage.EN, name: 'English' },
  { id: UiLanguage.ZH_TW, name: '繁體中文' },
  { id: UiLanguage.JA, name: '日本語' },
];
