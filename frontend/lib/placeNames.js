import { names } from './names.js';

// Untagged geometries have no one-to-one flag in our sources. Give them
// translated search aliases without assigning another territory's flag.
const extra = {
  'Ashmore and Cartier Is.': ['Ashmore and Cartier Islands', 'Острова Ашмор и Картье', 'Աշմոր և Կարտիե կղզիներ'],
  'Indian Ocean Ter.': ['Indian Ocean Territories', 'Территории Индийского океана', 'Հնդկական օվկիանոսի տարածքներ'],
  'N. Cyprus': ['Northern Cyprus', 'Северный Кипр', 'Հյուսիսային Կիպրոս'],
  'Siachen Glacier': ['Ледник Сиачен', 'Սիաչեն սառցադաշտ'],
  Somaliland: ['Сомалиленд', 'Սոմալիլենդ'],
};

const aliases = {
  AM: ['Hayastan', 'Երևան', 'Երեւան', 'Ереван'],
  AZ: ['Баку', 'Բաքու'],
  CA: ['Оттава', 'Օտտավա'],
  CN: ['Китай', 'Пекин', 'Պեկին'],
  DE: ['Берлин', 'Բեռլին'],
  EG: ['Каир', 'Կահիրե'],
  ES: ['Мадрид', 'Մադրիդ'],
  FR: ['Париж', 'Փարիզ'],
  GB: ['UK', 'Great Britain', 'Британия', 'Лондон', 'Լոնդոն'],
  GE: ['Тбилиси', 'Թբիլիսի'],
  GR: ['Афины', 'Աթենք'],
  IR: ['Тегеран', 'Թեհրան'],
  IT: ['Рим', 'Հռոմ'],
  JP: ['Токио', 'Տոկիո'],
  KP: ['Северная Корея'],
  KR: ['Южная Корея', 'Сеул', 'Սեուլ'],
  RU: ['Россия', 'РФ', 'Москва', 'Մոսկվա'],
  TR: ['Анкара', 'Անկարա'],
  UA: ['Киев', 'Կիև'],
  US: ['America', 'США', 'ԱՄՆ', 'Вашингтон', 'Վաշինգտոն'],
};

const labels = typeof Intl.DisplayNames === 'function' ?
  ['en', 'ru', 'hy'].map(locale => new Intl.DisplayNames(locale, { type: 'region', fallback: 'none' })) : [];

function record(country) {
  return Object.hasOwn(names, country.name) ? names[country.name] : [];
}

export function territoryCode(country) {
  return record(country)[0] || '';
}

export function nativeName(country) {
  return record(country)[2] || '';
}

export function flagUrl(country) {
  const code = territoryCode(country);
  return code && code !== 'AQ' ? '/flags/' + code.toLowerCase() + '.svg' : '';
}

export function searchAliases(country) {
  const [code, iso3, ...terms] = record(country);
  if (!code) return extra[country.name] || [];
  return [code, iso3, ...terms, ...labels.map(display => display.of(code)), ...(aliases[code] || [])];
}
