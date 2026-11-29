import {
  withDevtools,
  withStorageSync,
} from '@angular-architects/ngrx-toolkit';
import { DOCUMENT } from '@angular/common';
import { effect, inject } from '@angular/core';
import {
  patchState,
  signalStore,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';
import { TranslateService } from '@ngx-translate/core';
import {
  LanguageSetting,
  SUPPORTED_LANGUAGES,
  UiLanguage,
} from '../models/language-setting.models';
import { prefixStorageKey } from '../utils/store.utils';

const LANGUAGE_SETTING_KEY = 'languageSetting';

export function detectUiLanguage(browserLang: string | undefined): UiLanguage {
  const detected = browserLang as UiLanguage | undefined;
  if (detected && SUPPORTED_LANGUAGES.some(({ id }) => id === detected)) {
    return detected;
  }
  const primary = browserLang?.toLowerCase().split(/[-_]/)[0];
  if (primary === 'ja') {
    // Browsers also report Japanese as "ja-JP".
    return UiLanguage.JA;
  }
  return UiLanguage.EN;
}

function getInitialLanguageSetting(): LanguageSetting {
  const translateService = inject(TranslateService);
  return {
    uiLanguage: detectUiLanguage(translateService.getBrowserCultureLang()),
  };
}

export const LanguageSettingStore = signalStore(
  { providedIn: 'root', protectedState: false },
  withDevtools(LANGUAGE_SETTING_KEY),
  withStorageSync({
    key: prefixStorageKey(LANGUAGE_SETTING_KEY),
    parse(stateString: string) {
      const saved = JSON.parse(stateString);
      // Japanese used to be saved as "jp".
      if (saved?.uiLanguage === 'jp') {
        saved.uiLanguage = UiLanguage.JA;
      }
      return { ...getInitialLanguageSetting(), ...saved };
    },
  }),
  withState(() => getInitialLanguageSetting()),
  withMethods((store) => ({
    set<K extends keyof LanguageSetting>(key: K, value: LanguageSetting[K]) {
      patchState(store, (state) => ({ ...state, [key]: value }));
    },
  })),
  withHooks({
    onInit(store) {
      const translateService = inject(TranslateService);
      const document = inject(DOCUMENT);
      effect(() => {
        const language = store.uiLanguage();
        translateService.use(language).subscribe(() => {
          document.documentElement.lang = language;
          document.title = translateService.instant('meta.title');
          document
            .querySelector('meta[name="description"]')
            ?.setAttribute(
              'content',
              translateService.instant('meta.description'),
            );
        });
      });
    },
  }),
);
