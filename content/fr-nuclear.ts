import type { FrExternalUrlKey } from './fr-news'

export type FrExpertiseLink = {
  label: string
  urlKey: FrExternalUrlKey
  lang?: 'en'
}

export type FrNuclearExpertiseEntry = {
  title: string
  paragraph: string
  deliverablesLabel: string
  deliverablesText: string
  criticalityLabel?: string
  criticalityText?: string
  safetyLinksLabel?: string
  safetyLinks?: FrExpertiseLink[]
  callout?: {
    title: string
    text: string
    linksLabel: string
    links: FrExpertiseLink[]
  }
}

export const frNuclearContent = {
  navNewsLink: {
    label: 'Actualités et presse',
    href: '/news',
  },
  newsPage: {
    title: 'Actualités et presse',
    description:
      'Participations, entretiens et articles de presse d’Anwar Ouazzani-Chahdi sur le nucléaire civil au Maroc.',
  },
  home: {
    heroParagraphs: [
      'ANW Engineering accompagne les maîtres d’ouvrage, les exploitants, les industriels et les partenaires institutionnels, au Maroc et à l’international. Depuis notre bureau d’études à Rabat, nous pouvons intervenir sur un lot autonome ou coordonner plusieurs phases d’un même projet, du cadrage et de la conception à la préparation des essais et de la réception, selon le mandat confié.',
      'Notre approche associe études de sûreté, ingénierie multidisciplinaire et suivi des interfaces. Chaque mission définit les études à réaliser, les livrables attendus et les responsabilités de chacun.',
    ],
    entrust: {
      title: 'Ce que vous pouvez nous confier',
      p1: 'Un lot d’études de faisabilité ou de conception, une mission de coordination technique ou la préparation des dossiers d’essais et de réception. Nous définissons avec vous les données de départ, le périmètre, les livrables et les critères de vérification.',
      p2Label: 'Exemples de livrables\u00A0:',
      p2Body:
        'note de faisabilité, dossier de conception, registre des interfaces, planning de référence et dossier de remise. Les rôles d’ANW, des entreprises et du maître d’ouvrage sont définis pour chaque mission.',
    },
    aboutAdditions: [
      'ANW Engineering a été fondée par Anwar Ouazzani-Chahdi. Son parcours représente près de 24 ans d’expérience dans le nucléaire, dont près de 15 ans sur des installations en exploitation en France. Cette expérience des centrales EDF oriente notre façon de travailler\u00A0: considérer les contraintes du terrain dès les études, clarifier les interfaces et documenter les décisions jusqu’à la remise des livrables.',
      'Selon la mission, nos prestations d’ingénierie peuvent contribuer à l’évaluation de nouvelles installations, dont les petits réacteurs modulaires (SMR) et les réacteurs modulaires avancés (AMR).',
    ],
    cooperation: {
      title: 'Coopération avec les acteurs marocains et internationaux',
      paragraphs: [
        'Depuis Rabat, ANW Engineering propose aux maîtres d’ouvrage, exploitants, industriels et bureaux d’ingénierie de structurer leurs études et de coordonner les interfaces entre intervenants. Les équipes définissent ensemble les exigences, les livrables et les responsabilités de chacun.',
        'Nous souhaitons associer les équipes marocaines dès les premières études. Les revues conjointes, le tutorat et la formation par métier peuvent être intégrés à la mission, selon le programme convenu avec les partenaires.',
      ],
    },
    newsPreview: {
      title: 'Actualités et presse',
      cta: 'Voir toutes les actualités',
    },
  },
  expertiseEntries: [
    {
      title: 'Sûreté nucléaire et dossiers réglementaires',
      paragraph:
        'Appui aux études de sûreté, analyses de risques et revues de sûreté. Préparation ou coordination des contributions au dossier d’options de sûreté (DOS) ou à un document équivalent, ainsi qu’aux rapports de sûreté et pièces justificatives, selon la phase et le cadre applicable. Le demandeur reste responsable du dépôt\u00A0; l’autorité compétente assure l’instruction.',
      deliverablesLabel: 'Livrables types\u00A0:',
      deliverablesText:
        'rapport d’étude, note d’hypothèses, synthèse des exigences et contributions au dossier.',
      criticalityLabel: 'Sûreté-criticité\u00A0:',
      criticalityText:
        'études de prévention et contributions documentaires lorsque le périmètre et les compétences requises sont confirmés.',
      safetyLinksLabel: 'Dossiers de sûreté\u00A0:',
      safetyLinks: [
        { label: 'ASNR', urlKey: 'ASNR_INB' },
        { label: 'AIEA', urlKey: 'AIEA', lang: 'en' },
      ],
    },
    {
      title: 'Radioprotection',
      paragraph:
        'Études de radioprotection, évaluation des expositions et appui à la préparation des interventions, selon le périmètre convenu.',
      deliverablesLabel: 'Livrables types\u00A0:',
      deliverablesText:
        'rapport d’étude de radioprotection, note d’hypothèses et synthèse des dispositions proposées.',
    },
    {
      title: 'Mécanique, tuyauteries et équipements sous pression',
      paragraph:
        'Études de conception d’équipements, tuyauteries et supports, plans et maquettes 3D, études de dimensionnement et dossiers de justification.',
      deliverablesLabel: 'Livrables types\u00A0:',
      deliverablesText:
        'plans, dossier de conception, notes de calcul et registre des interfaces.',
      callout: {
        title: 'Codes et référentiels',
        text: 'Le RCC-M est un code AFCEN pour les matériels mécaniques des îlots nucléaires de réacteurs à eau pressurisée. Le code ASME BPVC distingue notamment la section III pour certains composants nucléaires et la section VIII pour les récipients sous pression couverts. Les exigences françaises relatives aux équipements sous pression nucléaires (ESPN) relèvent de la réglementation, non d’un code de calcul. Au Maroc et à l’international, les référentiels sont définis pour chaque projet.',
        linksLabel: 'Références\u00A0:',
        links: [
          { label: 'AFCEN', urlKey: 'AFCEN', lang: 'en' },
          { label: 'ASME', urlKey: 'ASME', lang: 'en' },
          { label: 'ASNR', urlKey: 'ASNR_CODES' },
          { label: 'IIW', urlKey: 'IIW', lang: 'en' },
        ],
      },
    },
    {
      title: 'Génie civil, modélisation et simulation',
      paragraph:
        'Études de structures, y compris le béton armé et précontraint, analyses sismiques et simulations numériques. Calculs hydrauliques et études de réseaux fluides.',
      deliverablesLabel: 'Livrables types\u00A0:',
      deliverablesText: 'rapport de simulation, note d’hypothèses et note de calcul.',
    },
    {
      title: 'Contrôle-commande, automatisme et systèmes',
      paragraph:
        'Études fonctionnelles, spécifications, interfaces entre systèmes et préparation documentaire des essais. Selon les moyens confirmés, ces prestations peuvent couvrir l’instrumentation, l’électricité et la ventilation.',
      deliverablesLabel: 'Livrables types\u00A0:',
      deliverablesText:
        'spécification fonctionnelle, registre des interfaces et dossier d’essais.',
    },
  ] satisfies FrNuclearExpertiseEntry[],
  howWeWorkAdditions: [
    {
      role: 'Comparer les options, identifier les exigences initiales de sûreté et préparer les contributions au DOS ou à l’équivalent, si prévu.',
      deliverablesLabel: 'Livrables\u00A0:',
      deliverablesList: 'note d’options, hypothèses de référence, programme des études.',
    },
    {
      role: 'Produire ou coordonner les plans, les notes de calcul, les études de radioprotection et les justifications de sûreté convenues.',
      deliverablesLabel: 'Livrables\u00A0:',
      deliverablesList: 'dossier de conception, notes d’études et registre des interfaces.',
    },
    {
      role: 'Consolider les dossiers d’exécution, clarifier les interfaces entre entreprises et préparer le plan de contrôle.',
      deliverablesLabel: 'Livrables\u00A0:',
      deliverablesList: 'dossier d’exécution, planning des lots et points de contrôle.',
    },
    {
      role: 'Suivre les écarts et modifications et coordonner leur prise en compte dans les études.',
      deliverablesLabel: 'Livrables\u00A0:',
      deliverablesList: 'registre des écarts et modifications, comptes rendus, dossiers actualisés.',
    },
    {
      role: 'Préparer ou revoir les programmes d’essais, suivre les résultats et rassembler les pièces de fin de travaux.',
      deliverablesLabel: 'Livrables\u00A0:',
      deliverablesList: 'programmes et comptes rendus d’essais, dossier des ouvrages exécutés.',
    },
    {
      role: 'Préparer le dossier de réception et suivre la levée des réserves.',
      deliverablesLabel: 'Livrables\u00A0:',
      deliverablesList: 'pièces de réception et relevé des réserves.',
      note: 'La réception formelle relève du maître d’ouvrage.',
    },
  ],
  qualityNuclear: {
    title: 'Qualité nucléaire',
    p1: 'Pour chaque lot, nous convenons avec le client des exigences, des points de vérification et des conditions de remise. Le rédacteur documente les données de départ, les hypothèses, les référentiels et les résultats. Un vérificateur technique distinct du rédacteur, compétent dans la discipline, contrôle le livrable selon les exigences convenues. Les observations sont tracées et traitées avant que l’approbateur désigné autorise la remise.',
    p2: 'Lorsque le projet exige un contrôle par un tiers ou un organisme habilité, ce contrôle est organisé séparément. Il ne se confond pas avec la vérification technique des études. Le même principe de traçabilité et de vérification s’applique aux études spécialisées, notamment en radioprotection.',
    p3Label: 'Exemples\u00A0:',
    p3Body:
      'plan qualité du lot, fiche de vérification, registre des versions, relevé de clôture des observations, fiche d’écart et bordereau de remise.',
  },
} as const
