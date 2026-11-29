export interface LanguageSetting {
  uiLanguage: UiLanguage;
}

export enum UiLanguage {
  EN = 'en',
  ZH_TW = 'zh-TW',
  JP = 'jp',
}

export const SUPPORTED_LANGUAGES: { id: UiLanguage; name: string }[] = [
  { id: UiLanguage.EN, name: 'English' },
  { id: UiLanguage.ZH_TW, name: '繁體中文' },
  { id: UiLanguage.JP, name: '日本語' },
];
