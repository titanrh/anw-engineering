import type { Locale } from '@/lib/i18n'
import type { NewsLink } from './news'

export type NuclearExpertiseEntry = {
  title: string
  paragraph: string
  deliverablesLabel: string
  deliverablesText: string
  criticalityLabel?: string
  criticalityText?: string
  safetyLinksLabel?: string
  safetyLinks?: NewsLink[]
  callout?: {
    title: string
    text: string
    linksLabel: string
    links: NewsLink[]
  }
}

export type HowWeWorkAddition = {
  role: string
  deliverablesLabel: string
  deliverablesList: string
  note?: string
}

export type NuclearContent = {
  navNewsLink: { label: string; href: string }
  ui: { externalLinkNewTab: string }
  newsPage: { title: string; description: string }
  home: {
    heroParagraphs: string[]
    entrust: {
      title: string
      p1: string
      p2Label: string
      p2Body: string
    }
    aboutAdditions: string[]
    cooperation: {
      title: string
      paragraphs: string[]
    }
    newsPreview: {
      title: string
      cta: string
    }
  }
  expertiseEntries: NuclearExpertiseEntry[]
  howWeWorkAdditions: HowWeWorkAddition[]
  qualityNuclear: {
    title: string
    p1: string
    p2: string
    p3Label: string
    p3Body: string
  }
}

