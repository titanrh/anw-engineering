import type { Locale } from '@/lib/i18n'

export const NEWS_URLS = {
  AFCEN: 'https://www.afcen.com/en/rcc-m/46-rcc-m-2016.html',
  ASME: 'https://www.asme.org/certification-accreditation/asme-certification-process/required-code-books',
  ASNR_CODES:
    'https://reglementation-controle.asnr.fr/reglementation/la-reglementation/le-regime-juridique-des-installations-nucleaires-de-base/la-reglementation-technique-generale/les-codes-et-normes-professionnels-elabores-par-l-industrie-nucleaire',
  IIW: 'https://iiwelding.org/iiw-qualification-and-certification-of-personnel/',
  ASNR_INB:
    'https://reglementation-controle.asnr.fr/reglementation/la-reglementation/le-regime-juridique-des-installations-nucleaires-de-base',
  AIEA: 'https://nucleus.iaea.org/sites/nss-oui/Published%20Collections/m_aef3bf53-ffc7-4ece-b909-df1aa39341da/m_aef3bf53-ffc7-4ece-b909-df1aa39341da__23_0.Html',
  PRESS_ASSISES:
    'https://fr.linkedin.com/posts/raja%C3%A2-cherkaoui-el-moursli-9a8b643_quelle-place-le-nucl%C3%A9aire-civil-pourrait-il-activity-7531454257192161280-MP02',
  PRESS_LUXE:
    'https://fr.linkedin.com/posts/anwar-ouazzani-chahdi-32b788a6_maroc-nuclearenergy-energytransition-activity-7501602553399468032-k9SW',
  PRESS_MD_ARCHIVES: 'https://maroc-diplomatique.net/archives/',
  PRESS_MD_POST:
    'https://fr.linkedin.com/posts/anwar-ouazzani-chahdi-32b788a6_maroc-nucl%C3%A9aire-souverainet%C3%A9-activity-7452227330929778688-wNtO',
  PRESS_TELQUEL_FR:
    'https://telquel.ma/2026/03/19/pourquoi-le-maroc-regarde-vers-le-nucleaire_1979577',
  PRESS_TELQUEL_EN:
    'https://telquel.ma/2026/04/21/energy-why-morocco-is-looking-toward-nuclear-power_1981801',
  PRESS_FNH_WEB: 'https://fnh.ma/articles/entretien-nucleaire-maroc',
  PRESS_FNH_PRINT: 'https://online.flippingbook.com/view/630597277/22/',
} as const

export type NewsUrlKey = keyof typeof NEWS_URLS
export type NewsArticleLang = 'en' | 'fr'

export type NewsLink = {
  label: string
  urlKey: NewsUrlKey
  lang?: NewsArticleLang
}

export type NewsItem = {
  id: 'item-1' | 'item-2' | 'item-3' | 'item-4' | 'item-5'
  source: string
  dateLabel: string
  isoDate: string
  body: string
  links: NewsLink[]
}

