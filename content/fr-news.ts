export const FR_EXTERNAL_URLS = {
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

export type FrExternalUrlKey = keyof typeof FR_EXTERNAL_URLS

export type FrNewsLink = {
  label: string
  urlKey: FrExternalUrlKey
  lang?: 'en'
}

export type FrNewsItem = {
  id: 'item-1' | 'item-2' | 'item-3' | 'item-4' | 'item-5'
  source: string
  dateLabel: string
  isoDate: string
  body: string
  links: FrNewsLink[]
}

export const frNewsItems: FrNewsItem[] = [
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
]

export const frNewsHomePreviewIds: Array<FrNewsItem['id']> = ['item-1', 'item-4', 'item-3']
