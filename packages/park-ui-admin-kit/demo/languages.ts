import { createI18nProvider, defaultMessages } from '../src';
import { esMessages } from '../src/languages/es';
import { jaMessages } from '../src/languages/ja';
import { koMessages } from '../src/languages/ko';
import { zhMessages } from '../src/languages/zh';

// The language menu of the header. Beside the kit's texts each language names one resource of the demo; the rest of the
// demo's own words stay English.
export const i18nProvider = createI18nProvider([
  { locale: 'en', name: 'English', messages: defaultMessages },
  {
    locale: 'ja',
    name: '日本語',
    messages: { ...jaMessages, 'resources.posts.name': '記事' },
  },
  {
    locale: 'zh',
    name: '简体中文',
    messages: { ...zhMessages, 'resources.posts.name': '文章' },
  },
  {
    locale: 'ko',
    name: '한국어',
    messages: { ...koMessages, 'resources.posts.name': '게시물' },
  },
  {
    locale: 'es',
    name: 'Español',
    messages: {
      ...esMessages,
      'resources.posts.name': 'Entrada |||| Entradas',
    },
  },
]);