export const newsItems: Record<Locale, NewsItem[]> = {
  en: [
    {
      id: 'item-1',
      source: 'Assises de l’Énergie',
      dateLabel: '23 November 2026',
      isoDate: '2026-11-23',
      body: 'At the International University of Rabat, Anwar Ouazzani-Chahdi took part in a roundtable on the role of civil nuclear power in Morocco’s energy mix, at the Assises co-organised by UIR and Women in Nuclear Morocco.',
      links: [{ label: 'Assises round-up', urlKey: 'PRESS_ASSISES', lang: 'fr' }],
    },
    {
      id: 'item-2',
      source: 'Luxe Radio',
      dateLabel: 'September 2026',
      isoDate: '2026-09',
      body: 'On the programme “Avec ou Sans Parure”, Anwar Ouazzani-Chahdi took part in a debate on the return of civil nuclear power and its place in Morocco’s energy choices.',
      links: [{ label: 'Programme recap', urlKey: 'PRESS_LUXE', lang: 'fr' }],
    },
    {
      id: 'item-3',
      source: 'Maroc Diplomatique',
      dateLabel: 'April 2026, monthly issue no. 96',
      isoDate: '2026-04',
      body: 'Anwar Ouazzani-Chahdi answered Reda Mouhsine’s questions on the place of civil nuclear power alongside renewables and on energy sovereignty issues in Morocco.',
      links: [
        { label: 'Official monthly archives', urlKey: 'PRESS_MD_ARCHIVES', lang: 'fr' },
        { label: 'Anwar’s introduction to the interview', urlKey: 'PRESS_MD_POST', lang: 'fr' },
      ],
    },
    {
      id: 'item-4',
      source: 'TelQuel',
      dateLabel: '19 March 2026',
      isoDate: '2026-03-19',
      body: 'In “Énergie: pourquoi le Maroc regarde vers le nucléaire”, Salomé Krumenacher examines the place civil nuclear power could occupy alongside renewables. Anwar Ouazzani-Chahdi provides his insight.',
      links: [
        { label: 'TelQuel article (French version, subscriber access)', urlKey: 'PRESS_TELQUEL_FR', lang: 'fr' },
        { label: 'English version', urlKey: 'PRESS_TELQUEL_EN' },
      ],
    },
    {
      id: 'item-5',
      source: 'Finances News Hebdo',
      dateLabel: '28 November 2025, no. 1217, pp. 22–23',
      isoDate: '2025-11-28',
      body: 'Anwar Ouazzani-Chahdi’s interview with R. Mouhsine on the decarbonisation of electricity and Morocco’s energy sovereignty. The web version was published on 1 December 2025.',
      links: [
        { label: 'Read the interview in Finances News Hebdo', urlKey: 'PRESS_FNH_WEB', lang: 'fr' },
        { label: 'View the print edition', urlKey: 'PRESS_FNH_PRINT', lang: 'fr' },
      ],
    },
  ],
  fr: [
    {
      id: 'item-1',
      source: 'Assises de l’Énergie',
      dateLabel: '23 novembre 2026',
      isoDate: '2026-11-23',
      body: 'À l’Université Internationale de Rabat, Anwar Ouazzani-Chahdi a participé à une table ronde sur la place du nucléaire civil dans le mix énergétique marocain, lors des Assises coorganisées par l’UIR et Women in Nuclear Morocco.',
      links: [{ label: 'Retour sur les Assises', urlKey: 'PRESS_ASSISES' }],
    },
    {
      id: 'item-2',
      source: 'Luxe Radio',
      dateLabel: 'Septembre 2026',
      isoDate: '2026-09',
      body: 'Dans l’émission «\u00A0Avec ou Sans Parure\u00A0», Anwar Ouazzani-Chahdi a participé à un débat sur le retour du nucléaire civil et sa place dans les choix énergétiques du Maroc.',
      links: [{ label: 'Retour sur l’émission', urlKey: 'PRESS_LUXE' }],
    },
    {
      id: 'item-3',
      source: 'Maroc Diplomatique',
      dateLabel: 'Avril 2026, mensuel n° 96',
      isoDate: '2026-04',
      body: 'Anwar Ouazzani-Chahdi a répondu aux questions de Reda Mouhsine sur la place du nucléaire civil aux côtés des renouvelables et les enjeux de souveraineté énergétique au Maroc.',
      links: [
        { label: 'Archives officielles du mensuel', urlKey: 'PRESS_MD_ARCHIVES' },
        { label: 'Présentation de l’entretien par Anwar', urlKey: 'PRESS_MD_POST' },
      ],
    },
    {
      id: 'item-4',
      source: 'TelQuel',
      dateLabel: '19 mars 2026',
      isoDate: '2026-03-19',
      body: 'Dans «\u00A0Énergie\u00A0: pourquoi le Maroc regarde vers le nucléaire\u00A0», Salomé Krumenacher examine la place que le nucléaire civil pourrait occuper aux côtés des renouvelables. Anwar Ouazzani-Chahdi apporte son éclairage.',
      links: [
        { label: 'Article TelQuel (version française, accès abonnés)', urlKey: 'PRESS_TELQUEL_FR' },
        { label: 'Version anglaise', urlKey: 'PRESS_TELQUEL_EN', lang: 'en' },
      ],
    },
    {
      id: 'item-5',
      source: 'Finances News Hebdo',
      dateLabel: '28 novembre 2025, n° 1217, p. 22–23',
      isoDate: '2025-11-28',
      body: 'Entretien d’Anwar Ouazzani-Chahdi avec R. Mouhsine sur la décarbonation de l’électricité et la souveraineté énergétique du Maroc. Version web publiée le 1er décembre 2025.',
      links: [
        { label: 'Lire l’entretien sur Finances News Hebdo', urlKey: 'PRESS_FNH_WEB' },
        { label: 'Consulter l’édition imprimée', urlKey: 'PRESS_FNH_PRINT' },
      ],
    },
  ],
  ar: [
    {
      id: 'item-1',
      source: 'منتديات الطاقة',
      dateLabel: '23 نوفمبر 2026',
      isoDate: '2026-11-23',
      body: 'شارك أنور الوزاني الشهدي في الجامعة الدولية بالرباط في مائدة مستديرة حول مكانة الطاقة النووية المدنية في المزيج الطاقي المغربي، خلال المنتديات التي نظمتها الجامعة الدولية بالرباط وWomen in Nuclear Morocco.',
      links: [{ label: 'تغطية المنتديات', urlKey: 'PRESS_ASSISES', lang: 'fr' }],
    },
    {
      id: 'item-2',
      source: 'راديو لوكس',
      dateLabel: 'شتنبر 2026',
      isoDate: '2026-09',
      body: 'شارك أنور الوزاني الشهدي في برنامج «Avec ou Sans Parure» في نقاش حول عودة الطاقة النووية المدنية ومكانتها في الخيارات الطاقية للمغرب.',
      links: [{ label: 'ملخص البرنامج', urlKey: 'PRESS_LUXE', lang: 'fr' }],
    },
    {
      id: 'item-3',
      source: 'المغرب الدبلوماسي',
      dateLabel: 'أبريل 2026، العدد الشهري 96',
      isoDate: '2026-04',
      body: 'أجاب أنور الوزاني الشهدي عن أسئلة رضا محسن حول مكانة الطاقة النووية المدنية إلى جانب الطاقات المتجددة وقضايا السيادة الطاقية في المغرب.',
      links: [
        { label: 'الأرشيف الرسمي للمجلة', urlKey: 'PRESS_MD_ARCHIVES', lang: 'fr' },
        { label: 'تقديم أنور للمقابلة', urlKey: 'PRESS_MD_POST', lang: 'fr' },
      ],
    },
    {
      id: 'item-4',
      source: 'TelQuel',
      dateLabel: '19 مارس 2026',
      isoDate: '2026-03-19',
      body: 'في مقال «الطاقة: لماذا يتجه المغرب نحو الطاقة النووية»، تبحث سالومي كروميناخر في المكانة التي قد تحتلها الطاقة النووية المدنية إلى جانب الطاقات المتجددة. ويقدّم أنور الوزاني الشهدي رؤيته للموضوع.',
      links: [
        { label: 'مقال TelQuel (النسخة الفرنسية، للمشتركين)', urlKey: 'PRESS_TELQUEL_FR', lang: 'fr' },
        { label: 'النسخة الإنجليزية', urlKey: 'PRESS_TELQUEL_EN', lang: 'en' },
      ],
    },
    {
      id: 'item-5',
      source: 'Finances News Hebdo',
      dateLabel: '28 نوفمبر 2025، العدد 1217، ص. 22–23',
      isoDate: '2025-11-28',
      body: 'مقابلة أنور الوزاني الشهدي مع ر. محسن حول إزالة الكربون من الكهرباء والسيادة الطاقية للمغرب. ونُشرت النسخة الإلكترونية في 1 ديسمبر 2025.',
      links: [
        { label: 'قراءة المقابلة في Finances News Hebdo', urlKey: 'PRESS_FNH_WEB', lang: 'fr' },
        { label: 'عرض النسخة المطبوعة', urlKey: 'PRESS_FNH_PRINT', lang: 'fr' },
      ],
    },
  ],
}

export const newsHomePreviewIds: Array<NewsItem['id']> = ['item-1', 'item-4', 'item-3']
