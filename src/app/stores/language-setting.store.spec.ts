import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { UiLanguage } from '../models/language-setting.models';
import { prefixStorageKey } from '../utils/store.utils';
import { LanguageSettingStore } from './language-setting.store';

describe('LanguageSettingStore', () => {
  function create(browserLanguage: string | undefined, keepStorage = false) {
    TestBed.resetTestingModule();
    if (!keepStorage) {
      localStorage.clear();
    }
    TestBed.configureTestingModule({
      providers: [
        {
          provide: TranslateService,
          useValue: {
            getBrowserCultureLang: () => browserLanguage,
            use: vi.fn(() => of({})),
            instant: (key: string) => key,
          },
        },
      ],
    });
    const store = TestBed.inject(LanguageSettingStore);
    TestBed.tick();
    return store;
  }

  beforeEach(() => localStorage.clear());
  afterAll(() => localStorage.clear());

  it('follows the browser language, including regional Japanese codes', () => {
    expect(create('ja').uiLanguage()).toBe(UiLanguage.JA);
    expect(create('ja-JP').uiLanguage()).toBe(UiLanguage.JA);
    expect(create('zh-TW').uiLanguage()).toBe(UiLanguage.ZH_TW);
  });

  it('maps the Traditional Chinese codes to zh-TW (zh, zh-Hant, zh-Hant-TW, zh-HK, zh-MO)', () => {
    for (const code of [
      'zh',
      'zh-Hant',
      'zh-Hant-TW',
      'zh-HK',
      'zh-MO',
      'zh_TW',
    ]) {
      expect(create(code).uiLanguage(), code).toBe(UiLanguage.ZH_TW);
    }
  });

  it('uses English for Simplified Chinese (zh-CN, zh-Hans, zh-SG)', () => {
    for (const code of ['zh-CN', 'zh-Hans', 'zh-Hans-CN', 'zh-SG']) {
      expect(create(code).uiLanguage(), code).toBe(UiLanguage.EN);
    }
  });

  it('uses English when the browser language is not supported', () => {
    expect(create('fr').uiLanguage()).toBe(UiLanguage.EN);
  });

  it('saves the chosen language under the prefixed key', () => {
    const store = create('en');
    store.set('uiLanguage', UiLanguage.JA);
    TestBed.tick();
    expect(
      JSON.parse(localStorage.getItem(prefixStorageKey('languageSetting'))!),
    ).toEqual({ uiLanguage: 'ja' });
  });

  it('reads Japanese saved as "jp" (the old code) as "ja"', () => {
    localStorage.setItem(
      prefixStorageKey('languageSetting'),
      JSON.stringify({ uiLanguage: 'jp' }),
    );
    expect(create('en', true).uiLanguage()).toBe(UiLanguage.JA);
  });
});