export const nuclearContent: Record<Locale, NuclearContent> = {
  en: {
    navNewsLink: { label: 'News & press', href: '/news' },
    ui: { externalLinkNewTab: 'opens in a new tab' },
    newsPage: {
      title: 'News & press',
      description:
        'Anwar Ouazzani-Chahdi’s participation, interviews and press coverage on civil nuclear power in Morocco.',
    },
    home: {
      heroParagraphs: [
        'ANW Engineering supports project owners, operators, industrial companies and institutional partners in Morocco and internationally. From our design office in Rabat, we can take on a self-contained work package or coordinate several phases of the same project, from scoping and design through test preparation and handover, depending on the mandate.',
        'Our approach combines safety studies, multidisciplinary engineering and interface management. Every assignment defines the studies to be carried out, the expected deliverables and each party’s responsibilities.',
      ],
      entrust: {
        title: 'What you can entrust to us',
        p1: 'A feasibility or design work package, a technical coordination assignment, or preparation of the testing and handover files. Together we define the input data, scope, deliverables and verification criteria.',
        p2Label: 'Examples of deliverables:',
        p2Body:
          'feasibility note, design file, interface register, baseline schedule and handover file. The roles of ANW, the contractors and the project owner are defined for each assignment.',
      },
      aboutAdditions: [
        'ANW Engineering was founded by Anwar Ouazzani-Chahdi. His career represents almost 24 years of experience in the nuclear sector, including almost 15 years at operating facilities in France. This experience of EDF power plants shapes the way we work: taking account of field constraints from the earliest studies, clarifying interfaces and documenting decisions through to delivery of the deliverables.',
        'Depending on the assignment, our engineering services can contribute to the assessment of new facilities, including small modular reactors (SMRs) and advanced modular reactors (AMRs).',
      ],
      cooperation: {
        title: 'Cooperation with Moroccan and international stakeholders',
        paragraphs: [
          'From Rabat, ANW Engineering helps project owners, operators, industrial companies and engineering firms structure their studies and coordinate interfaces between parties. Together, the teams define the requirements, deliverables and responsibilities of each party.',
          'We aim to involve Moroccan teams from the earliest studies. Joint reviews, mentoring and discipline-specific training can be included in the assignment, according to the programme agreed with the partners.',
        ],
      },
      newsPreview: {
        title: 'News & press',
        cta: 'View all news',
      },
    },
    expertiseEntries: [
      {
        title: 'Nuclear safety and regulatory submissions',
        paragraph:
          'Support for safety studies, risk analyses and safety reviews. Preparation or coordination of contributions to the safety options file (DOS) or an equivalent document, as well as safety reports and supporting evidence, depending on the phase and applicable framework. The applicant remains responsible for submission; the competent authority carries out the review.',
        deliverablesLabel: 'Typical deliverables:',
        deliverablesText:
          'study report, assumptions note, requirements summary and contributions to the file.',
        criticalityLabel: 'Safety-criticality:',
        criticalityText:
          'prevention studies and documentary contributions where the scope and required skills are confirmed.',
        safetyLinksLabel: 'Safety files:',
        safetyLinks: [
          { label: 'ASNR', urlKey: 'ASNR_INB', lang: 'fr' },
          { label: 'IAEA', urlKey: 'AIEA' },
        ],
      },
      {
        title: 'Radiation protection',
        paragraph:
          'Radiation protection studies, exposure assessments and support for preparing interventions, within the agreed scope.',
        deliverablesLabel: 'Typical deliverables:',
        deliverablesText:
          'radiation protection study report, assumptions note and summary of proposed provisions.',
      },
      {
        title: 'Mechanical engineering, piping and pressure equipment',
        paragraph:
          'Design studies for equipment, piping and supports, drawings and 3D models, sizing studies and justification files.',
        deliverablesLabel: 'Typical deliverables:',
        deliverablesText:
          'drawings, design file, calculation notes and interface register.',
        callout: {
          title: 'Codes and standards',
          text: 'RCC-M is an AFCEN code for mechanical equipment in the nuclear islands of pressurised water reactors. The ASME BPVC distinguishes, among others, Section III for certain nuclear components and Section VIII for the pressure vessels it covers. French requirements for nuclear pressure equipment (ESPN) fall under regulation, not a calculation code. In Morocco and internationally, the applicable references are defined for each project.',
          linksLabel: 'References:',
          links: [
            { label: 'AFCEN', urlKey: 'AFCEN' },
            { label: 'ASME', urlKey: 'ASME' },
            { label: 'ASNR', urlKey: 'ASNR_CODES', lang: 'fr' },
            { label: 'IIW', urlKey: 'IIW' },
          ],
        },
      },
      {
        title: 'Civil engineering, modelling and simulation',
        paragraph:
          'Structural studies, including reinforced and prestressed concrete, seismic analyses and numerical simulations. Hydraulic calculations and fluid network studies.',
        deliverablesLabel: 'Typical deliverables:',
        deliverablesText: 'simulation report, assumptions note and calculation note.',
      },
      {
        title: 'Control and instrumentation, automation and systems',
        paragraph:
          'Functional studies, specifications, system interfaces and test documentation. Depending on confirmed resources, these services can cover instrumentation, electrical systems and ventilation.',
        deliverablesLabel: 'Typical deliverables:',
        deliverablesText:
          'functional specification, interface register and test file.',
      },
    ],
    howWeWorkAdditions: [
      {
        role: 'Compare options, identify initial safety requirements and prepare contributions to the DOS or equivalent, where planned.',
        deliverablesLabel: 'Deliverables:',
        deliverablesList: 'options note, baseline assumptions, study programme.',
      },
      {
        role: 'Produce or coordinate drawings, calculation notes, radiation protection studies and the agreed safety justifications.',
        deliverablesLabel: 'Deliverables:',
        deliverablesList: 'design file, study notes and interface register.',
      },
      {
        role: 'Consolidate construction files, clarify interfaces between contractors and prepare the inspection plan.',
        deliverablesLabel: 'Deliverables:',
        deliverablesList: 'construction file, work package schedule and inspection points.',
      },
      {
        role: 'Monitor deviations and changes and coordinate their incorporation into the studies.',
        deliverablesLabel: 'Deliverables:',
        deliverablesList: 'deviation and change register, minutes, updated files.',
      },
      {
        role: 'Prepare or review test programmes, monitor results and compile the end-of-work documents.',
        deliverablesLabel: 'Deliverables:',
        deliverablesList: 'test programmes and reports, as-built file.',
      },
      {
        role: 'Prepare the handover file and monitor resolution of reservations.',
        deliverablesLabel: 'Deliverables:',
        deliverablesList: 'handover documents and reservations log.',
        note: 'Formal acceptance is the responsibility of the project owner.',
      },
    ],
    qualityNuclear: {
      title: 'Nuclear quality',
      p1: 'For each work package, we agree requirements, verification points and delivery conditions with the client. The author documents input data, assumptions, standards and results. A technical verifier independent of the author, competent in the discipline, checks the deliverable against the agreed requirements. Observations are recorded and addressed before the designated approver authorises delivery.',
      p2: 'Where the project requires third-party inspection or a qualified body, that inspection is organised separately. It is not the same as the technical verification of studies. The same principle of traceability and verification applies to specialised studies, particularly in radiation protection.',
      p3Label: 'Examples:',
      p3Body:
        'work package quality plan, verification sheet, version register, closure record for observations, deviation sheet and delivery note.',
    },
  },
  fr: {
    navNewsLink: {
      label: 'Actualités et presse',
      href: '/news',
    },
    ui: { externalLinkNewTab: 's’ouvre dans un nouvel onglet' },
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
    ],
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
  },
  ar: {
    navNewsLink: { label: 'الأخبار والصحافة', href: '/news' },
    ui: { externalLinkNewTab: 'يفتح في علامة تبويب جديدة' },
    newsPage: {
      title: 'الأخبار والصحافة',
      description:
        'مشاركات أنور الوزاني الشهدي ومقابلاته وتغطيته الصحفية حول الطاقة النووية المدنية في المغرب.',
    },
    home: {
      heroParagraphs: [
        'تواكب ANW Engineering أصحاب المشاريع والمشغّلين والشركات الصناعية والشركاء المؤسسيين في المغرب وخارجه. ومن مكتب التصميم لدينا في الرباط، يمكننا تولّي حزمة أعمال مستقلة أو تنسيق عدة مراحل من المشروع نفسه، من تحديد النطاق والتصميم إلى إعداد الاختبارات والتسليم، وفقاً للتفويض الممنوح.',
        'يجمع نهجنا بين دراسات السلامة والهندسة متعددة التخصصات وإدارة الواجهات. ويحدد كل تكليف الدراسات المطلوبة والمخرجات المتوقعة ومسؤوليات كل طرف.',
      ],
      entrust: {
        title: 'ما يمكنكم إسناده إلينا',
        p1: 'حزمة دراسات جدوى أو تصميم، أو مهمة تنسيق تقني، أو إعداد ملفات الاختبار والتسليم. نحدد معكم بيانات الانطلاق والنطاق والمخرجات ومعايير التحقق.',
        p2Label: 'أمثلة على المخرجات:',
        p2Body:
          'مذكرة الجدوى، ملف التصميم، سجل الواجهات، الجدول الزمني المرجعي وملف التسليم. وتُحدَّد أدوار ANW والمقاولات وصاحب المشروع في كل مهمة.',
      },
      aboutAdditions: [
        'تأسست ANW Engineering على يد أنور الوزاني الشهدي. ويمثل مساره نحو 24 عاماً من الخبرة في القطاع النووي، منها نحو 15 عاماً في منشآت قيد التشغيل في فرنسا. وتوجّه هذه الخبرة في محطات EDF طريقة عملنا: مراعاة قيود الميدان منذ الدراسات الأولى، وتوضيح الواجهات، وتوثيق القرارات حتى تسليم المخرجات.',
        'بحسب المهمة، يمكن أن تسهم خدماتنا الهندسية في تقييم منشآت جديدة، بما في ذلك المفاعلات المعيارية الصغيرة (SMR) والمفاعلات المعيارية المتقدمة (AMR).',
      ],
      cooperation: {
        title: 'التعاون مع الفاعلين المغاربة والدوليين',
        paragraphs: [
          'من الرباط، تساعد ANW Engineering أصحاب المشاريع والمشغّلين والشركات الصناعية ومكاتب الهندسة على هيكلة دراساتهم وتنسيق الواجهات بين الأطراف. وتحدد الفرق معاً المتطلبات والمخرجات ومسؤوليات كل طرف.',
          'نرغب في إشراك الفرق المغربية منذ الدراسات الأولى. ويمكن إدراج المراجعات المشتركة والإرشاد والتدريب حسب التخصص في المهمة، وفقاً للبرنامج المتفق عليه مع الشركاء.',
        ],
      },
      newsPreview: {
        title: 'الأخبار والصحافة',
        cta: 'عرض جميع الأخبار',
      },
    },
    expertiseEntries: [
      {
        title: 'السلامة النووية والملفات التنظيمية',
        paragraph:
          'دعم دراسات السلامة وتحليلات المخاطر ومراجعات السلامة. إعداد أو تنسيق المساهمات في ملف خيارات السلامة (DOS) أو ما يعادله، وكذلك تقارير السلامة والوثائق الداعمة، بحسب المرحلة والإطار المعمول به. يبقى مقدم الطلب مسؤولاً عن الإيداع، وتتولى السلطة المختصة المراجعة.',
        deliverablesLabel: 'المخرجات النموذجية:',
        deliverablesText:
          'تقرير الدراسة، مذكرة الفرضيات، ملخص المتطلبات والمساهمات في الملف.',
        criticalityLabel: 'السلامة والحرجية:',
        criticalityText:
          'دراسات الوقاية والمساهمات الوثائقية عندما يُؤكَّد النطاق والمهارات المطلوبة.',
        safetyLinksLabel: 'ملفات السلامة:',
        safetyLinks: [
          { label: 'ASNR', urlKey: 'ASNR_INB', lang: 'fr' },
          { label: 'الوكالة الدولية للطاقة الذرية', urlKey: 'AIEA', lang: 'en' },
        ],
      },
      {
        title: 'الحماية من الإشعاع',
        paragraph:
          'دراسات الحماية من الإشعاع، وتقييم التعرض، ودعم إعداد التدخلات، ضمن النطاق المتفق عليه.',
        deliverablesLabel: 'المخرجات النموذجية:',
        deliverablesText:
          'تقرير دراسة الحماية من الإشعاع، مذكرة الفرضيات وملخص الترتيبات المقترحة.',
      },
      {
        title: 'الميكانيكا والأنابيب والمعدات تحت الضغط',
        paragraph:
          'دراسات تصميم المعدات والأنابيب والدعامات، والمخططات والنماذج ثلاثية الأبعاد، ودراسات القياس وملفات التبرير.',
        deliverablesLabel: 'المخرجات النموذجية:',
        deliverablesText:
          'المخططات، ملف التصميم، مذكرات الحساب وسجل الواجهات.',
        callout: {
          title: 'الأكواد والمراجع',
          text: 'كود RCC-M هو كود صادر عن AFCEN للمعدات الميكانيكية في الجزر النووية لمفاعلات الماء المضغوط. ويميّز كود ASME BPVC، من بين أمور أخرى، بين القسم III لبعض المكونات النووية والقسم VIII لأوعية الضغط المشمولة. وتندرج المتطلبات الفرنسية الخاصة بمعدات الضغط النووية (ESPN) ضمن التنظيم، لا ضمن كود حساب. وفي المغرب ودولياً، تُحدَّد المراجع المعتمدة لكل مشروع.',
          linksLabel: 'المراجع:',
          links: [
            { label: 'AFCEN', urlKey: 'AFCEN', lang: 'en' },
            { label: 'ASME', urlKey: 'ASME', lang: 'en' },
            { label: 'ASNR', urlKey: 'ASNR_CODES', lang: 'fr' },
            { label: 'IIW', urlKey: 'IIW', lang: 'en' },
          ],
        },
      },
      {
        title: 'الهندسة المدنية والنمذجة والمحاكاة',
        paragraph:
          'دراسات الهياكل، بما في ذلك الخرسانة المسلحة والمسبقة الإجهاد، والتحليلات الزلزالية والمحاكاة الرقمية. الحسابات الهيدروليكية ودراسات شبكات السوائل.',
        deliverablesLabel: 'المخرجات النموذجية:',
        deliverablesText: 'تقرير المحاكاة، مذكرة الفرضيات ومذكرة الحساب.',
      },
      {
        title: 'التحكم والقيادة والأنظمة',
        paragraph:
          'الدراسات الوظيفية والمواصفات والواجهات بين الأنظمة وإعداد وثائق الاختبار. ووفقاً للإمكانات المؤكدة، يمكن أن تشمل هذه الخدمات الأجهزة والكهرباء والتهوية.',
        deliverablesLabel: 'المخرجات النموذجية:',
        deliverablesText:
          'المواصفات الوظيفية، سجل الواجهات وملف الاختبار.',
      },
    ],
    howWeWorkAdditions: [
      {
        role: 'مقارنة الخيارات وتحديد متطلبات السلامة الأولية وإعداد المساهمات في DOS أو ما يعادله، إن كان مقرراً.',
        deliverablesLabel: 'المخرجات:',
        deliverablesList: 'مذكرة الخيارات، الفرضيات المرجعية، برنامج الدراسات.',
      },
      {
        role: 'إنتاج أو تنسيق المخططات ومذكرات الحساب ودراسات الحماية من الإشعاع ومبررات السلامة المتفق عليها.',
        deliverablesLabel: 'المخرجات:',
        deliverablesList: 'ملف التصميم، مذكرات الدراسات وسجل الواجهات.',
      },
      {
        role: 'توحيد ملفات التنفيذ، توضيح الواجهات بين المقاولات وإعداد خطة المراقبة.',
        deliverablesLabel: 'المخرجات:',
        deliverablesList: 'ملف التنفيذ، جدول الحزم ونقاط المراقبة.',
      },
      {
        role: 'متابعة الانحرافات والتغييرات وتنسيق إدماجها في الدراسات.',
        deliverablesLabel: 'المخرجات:',
        deliverablesList: 'سجل الانحرافات والتغييرات، محاضر الاجتماعات والملفات المحدثة.',
      },
      {
        role: 'إعداد أو مراجعة برامج الاختبار ومتابعة النتائج وجمع وثائق نهاية الأعمال.',
        deliverablesLabel: 'المخرجات:',
        deliverablesList: 'برامج وتقارير الاختبارات، ملف المنشأ كما نُفّذ.',
      },
      {
        role: 'إعداد ملف التسليم ومتابعة رفع التحفظات.',
        deliverablesLabel: 'المخرجات:',
        deliverablesList: 'وثائق التسليم وسجل التحفظات.',
        note: 'التسليم الرسمي من مسؤولية صاحب المشروع.',
      },
    ],
    qualityNuclear: {
      title: 'الجودة النووية',
      p1: 'لكل حزمة أعمال، نتفق مع العميل على المتطلبات ونقاط التحقق وشروط التسليم. ويوثّق المحرّر بيانات الانطلاق والفرضيات والمراجع والنتائج. ويتحقق محقق تقني مستقل عن المحرّر، وذو كفاءة في التخصص، من المخرج وفقاً للمتطلبات المتفق عليها. وتُسجَّل الملاحظات وتُعالَج قبل أن يأذن المعتمِد المعيّن بالتسليم.',
      p2: 'وعندما يتطلب المشروع رقابة من طرف ثالث أو من جهة مؤهلة، تُنظَّم هذه الرقابة بشكل منفصل. وهي لا تُخلط بالتحقق التقني من الدراسات. ويُطبَّق المبدأ نفسه للتتبع والتحقق على الدراسات المتخصصة، ولا سيما في الحماية من الإشعاع.',
      p3Label: 'أمثلة:',
      p3Body:
        'خطة جودة الحزمة، بطاقة التحقق، سجل الإصدارات، محضر إغلاق الملاحظات، بطاقة الانحراف وبطاقة التسليم.',
    },
  },
}
