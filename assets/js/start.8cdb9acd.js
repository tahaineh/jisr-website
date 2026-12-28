/**
 * JISR Agency — Streamlined Interactive Project Brief Questionnaire (/start/)
 * 6–7 focused steps covering all 12 JISR disciplines:
 *   identity | website | identity_website | video | campaigns | ai_automation
 * Accepts ?service=<profile-slug> pre-selection from /profile/ & direct entry.
 */
(() => {
  'use strict';

  const LANGS = ['en', 'ar'];
  const WHATSAPP_NUMBER = '962788088024';

  const PROFILE_SERVICE_MAP = {
    'creative-direction': { servizio: 'identity', nameAr: 'الإدارة الإبداعية والابتكار', nameEn: 'Creative Direction & Innovation' },
    'brand-strategy':     { servizio: 'identity', nameAr: 'الخدمات الاستشارية واستراتيجية العلامة', nameEn: 'Consulting & Brand Strategy' },
    'brand-identity':     { servizio: 'identity', nameAr: 'بناء الهويات التجارية والتصميم', nameEn: 'Brand Identity & Design' },
    'content-creation':   { servizio: 'campaigns', focus: 'campaign_focus', focusVal: 'content', nameAr: 'تطوير المحتوى والكتابة الاحترافية', nameEn: 'Content Creation & Copywriting' },
    'product-3d':         { servizio: 'video', focus: 'video_scope', focusVal: 'pack_3d', nameAr: 'التصميم ثلاثي الأبعاد والمنتجات والعبوات', nameEn: '3D & Product Packaging' },
    'video-motion':       { servizio: 'video', nameAr: 'إنتاج الفيديو وتصميم الحركة', nameEn: 'Video & Motion Design' },
    'social-campaigns':   { servizio: 'campaigns', focus: 'campaign_focus', focusVal: 'social', nameAr: 'حسابات التواصل والحملات المدفوعة', nameEn: 'Social Media & Paid Campaigns' },
    'event-content':      { servizio: 'campaigns', focus: 'campaign_focus', focusVal: 'events', nameAr: 'إدارة محتوى الفعاليات والمواسم', nameEn: 'Event Content & Live Coverage' },
    'web-design':         { servizio: 'website', nameAr: 'تصميم وتطوير المواقع الإلكترونية', nameEn: 'Web Design & Development' },
    'custom-apps':        { servizio: 'website', focus: 'pagine', focusVal: 'molte', nameAr: 'التطبيقات والمنصات المخصصة', nameEn: 'Custom Apps & Digital Platforms' },
    'ai-automations':     { servizio: 'ai_automation', focus: 'ai_focus', focusVal: 'agents', nameAr: 'الأتمتة ووكلاء الذكاء الاصطناعي', nameEn: 'AI Automations & Intelligent Agents' },
    'b2b-brain':          { servizio: 'ai_automation', focus: 'ai_focus', focusVal: 'b2b', nameAr: 'استقطاب B2B والعقل المعرفي للشركة', nameEn: 'B2B Outreach & Company Brain' },
    // Direct aliases
    'identity':           { servizio: 'identity', nameAr: 'الهوية البصرية والاستراتيجية', nameEn: 'Brand Identity & Strategy' },
    'website':            { servizio: 'website', nameAr: 'المواقع والتطبيقات الرقمية', nameEn: 'Website & Custom Digital App' },
    'identity_website':   { servizio: 'identity_website', nameAr: 'هوية بصرية + موقع إلكتروني', nameEn: 'Identity + Website' },
    'video':              { servizio: 'video', nameAr: 'الفيديو والموشن والتصميم 3D', nameEn: 'Video, Motion & 3D Production' },
    'campaigns':          { servizio: 'campaigns', nameAr: 'المحتوى، السوشيال ميديا والحملات', nameEn: 'Content, Social & Campaigns' },
    'ai_automation':      { servizio: 'ai_automation', nameAr: 'الأتمتة والذكاء الاصطناعي وB2B', nameEn: 'AI Agents, Automation & B2B' }
  };

  const bi = (en, ar) => ({ en, ar });
  const opt = (id, label, hint) => (hint ? { id, label, hint } : { id, label });

  const isBrand = (r) => r.servizio === 'identity' || r.servizio === 'identity_website';
  const isWeb = (r) => r.servizio === 'website' || r.servizio === 'identity_website';
  const isVideo = (r) => r.servizio === 'video';
  const isCampaigns = (r) => r.servizio === 'campaigns';
  const isAI = (r) => r.servizio === 'ai_automation';

  const SCREENS = [
    {
      id: 'apertura',
      tipo: 'apertura',
      label: bi('New project', 'استبيان مشروع جديد'),
      titolo: bi('Tell us about your project', 'أخبرنا عن تفاصيل مشروعك'),
      sotto: bi('Under a minute — just 6 focused clicks.', 'أقل من دقيقة — خطوات سريعة لتسعير مشروعك بدقة.'),
      tasto: bi('Start', 'ابدأ الآن')
    },
    {
      id: 'servizio',
      tipo: 'uno',
      titolo: bi('What do you need?', 'ما هي الخدمة التي تحتاجها؟'),
      opzioni: [
        opt('identity', bi('Brand identity & strategy', 'الهوية البصرية والاستراتيجية'), bi('Logo, visual system, creative direction & strategy', 'الشعار، الهوية البصرية، التوجه الإبداعي، والاستراتيجية')),
        opt('website', bi('Website & digital platform', 'المواقع والتطبيقات الرقمية'), bi('Bespoke websites, booking systems & web apps', 'تصميم وبرمجة المواقع والمنصات والتطبيقات المخصصة')),
        opt('identity_website', bi('Identity + website', 'هوية بصرية + موقع إلكتروني'), bi('Complete brand system and its online home', 'بناء الهوية وتأسيس مقرها الرقمي بالكامل')),
        opt('video', bi('Video, motion & 3D design', 'الفيديو والموشن والتصميم 3D'), bi('Launch films, motion graphics, sound & 3D packaging', 'إنتاج الفيديو، الموشن جرافيك، الصوت، ونمذجة 3D والعبوات')),
        opt('campaigns', bi('Social, campaigns & content', 'المحتوى، التواصل والحملات'), bi('Social management, paid ads, events & copywriting', 'إدارة الحسابات، الحملات المدفوعة، الفعاليات وصناعة المحتوى')),
        opt('ai_automation', bi('AI agents, automation & B2B', 'الأتمتة والذكاء الاصطناعي وB2B'), bi('WhatsApp/web AI agents, CRM workflows & Company Brain', 'وكلاء واتساب والموقع، الأتمتة، العقل المعرفي واستقطاب B2B'))
      ]
    },

    // --- 1 Focused Branch Question per Track (identity_website asks Brand + Site scale) ---
    {
      id: 'marchio',
      tipo: 'uno',
      se: isBrand,
      titolo: bi('Is there an existing brand?', 'هل تمتلك علامة تجارية قائمة حالياً؟'),
      opzioni: [
        opt('zero', bi('No, build from scratch', 'لا، بناء علامة كاملة من الصفر'), bi('Name, logo, visual system & complete brand book', 'الشعار، النظام البصري، ودليل العلامة الكامل')),
        opt('rinnovo', bi('Yes, refresh & elevate', 'نعم، تطوير وتجديد هوية قائمة'), bi('Modernising existing logo, colours or positioning', 'تحديث الشعار الحالي، الألوان، أو إعادة التموضع'))
      ]
    },
    {
      id: 'pagine',
      tipo: 'uno',
      se: isWeb,
      titolo: bi('What scale or platform do you need?', 'ما حجم الموقع أو المنصة المطلوبة؟'),
      opzioni: [
        opt('una', bi('One focused landing page', 'صفحة واحدة (Landing Page)'), bi('Launch campaign, product showcase or waitlist', 'لإطلاق منتج، حملة، أو صفحة تعريفية مركزة')),
        opt('sei', bi('Corporate website (up to 6 pages)', 'موقع مؤسسي متكامل (حتى 6 صفحات)'), bi('Company profile, services, portfolio & bilingual UX', 'موقع تعريفي ثنائي اللغة للخدمات والأعمال')),
        opt('molte', bi('6+ pages or custom digital platform', 'منصة مخصصة أو متجر (+6 صفحات)'), bi('Booking flows, client portals, payments & integrations', 'بوابات عملاء، أنظمة حجز ودفع، وربط برمجي'))
      ]
    },
    {
      id: 'video_scope',
      tipo: 'uno',
      se: isVideo,
      titolo: bi('Which video or 3D format fits best?', 'ما نوع وصيغة الإنتاج المطلوب؟'),
      opzioni: [
        opt('reels', bi('Vertical Reels & monthly motion (9:16)', 'ريلز ومحتوى شهري عمودي (9:16)'), bi('TikTok, YouTube Shorts & fast-paced vertical cuts', 'تيك توك، يوتيوب شورتس، وفيديوهات سريعة')),
        opt('launch_film', bi('Launch film / commercial (16:9 & Reels)', 'فيلم إطلاق منتج أو علامة (أفقي / شامل)'), bi('Hero brand film, script, motion graphics & sound design', 'كتابة سيناريو، تحريك إعلاني، وهندسة صوتية')),
        opt('full_motion', bi('Full multi-format campaign package', 'باقة فيديو وموشن متعددة المقاسات'), bi('Edited for screens, YouTube, website & social feeds', 'مخرجات مجهزة للشاشات والموقع ومنصات التواصل')),
        opt('pack_3d', bi('3D product & packaging visualisation', 'نمذجة 3D وتصوير منتجات وعبوات'), bi('Photorealistic 3D renders & AI-directed studio scenes', 'تصميم عبوات ولقطات استوديو ثلاثية الأبعاد عالية الدقة'))
      ]
    },
    {
      id: 'campaign_focus',
      tipo: 'uno',
      se: isCampaigns,
      titolo: bi('Which marketing & content scope fits best?', 'ما نوع الدعم التسويقي والمحتوى المطلوب؟'),
      opzioni: [
        opt('social', bi('Monthly social media management', 'إدارة حسابات التواصل الشهرية'), bi('Content calendar, post design & daily publishing', 'خطة المحتوى، تصميم المنشورات، وإدارة التفاعل')),
        opt('paid', bi('Paid campaigns & performance media', 'حملات إعلانية مدفوعة وأداء'), bi('Meta, TikTok, Google Ads targeting & ROI reporting', 'تخطيط وتنفيذ الإعلانات الممولة وقياس العائد')),
        opt('content', bi('Creative copywriting & translation', 'تطوير المحتوى، الكتابة والترجمة'), bi('Bilingual copy, scripts, tone of voice & profiles', 'الكتابة الإبداعية، التحرير، والخطط التواصلية')),
        opt('events', bi('Event, summit & season coverage', 'إدارة محتوى الفعاليات والمواسم'), bi('Talking points, live coverage & visual recaps', 'التغطية الحية، المحاور، والتوثيق المرئي'))
      ]
    },
    {
      id: 'ai_focus',
      tipo: 'uno',
      se: isAI,
      titolo: bi('Which AI or growth system do you want?', 'ما النظام الذكي الذي تود بناءه لمشروعك؟'),
      opzioni: [
        opt('agents', bi('24/7 AI Agents (WhatsApp, Web & Voice)', 'وكلاء ذكاء اصطناعي 24/7 (واتساب والموقع)'), bi('Instant replies, booking & lead qualification', 'الرد الفوري، تأهيل العملاء وحجز المواعيد ذاتياً')),
        opt('workflow', bi('Workflow automation & CRM sync', 'أتمتة العمليات والربط مع أنظمة CRM'), bi('Connecting tools, alerts, forms & sales pipelines', 'ربط الأدوات والتقارير التشغيلية ومتابعة العملاء تلقائياً')),
        opt('brain', bi('Company Brain & internal AI assistant', 'العقل المعرفي للشركة (Company Brain)'), bi('Unifying company knowledge & brand voice for your team', 'بنك معرفة ذكي يجمع ملفات الشركة ونبرة صوتها لفريقك')),
        opt('b2b', bi('B2B prospect intelligence & outreach', 'استقطاب عملاء الشركات (B2B Outreach)'), bi('Verified decision-maker lists & targeted campaigns', 'بناء وتدقيق قوائم الشركات والوصول لصناع القرار'))
      ]
    },

    // --- Streamlined Shared Qualification Tail (5 Screens) ---
    {
      id: 'settore',
      tipo: 'uno',
      chip: true,
      titolo: bi('Your industry?', 'ما هو قطاع ونشاط عملك؟'),
      opzioni: [
        opt('moda', bi('Fashion', 'الأزياء والموضة')),
        opt('beauty', bi('Beauty', 'الجمال والعناية الشخصية')),
        opt('food', bi('Food & drink', 'المطاعم والأغذية والمشروبات')),
        opt('ospitalita', bi('Hospitality', 'الضيافة والفنادق والفعاليات')),
        opt('immobiliare', bi('Real estate', 'العقارات والتطوير العقاري')),
        opt('tech', bi('Tech & software', 'التقنية والبرمجيات والذكاء الاصطناعي')),
        opt('salute', bi('Health & wellness', 'الصحة والعيادات واللياقة')),
        opt('sport', bi('Sport', 'الرياضة والأنشطة البدنية')),
        opt('arte', bi('Music & culture', 'الثقافة والفنون والترفيه')),
        opt('servizi', bi('Professional services', 'الخدمات المهنية والاستشارية')),
        opt('lusso', bi('Luxury & retail', 'التجزئة والمنتجات الفاخرة')),
        opt('altro', bi('Other', 'قطاع آخر'))
      ]
    },
    {
      id: 'budget',
      tipo: 'uno',
      titolo: bi('What budget do you have in mind?', 'ما هي الميزانية التقديرية للمشروع (بالدينار الأردني)؟'),
      opzioni: [
        opt('sotto_1000', bi('Under 1,000 JOD', 'أقل من 1,000 دينار أردني')),
        opt('1000_2500', bi('1,000–2,500 JOD', '1,000 – 2,500 دينار أردني')),
        opt('2500_5000', bi('2,500–5,000 JOD', '2,500 – 5,000 دينار أردني')),
        opt('oltre_5000', bi('Over 5,000 JOD', 'أكثر من 5,000 دينار أردني'))
      ]
    },
    {
      id: 'quando',
      tipo: 'uno',
      titolo: bi('When do you need it?', 'متى تود استلام المشروع؟'),
      opzioni: [
        opt('mese', bi('Within a month (urgent)', 'خلال شهر من الآن (عاجل)')),
        opt('tre_mesi', bi('In 1–3 months', 'خلال 1 إلى 3 أشهر')),
        opt('dopo', bi('Later on, flexible timing', 'في وقت لاحق (بدون استعجال)'))
      ]
    },
    {
      id: 'progetto',
      tipo: 'testo',
      titolo: bi('Tell us briefly about your project', 'نبذة سريعة عن مشروعك'),
      campi: [
        {
          id: 'riga',
          obbligatorio: true,
          min: 3,
          max: 200,
          label: bi('Project summary (1 line)', 'وصف المشروع في سطر واحد'),
          esempio: bi('e.g. Specialty hospitality brand launching in Riyadh', 'مثال: منصة خدمات طبية متخصصة في عمّان والرياض')
        },
        {
          id: 'link',
          obbligatorio: false,
          max: 200,
          label: bi('Website or project link (optional)', 'الموقع الإلكتروني أو رابط النشاط (اختياري)'),
          esempio: bi('yourbrand.com', 'yourbrand.com')
        },
        {
          id: 'messaggio',
          obbligatorio: false,
          max: 1500,
          tipo: 'textarea',
          label: bi('Notes, goals or reference links (optional)', 'ملاحظات إضافية أو روابط ملهمة (اختياري)'),
          esempio: bi('Any extra context, language preference or inspiration links…', 'أي تفاصيل إضافية أو اللغة المفضلة للتنفيذ أو روابط تعجبك…')
        }
      ]
    },
    {
      id: 'contatti',
      tipo: 'contatti',
      titolo: bi('Last step. Where do we send your proposal?', 'الخطوة الأخيرة: أين نتواصل معكم ونرسل العرض الفني؟'),
      campi: [
        { id: 'nome', obbligatorio: true, min: 2, max: 80, tipo: 'text', auto: 'name', label: bi('Your name', 'الاسم الكامل') },
        { id: 'whatsapp', obbligatorio: true, min: 6, max: 30, tipo: 'tel', auto: 'tel', label: bi('Phone number', 'رقم الهاتف') },
        { id: 'email', obbligatorio: false, max: 254, tipo: 'email', auto: 'email', label: bi('Email address (optional)', 'البريد الإلكتروني (اختياري)') }
      ],
      consenso: bi('I agree that JISR Agency uses these answers to reply and prepare a tailored proposal.', 'أوافق على استخدام وكالة جسر لهذه الإجابات للتواصل وإعداد العرض الفني والمقترح.'),
      nota: bi('Your details remain strictly confidential and are never shared with third parties.', 'تبقى بياناتكم سرية تماماً ولا تُشارك مع أي طرف ثالث. لحذف البيانات راسلنا على info@jisrjo.com.'),
      tasto: bi('Finish & prepare brief', 'اعتماد وإرسال الاستبيان')
    },
    {
      id: 'fine',
      tipo: 'fine',
      titolo: bi('Thank you, {nome}', 'شكراً جزيلاً، {nome}'),
      fasi: bi('Tailored project roadmap', 'خارطة العمل المقترحة'),
      promessa: bi('We reply within 48 hours, and deliver the full proposal PDF within a week.', 'نرد عليك خلال 48 ساعة، ويصلك العرض الفني والمالي (PDF) خلال أسبوع.'),
      copiaOk: bi('Your brief has been submitted to JISR Agency.', 'تم إرسال استبيان مشروعك بنجاح إلى فريق وكالة جسر.'),
      copiaDirect: bi('Your project brief summary is ready below. Send it directly to our team via WhatsApp or copy it in one click.', 'تم تجهيز ملخص مشروعك بنجاح أدناه — يمكنك إرساله الآن مباشرة عبر واتساب أو نسخه بنقرة واحدة.'),
      firma: bi('JISR Agency', 'وكالة جسر')
    }
  ];

  const SCREEN_MAP = Object.fromEntries(SCREENS.map((s) => [s.id, s]));

  const GROUP_OF = {
    servizio: 'servizio',
    marchio: 'identita',
    pagine: 'sito',
    video_scope: 'video',
    campaign_focus: 'campaigns',
    ai_focus: 'ai_automation',
    settore: 'progetto',
    budget: 'progetto',
    quando: 'progetto',
    progetto: 'progetto',
    contatti: 'contatti',
    fine: 'fine'
  };

  const UI = {
    avanti: bi('Next', 'التالي'),
    indietro: bi('Back', 'السابق'),
    invio: bi('Sending brief…', 'جارٍ إرسال الاستبيان…'),
    errore: bi('Direct submission timed out or failed — you can retry or send directly via WhatsApp below.', 'تعذر الإرسال التلقائي الآن — يمكنك إعادة المحاولة أو إرسال الملخص مباشرة عبر واتساب بالأسفل.'),
    continueDirect: bi('View full brief & WhatsApp link →', 'عرض الملخص وإرساله عبر واتساب ←'),
    troppi: bi('Too many requests. Write directly to info@jisrjo.com.', 'طلبات كثيرة متزامنة. راسلنا على info@jisrjo.com.'),
    nomeReq: bi('Please enter your name.', 'يرجى إدخال الاسم الكامل.'),
    email: bi('Check the email address.', 'يرجى التحقق من صيغة البريد الإلكتروني.'),
    whatsappReq: bi('Please enter your phone number.', 'يرجى إدخال رقم الهاتف للتواصل.'),
    whatsapp: bi('Check the phone number format.', 'يرجى التحقق من صيغة رقم الهاتف (6 أرقام على الأقل).'),
    consenso: bi('Please tick the box to continue.', 'يرجى الموافقة على الشرط للمتابعة.'),
    lingua: bi('Language', 'اللغة'),
    premi: bi('press Enter', 'اضغط Enter'),
    ricomincia: bi('Start over', 'البدء من جديد'),
    sito: bi('Back to the site', 'العودة إلى الموقع'),
    waSend: bi('Send brief on WhatsApp →', 'إرسال الاستبيان عبر واتساب الآن ←'),
    copyBrief: bi('Copy brief summary', 'نسخ ملخص الاستبيان'),
    copied: bi('Copied ✓', 'تم النسخ ✓'),
    selectedLabel: bi('Selected service:', 'الخدمة المختارة:'),
    titolo: bi('Start a project', 'استبيان ابدأ مشروعك'),
    gruppi: {
      servizio: bi('Service scope', 'الخدمة المطلوبة'),
      identita: bi('Brand identity', 'الهوية البصرية'),
      sito: bi('Web & platforms', 'الموقع والمنصات'),
      video: bi('Video, motion & 3D', 'الفيديو والـ 3D'),
      campaigns: bi('Social & campaigns', 'الحملات والمحتوى'),
      ai_automation: bi('AI & B2B systems', 'الذكاء الاصطناعي والأتمتة'),
      progetto: bi('Project details', 'تفاصيل المشروع'),
      contatti: bi('Contact details', 'بيانات التواصل'),
      fine: bi('Brief ready', 'تم اعتماد الاستبيان')
    }
  };

  const PHASES = {
    strategia: { nome: bi('Strategy & positioning', 'الاستراتيجية والتموضع'), riga: bi('Market, competitors and audience mapped on one focused page.', 'تحليل السوق والمنافسين والجمهور في وثيقة استراتيجية مركزة.') },
    moodboard: { nome: bi('Creative direction & moodboard', 'لوحة المزاج والتوجه الإبداعي'), riga: bi('Colour, typography and visual direction chosen before drawing.', 'تحديد الألوان، الخطوط، والتوجه البصري قبل بدء التصميم.') },
    concept: { nome: bi('Concept & logomark', 'المفهوم التصميمي والشعار'), riga: bi('Primary mark and graphic system crafted around your brief.', 'رسم الشعار والنظام البصري وفق التوجه المعتمد.') },
    sistema: { nome: bi('Visual system & brand book', 'النظام البصري ودليل العلامة'), riga: bi('Layouts, applications and brand rules delivered in a complete guide.', 'قواعد الاستخدام والتطبيقات الشاملة في دليل علامة متكامل.') },
    file: { nome: bi('Final production files', 'ملفات الإنتاج النهائية'), riga: bi('Every vector and print-ready asset handed over cleanly.', 'تسليم جميع الملفات بصيغ الفيكتور والطباعة جاهزة للاستخدام.') },

    mappa: { nome: bi('Architecture & page map', 'مخطط الصفحات والتجربة'), riga: bi('Every screen, user flow and call to action structured clearly.', 'تحديد هيكلية الصفحات ورحلة المستخدم بدقة.') },
    direzione: { nome: bi('Interface design direction', 'الاتجاه البصري للواجهة'), riga: bi('Desktop and mobile screens crafted in bilingual harmony.', 'تصميم الواجهات باللغتين مع توافق كامل بين الشاشات.') },
    home: { nome: bi('Full prototype & UI kit', 'النماذج التفاعلية ونظام التصميم'), riga: bi('Interactive screens reviewed cleanly before engineering.', 'اعتماد النماذج الكاملة للحاسوب والهاتف قبل البرمجة.') },
    sviluppo: { nome: bi('Staging build & QA', 'البرمجة على رابط معاينة حي'), riga: bi('Fast responsive code tested across devices on a live preview link.', 'برمجة سريعة ومتجاوبة على رابط معاينة مباشر لتجربتك.') },
    online: { nome: bi('Launch & full handover', 'الإطلاق والتسليم النهائي'), riga: bi('Live on your official domain with all credentials handed over.', 'النشر على نطاقك الرسمي وتسليم كافة الصلاحيات.') },

    copione: { nome: bi('Concept, script & 3D staging', 'الفكرة والسيناريو أو مشاهد 3D'), riga: bi('Narrative structure, pacing and visual shot list locked.', 'صياغة القصة والمشاهد الثانية تلو الأخرى قبل الإنتاج.') },
    stile: { nome: bi('Styleframes & look development', 'الإطارات الأولية والستايل البصري'), riga: bi('Lighting, textures, typography and sound direction tested first.', 'اعتماد الشكل البصري والإضاءة والهوية الصوتية أولاً.') },
    animazione: { nome: bi('Production, motion & sound', 'التحريك والموشن والهندسة الصوتية'), riga: bi('Full animation or 3D render polished to custom sound design.', 'التنفيذ الكامل متزامناً مع الموسيقى والمؤثرات الصوتية.') },
    consegna: { nome: bi('Master files delivery', 'التسليم النهائي بجميع الصيغ'), riga: bi('Exported in every vertical, horizontal and print format needed.', 'تصدير كافة المقاسات العمودية والأفقية وعالية الدقة.') },

    audit: { nome: bi('Channel audit & content pillars', 'تدقيق القنوات ومحاور المحتوى'), riga: bi('Voice, visual templates and audience pillars aligned.', 'بناء نبرة الصوت والقوالب البصرية ومحاور النشر.') },
    calendar: { nome: bi('Monthly calendar & production', 'تقويم المحتوى وإنتاج المخرجات'), riga: bi('Posts, reels, copywriting and ad creatives prepared ahead.', 'كتابة وتصميم المنشورات والريلز والإعلانات بشكل مسبق.') },
    launch_ads: { nome: bi('Publishing & paid execution', 'النشر وتفعيل الحملات المدفوعة'), riga: bi('Rollout, targeting setup and daily optimization.', 'إطلاق الحملات وإدارة الاستهداف والتحسين اليومي.') },
    reporting: { nome: bi('Analytics & growth review', 'قياس الأداء والتقارير'), riga: bi('Clear monthly metrics driving the next creative sprint.', 'تقارير أداء واضحة توجه دورة المحتوى التالية.') },

    blueprint: { nome: bi('Workflow audit & AI blueprint', 'تدقيق العمليات ومخطط الذكاء الاصطناعي'), riga: bi('Mapping touchpoints, data sources, tools and guardrails.', 'تحديد نقاط الربط ومصادر المعرفة وقواعد الحماية.') },
    knowledge: { nome: bi('Knowledge base & agent prompt', 'تجهيز قاعدة المعرفة والوكيل'), riga: bi('Training on your company tone, FAQs, services and routing.', 'تدريب الوكيل على خدمات الشركة ونبرة صوتها بدقة.') },
    integration: { nome: bi('API, WhatsApp & CRM wiring', 'الربط البرمجي مع واتساب وCRM'), riga: bi('Live sandbox testing on WhatsApp, web chat, or B2B pipelines.', 'اختبار الربط والتدفق الحقيقي قبل التفعيل الرسمي.') },
    handover_ai: { nome: bi('Launch & team enablement', 'التشغيل الفعلي وتدريب الفريق'), riga: bi('Monitoring dashboard, logs and team handover.', 'تفعيل النظام مع لوحة مراقبة وتدريب فريقك.') }
  };

  const ROADMAPS = {
    identity: ['strategia', 'moodboard', 'concept', 'sistema', 'file'],
    website: ['mappa', 'direzione', 'home', 'sviluppo', 'online'],
    identity_website: ['strategia', 'moodboard', 'concept', 'sistema', 'mappa', 'home', 'sviluppo', 'online'],
    video: ['copione', 'stile', 'animazione', 'consegna'],
    campaigns: ['audit', 'calendar', 'launch_ads', 'reporting'],
    ai_automation: ['blueprint', 'knowledge', 'integration', 'handover_ai']
  };

  function getActiveIds(answers = {}) {
    return SCREENS.filter((s) => !s.se || s.se(answers)).map((s) => s.id);
  }

  function isValidOptionValue(screen, val) {
    if (!screen) return false;
    if (screen.tipo === 'uno') {
      return typeof val === 'string' && screen.opzioni.some((o) => o.id === val);
    }
    if (screen.tipo === 'piu') {
      const maxLen = screen.max || screen.opzioni.length;
      return Array.isArray(val) &&
        val.length > 0 &&
        val.length <= maxLen &&
        new Set(val).size === val.length &&
        val.every((v) => screen.opzioni.some((o) => o.id === v)) &&
        (!screen.esclusiva || !val.includes(screen.esclusiva) || val.length === 1);
    }
    return false;
  }

  function sanitizeAnswers(raw = {}) {
    const allowed = new Set(getActiveIds(raw));
    const out = {};
    for (const [k, v] of Object.entries(raw)) {
      if (allowed.has(k)) out[k] = v;
    }
    return out;
  }

  function nextId(answers, current) {
    const ids = getActiveIds(answers);
    const i = ids.indexOf(current);
    return i >= 0 && i < ids.length - 1 ? ids[i + 1] : null;
  }

  function prevId(answers, current) {
    const ids = getActiveIds(answers);
    const i = ids.indexOf(current);
    return i > 0 ? ids[i - 1] : null;
  }

  function toggleMulti(screen, cur = [], picked) {
    if (cur.includes(picked)) return cur.filter((x) => x !== picked);
    if (screen.esclusiva && picked === screen.esclusiva) return [picked];
    const filtered = screen.esclusiva ? cur.filter((x) => x !== screen.esclusiva) : cur;
    if (screen.max && filtered.length >= screen.max) return filtered;
    return [...filtered, picked];
  }

  const EMAIL_RE = /^[^\s@<>"'(),;:]{1,64}@[^\s@<>"'(),;:]{1,190}\.[a-z]{2,24}$/i;
  const TEL_RE = /^\+?[0-9 ().-]{6,30}$/;
  const cleanStr = (v) => String(v ?? '')
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00A0]/g, '')
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0))
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  function validateSubmission(payload) {
    const errs = [];
    const r = sanitizeAnswers(payload.risposte || {});
    for (const sid of getActiveIds(r)) {
      const sc = SCREEN_MAP[sid];
      if ((sc.tipo === 'uno' || sc.tipo === 'piu') && !isValidOptionValue(sc, r[sid])) {
        errs.push(sid);
      }
    }
    const checkField = (field, source) => {
      if (!field) return '';
      const val = cleanStr(source?.[field.id]);
      if (!val) {
        if (field.obbligatorio) errs.push(field.id);
        return '';
      }
      if (val.length > field.max || (field.min && val.length < field.min)) {
        errs.push(field.id);
      }
      return val;
    };

    const projById = Object.fromEntries(SCREEN_MAP.progetto.campi.map((c) => [c.id, c]));
    const riga = checkField(projById.riga, payload.testi);
    const link = checkField(projById.link, payload.testi);
    const msg = checkField(projById.messaggio, payload.testi);

    const contById = Object.fromEntries(SCREEN_MAP.contatti.campi.map((c) => [c.id, c]));
    const nome = checkField(contById.nome, payload.contatti);
    const whatsapp = checkField(contById.whatsapp, payload.contatti);
    const email = checkField(contById.email, payload.contatti).toLowerCase();

    if (whatsapp && !TEL_RE.test(whatsapp)) errs.push('whatsapp');
    if (email && !EMAIL_RE.test(email)) errs.push('email');
    if (payload.consenso !== true) errs.push('consenso');

    return {
      ok: errs.length === 0,
      errori: [...new Set(errs)],
      pulito: {
        risposte: r,
        testi: { riga, link, messaggio: msg },
        contatti: { nome, whatsapp, email }
      }
    };
  }

  function optLabel(screenId, optId, lang) {
    const sc = SCREEN_MAP[screenId];
    if (!sc || !sc.opzioni) return String(optId);
    if (Array.isArray(optId)) return optId.map((id) => optLabel(screenId, id, lang));
    const found = sc.opzioni.find((o) => o.id === optId);
    return found ? (found.label[lang] || found.label.en) : String(optId);
  }

  function buildNarrativeSummary(rawAnswers, lang = 'en') {
    const r = sanitizeAnswers(rawAnswers);
    if (!r.servizio) return '';
    const isAr = lang === 'ar';

    const serviceNames = {
      identity: isAr ? 'هوية بصرية واستراتيجية علامة' : 'A brand identity & strategy system',
      website: isAr ? 'موقع إلكتروني أو منصة رقمية مخصصة' : 'A custom website or digital platform',
      identity_website: isAr ? 'هوية بصرية متكاملة مع موقع إلكتروني' : 'A complete brand identity paired with a website',
      video: isAr ? 'إنتاج فيديو، موشن جرافيك أو تصميم 3D' : 'A video, motion or 3D production',
      campaigns: isAr ? 'إدارة محتوى وحملات تسويقية' : 'A social, content & paid campaigns program',
      ai_automation: isAr ? 'منظومة أتمتة ووكلاء ذكاء اصطناعي' : 'An AI automation & intelligent B2B system'
    };

    const parts = [serviceNames[r.servizio] || ''];

    if (r.marchio) {
      parts.push(r.marchio === 'rinnovo'
        ? (isAr ? 'لتجديد وتطوير علامة قائمة' : 'refreshing an existing brand')
        : (isAr ? 'تُبنى من الصفر' : 'built from scratch'));
    }
    if (r.pagine) {
      const pMap = {
        una: isAr ? 'من صفحة هبوط مركزة' : 'focused on a single landing page',
        sei: isAr ? 'من حتى 6 صفحات' : 'across up to six pages',
        molte: isAr ? 'كمنصة مخصصة تفوق 6 صفحات' : 'as a custom 6+ page digital platform'
      };
      parts.push(pMap[r.pagine]);
    }
    if (r.video_scope) parts.push(optLabel('video_scope', r.video_scope, lang));
    if (r.campaign_focus) parts.push(optLabel('campaign_focus', r.campaign_focus, lang));
    if (r.ai_focus) parts.push(optLabel('ai_focus', r.ai_focus, lang));

    if (r.settore && r.settore !== 'altro') {
      const sTxt = optLabel('settore', r.settore, lang);
      parts.push(isAr ? `في قطاع ${sTxt}` : `in the ${sTxt.toLowerCase()} sector`);
    }
    if (r.budget) parts.push(optLabel('budget', r.budget, lang));
    if (r.quando) parts.push(optLabel('quando', r.quando, lang));

    return parts.filter(Boolean).join(isAr ? '، ' : ', ') + '.';
  }

  function buildWhatsAppText(stateObj, lang = 'ar') {
    const isAr = lang === 'ar';
    const r = sanitizeAnswers(stateObj.r || {});
    const intro = stateObj.ref === 'dadsters'
      ? 'مرحبا وكالة جسر، نحن من طرف السيد معتز نود الحديث عن مشروع جديد'
      : (isAr ? 'مرحباً وكالة جسر، إليكم ملخص استبيان مشروعي:' : 'Hi JISR Agency, here is my project brief summary:');
    const lines = [
      intro,
      ''
    ];
    if (stateObj.serviceSlug && PROFILE_SERVICE_MAP[stateObj.serviceSlug]) {
      const m = PROFILE_SERVICE_MAP[stateObj.serviceSlug];
      lines.push((isAr ? '• التخصص المختار: ' : '• Discipline: ') + (isAr ? m.nameAr : m.nameEn));
    }
    for (const sid of getActiveIds(r)) {
      const sc = SCREEN_MAP[sid];
      if ((sc.tipo === 'uno' || sc.tipo === 'piu') && r[sid]) {
        const val = Array.isArray(r[sid]) ? optLabel(sid, r[sid], lang).join(' / ') : optLabel(sid, r[sid], lang);
        lines.push(`• ${sc.titolo[lang]} ${val}`);
      }
    }
    if (stateObj.testi?.riga) lines.push((isAr ? '• وصف المشروع: ' : '• Project: ') + stateObj.testi.riga);
    if (stateObj.testi?.link) lines.push((isAr ? '• الرابط الحالي: ' : '• Link: ') + stateObj.testi.link);
    if (stateObj.testi?.messaggio) lines.push((isAr ? '• ملاحظات إضافية: ' : '• Notes: ') + stateObj.testi.messaggio);
    lines.push('');
    if (stateObj.contatti?.nome) lines.push((isAr ? 'الاسم: ' : 'Name: ') + stateObj.contatti.nome);
    if (stateObj.contatti?.whatsapp) lines.push((isAr ? 'رقم الهاتف: ' : 'Phone: ') + stateObj.contatti.whatsapp);
    if (stateObj.contatti?.email) lines.push((isAr ? 'البريد: ' : 'Email: ') + stateObj.contatti.email);
    return lines.join('\n');
  }

  // --- State & DOM Setup ---
  const STORAGE_KEY = 'jisr-start-v3';
  const LEGACY_KEYS = ['radez-start-v1', 'jisr-start-v2'];
  const KEY_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  const docEl = document.documentElement;
  const mainEl = document.querySelector('[data-main]');
  const barEl = document.querySelector('[data-barra]');
  const config = JSON.parse(document.getElementById('st-dati')?.textContent || '{"api":"/api/contact","sito":"/"}');

  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hasHover = matchMedia('(hover: hover) and (pointer: fine)');

  const emptyState = () => ({
    r: {},
    testi: {},
    contatti: {},
    consenso: false,
    at: 'apertura',
    serviceSlug: null,
    ref: null,
    fatto: null,
    t0: Date.now()
  });

  let state = emptyState();
  let currentForm = null;
  let screenToken = 0;
  let submitting = false;

  const lang = () => (LANGS.includes(window.__radezLang) ? window.__radezLang : 'ar');
  const txt = (obj) => (obj && typeof obj === 'object' ? (obj[lang()] ?? obj.en) : (obj ?? ''));

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: 3, s: state }));
    } catch {}
  }

  function loadState() {
    try {
      LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      return parsed && parsed.v === 3 ? parsed.s : null;
    } catch {
      return null;
    }
  }

  function setupViewportUnits() {
    const coarse = matchMedia('(hover: none), (pointer: coarse)').matches;
    const probe = document.createElement('div');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:0;visibility:hidden;pointer-events:none';
    (document.body || docEl).appendChild(probe);
    let lastW = 0;
    let lastH = 0;
    const measure = () => {
      lastW = innerWidth;
      lastH = innerHeight;
      for (const unit of ['svh', 'lvh']) {
        probe.style.height = `100${unit}`;
        docEl.style.setProperty(`--${unit}`, `${(probe.getBoundingClientRect().height / 100).toFixed(4)}px`);
      }
    };
    measure();
    addEventListener('resize', () => {
      if (coarse && innerWidth === lastW && Math.abs(innerHeight - lastH) <= lastH * 0.25) return;
      measure();
    });
  }

  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') node.className = v;
      else if (k === 'text') node.textContent = v;
      else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? '' : v);
    }
    for (const ch of children.flat()) {
      if (ch != null) node.append(ch);
    }
    return node;
  }

  function updateProgress(screenId) {
    if (!barEl) return;
    if (screenId === 'fine') {
      barEl.style.transform = 'scaleX(1)';
      return;
    }
    const active = getActiveIds(state.r).filter((id) => id !== 'apertura' && id !== 'fine');
    const idx = active.indexOf(screenId);
    const ratio = idx < 0 ? 0 : Math.min(1, idx / Math.max(1, active.length));
    barEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }

  function renderHeader(screen) {
    const groupKey = GROUP_OF[screen.id];
    const items = [];
    if (screen.id !== 'apertura') {
      items.push(
        el('button', {
          type: 'button',
          class: 'st__back mono',
          'data-back': true,
          'aria-label': txt(UI.indietro),
          onclick: goBack
        }, el('span', { class: 'st__freccia', 'aria-hidden': 'true', text: lang() === 'ar' ? '\u2192' : '\u2190' }))
      );
    }
    items.push(
      el('p', {
        class: 'st__label mono',
        text: screen.id === 'apertura' ? txt(screen.label) : (groupKey ? txt(UI.gruppi[groupKey]) : '')
      })
    );

    const nodes = [];
    if (state.serviceSlug && PROFILE_SERVICE_MAP[state.serviceSlug] && screen.id !== 'apertura' && screen.id !== 'fine') {
      const m = PROFILE_SERVICE_MAP[state.serviceSlug];
      const badgeName = lang() === 'ar' ? m.nameAr : m.nameEn;
      nodes.push(
        el('p', { class: 'st__service-badge mono' },
          el('span', { text: txt(UI.selectedLabel) }),
          el('strong', { text: badgeName })
        )
      );
    }
    nodes.push(el('div', { class: 'st__top' }, items));
    return nodes;
  }

  function renderOption(screen, option, idx, curVal) {
    const active = Array.isArray(curVal) ? curVal.includes(option.id) : curVal === option.id;
    const keyBadge = hasHover.matches && idx < KEY_LETTERS.length
      ? el('kbd', { class: 'st__key mono', 'aria-hidden': 'true', text: KEY_LETTERS[idx] })
      : null;
    const content = el('span', { class: 'st__txt' },
      el('span', { class: 'st__opt-l', text: txt(option.label) }),
      option.hint ? el('span', { class: 'st__opt-h', text: txt(option.hint) }) : null
    );
    return el('button', {
      type: 'button',
      class: `st__opt${active ? ' is-on' : ''}`,
      'aria-pressed': active ? 'true' : 'false',
      'data-opt': option.id,
      onclick: () => pickOption(screen, option.id)
    }, keyBadge, content);
  }

  function renderChoiceScreen(screen) {
    const val = state.r[screen.id];
    const variant = screen.chip
      ? 'chip'
      : (screen.opzioni.some((o) => o.hint) || screen.opzioni.length >= 4 ? 'card' : 'riga');
    const optsWrap = el('div', {
      class: `st__opts st__opts--${variant}`,
      role: 'group',
      'aria-labelledby': `q-${screen.id}`
    }, screen.opzioni.map((o, i) => renderOption(screen, o, i, val)));

    const nodes = [
      ...renderHeader(screen),
      el('h1', { class: 'st__q', id: `q-${screen.id}`, tabindex: '-1', text: txt(screen.titolo) })
    ];
    if (screen.sotto) nodes.push(el('p', { class: 'st__sub', text: txt(screen.sotto) }));
    nodes.push(optsWrap);

    if (screen.tipo === 'piu') {
      const ok = isValidOptionValue(screen, val);
      nodes.push(
        el('div', { class: 'st__azioni' },
          el('button', {
            type: 'button',
            class: 'btn st__avanti',
            'data-avanti': true,
            disabled: !ok,
            onclick: () => goForward(screen.id)
          },
          el('span', { text: txt(UI.avanti) }),
          el('span', { class: 'st__invio', 'aria-hidden': 'true', text: '\u21B5' })),
          hasHover.matches ? el('span', { class: 'st__hint mono', text: txt(UI.premi) }) : null
        )
      );
    }
    return nodes;
  }

  function renderInputField(field, value, bucket) {
    const fid = `f-${field.id}`;
    if (field.tipo === 'textarea') {
      const area = el('textarea', {
        id: fid,
        name: field.id,
        class: 'st__input st__area',
        maxlength: field.max,
        rows: 3,
        placeholder: field.esempio ? txt(field.esempio) : null,
        autocomplete: 'off',
        oninput: (ev) => {
          state[bucket][field.id] = ev.target.value;
          ev.target.closest('.st__field')?.classList.remove('is-err');
          const errEl = currentForm?.querySelector('[data-errore]');
          if (errEl) errEl.textContent = '';
          saveState();
          syncButtonState();
        }
      });
      area.value = value || '';
      return el('label', { class: 'st__field', for: fid },
        el('span', { class: 'st__flabel mono', text: txt(field.label) }),
        area
      );
    }

    const input = el('input', {
      id: fid,
      name: field.id,
      class: 'st__input',
      type: field.tipo || 'text',
      value: value || '',
      maxlength: field.max,
      autocomplete: field.auto || 'off',
      required: field.obbligatorio,
      placeholder: field.esempio ? txt(field.esempio) : null,
      inputmode: field.tipo === 'tel' ? 'tel' : (field.tipo === 'email' ? 'email' : null),
      spellcheck: field.tipo === 'email' ? 'false' : null,
      autocapitalize: field.tipo === 'email' ? 'none' : null,
      enterkeyhint: 'next',
      oninput: (ev) => {
        state[bucket][field.id] = ev.target.value;
        ev.target.closest('.st__field')?.classList.remove('is-err');
        const errEl = currentForm?.querySelector('[data-errore]');
        if (errEl) errEl.textContent = '';
        saveState();
        syncButtonState();
      }
    });
    return el('label', { class: 'st__field', for: fid },
      el('span', { class: 'st__flabel mono', text: txt(field.label) }),
      input
    );
  }

  function renderTextScreen(screen) {
    return [
      ...renderHeader(screen),
      el('h1', { class: 'st__q', id: `q-${screen.id}`, tabindex: '-1', text: txt(screen.titolo) }),
      el('div', { class: 'st__fields' }, screen.campi.map((c) => renderInputField(c, state.testi[c.id], 'testi'))),
      el('div', { class: 'st__azioni' },
        el('button', { type: 'submit', class: 'btn st__avanti', 'data-avanti': true },
          el('span', { text: txt(UI.avanti) }),
          el('span', { class: 'st__invio', 'aria-hidden': 'true', text: '\u21B5' })
        ),
        hasHover.matches ? el('span', { class: 'st__hint mono', text: txt(UI.premi) }) : null
      )
    ];
  }

  function renderContactScreen(screen) {
    const check = el('input', {
      type: 'checkbox',
      id: 'f-consenso',
      class: 'st__check',
      checked: state.consenso,
      onchange: (ev) => {
        state.consenso = ev.target.checked;
        currentForm?.querySelector('.st__consenso')?.classList.remove('is-err');
        const errEl = currentForm?.querySelector('[data-errore]');
        if (errEl) errEl.textContent = '';
        saveState();
        syncButtonState();
      }
    });
    return [
      ...renderHeader(screen),
      el('h1', { class: 'st__q', id: `q-${screen.id}`, tabindex: '-1', text: txt(screen.titolo) }),
      el('div', { class: 'st__fields' },
        ...screen.campi.map((c) => renderInputField(c, state.contatti[c.id], 'contatti')),
        el('label', { class: 'st__miele', 'aria-hidden': 'true' },
          'Company',
          el('input', { type: 'text', name: 'company', tabindex: '-1', autocomplete: 'off', 'data-miele': true })
        )
      ),
      el('label', { class: 'st__consenso', for: 'f-consenso' },
        check,
        el('span', { class: 'st__box', 'aria-hidden': 'true' }),
        el('span', { text: txt(screen.consenso) })
      ),
      el('p', { class: 'st__nota', text: txt(screen.nota) }),
      el('p', { class: 'st__errore', role: 'alert', 'data-errore': true }),
      el('div', { class: 'st__err-actions', 'data-errore-actions': true, hidden: true }),
      el('div', { class: 'st__azioni' },
        el('button', { type: 'submit', class: 'btn st__avanti', 'data-avanti': true, 'data-invia': true },
          el('span', { text: txt(screen.tasto) })
        )
      )
    ];
  }

  function renderOpeningScreen(screen) {
    return [
      ...renderHeader(screen),
      el('h1', { class: 'st__q st__q--apertura', id: 'q-apertura', tabindex: '-1' },
        txt(screen.titolo),
        el('span', { class: 'st__caret', 'aria-hidden': 'true' })
      ),
      el('p', { class: 'st__sub st__sub--apertura', text: txt(screen.sotto) }),
      el('div', { class: 'st__azioni' },
        el('button', { type: 'button', class: 'btn st__avanti', 'data-avanti': true, onclick: () => goForward('apertura') },
          el('span', { text: txt(screen.tasto) })
        ),
        hasHover.matches ? el('span', { class: 'st__hint mono', text: txt(UI.premi) }) : null
      )
    ];
  }

  function renderDoneScreen(screen) {
    const doneData = state.fatto || {
      nome: state.contatti.nome || '',
      r: state.r,
      testi: state.testi,
      contatti: state.contatti,
      serviceSlug: state.serviceSlug,
      ref: state.ref,
      backendSent: false
    };
    const firstName = String(doneData.nome || '').trim().split(' ')[0] || '';
    const roadmapIds = ROADMAPS[doneData.r?.servizio] || ROADMAPS.identity;
    const steps = roadmapIds.map((id) => ({
      nome: txt(PHASES[id].nome),
      riga: txt(PHASES[id].riga)
    }));

    const waBody = buildWhatsAppText({
      r: doneData.r,
      testi: doneData.testi || state.testi,
      contatti: doneData.contatti || state.contatti,
      serviceSlug: doneData.serviceSlug || state.serviceSlug,
      ref: doneData.ref || state.ref
    }, lang());
    const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waBody)}`;

    const copyBtn = el('button', {
      type: 'button',
      class: 'st__copy-btn',
      text: txt(UI.copyBrief),
      onclick: async () => {
        try {
          await navigator.clipboard.writeText(waBody);
          copyBtn.textContent = txt(UI.copied);
          setTimeout(() => { copyBtn.textContent = txt(UI.copyBrief); }, 2500);
        } catch {}
      }
    });

    const titleText = firstName
      ? `${txt(screen.titolo).replace('{nome}', firstName)}.`
      : (lang() === 'ar' ? 'شكراً لتواصلك مع وكالة جسر.' : 'Thank you for contacting JISR Agency.');

    return [
      el('div', { class: 'st__top' },
        el('p', { class: 'st__label mono', text: txt(UI.gruppi.fine) })
      ),
      el('h1', { class: 'st__q', id: 'q-fine', tabindex: '-1', text: titleText }),
      el('p', { class: 'st__riassunto', text: buildNarrativeSummary(doneData.r, lang()) }),
      el('div', { class: 'st__fasi' },
        el('p', { class: 'st__flabel mono', text: txt(screen.fasi) }),
        el('ol', { class: 'st__fasi-l' },
          steps.map((st, idx) =>
            el('li', {},
              el('span', { class: 'st__fase-n mono', text: String(idx + 1).padStart(2, '0') }),
              el('span', { class: 'st__fase-t' },
                el('span', { class: 'st__fase-nome', text: st.nome }),
                el('span', { class: 'st__fase-riga', text: st.riga })
              )
            )
          )
        )
      ),
      el('p', { class: 'st__promessa', text: txt(screen.promessa) }),
      el('p', { class: 'st__nota', text: txt(doneData.backendSent ? screen.copiaOk : screen.copiaDirect) }),
      el('div', { class: 'st__dopo' },
        el('a', { href: waHref, target: '_blank', rel: 'noopener', class: 'btn st__cta-wa', text: txt(UI.waSend) }),
        copyBtn,
        el('a', { href: (lang() === 'ar' && /^\/ar(\/|$)/i.test(location.pathname)) ? '/ar' : '/', class: 'mono', text: txt(UI.sito) }),
        el('button', { type: 'button', class: 'mono', 'data-ricomincia': true, text: txt(UI.ricomincia), onclick: resetAll })
      ),
      el('p', { class: 'st__firma' },
        el('span', { class: 'nm' },
          el('span', { class: 'nm__l', text: lang() === 'ar' ? 'وكالة' : 'JISR' }),
          ' ',
          el('span', { class: 'nm__r', text: lang() === 'ar' ? 'جسر' : 'Agency' })
        )
      )
    ];
  }

  const RENDERERS = {
    apertura: renderOpeningScreen,
    uno: renderChoiceScreen,
    piu: renderChoiceScreen,
    testo: renderTextScreen,
    contatti: renderContactScreen,
    fine: renderDoneScreen
  };

  async function showScreen(screenId, direction = 1, { historyMode = 'push', animate = true } = {}) {
    const screen = SCREEN_MAP[screenId];
    if (!screen) return;

    const myToken = ++screenToken;
    state.at = screenId;
    saveState();
    updateProgress(screenId);
    docEl.dataset.schermata = screenId;

    const curN = history.state?.n || 0;
    if (historyMode === 'push') {
      try { history.pushState({ st: screenId, n: curN + 1 }, '', location.href); } catch {}
    } else if (historyMode === 'replace') {
      try { history.replaceState({ st: screenId, n: curN }, '', location.href); } catch {}
    }

    const oldForms = [...mainEl.querySelectorAll('.st__screen')];
    const nextForm = el('form', {
      class: `st__screen st__screen--${screen.tipo}`,
      'data-screen': screenId,
      novalidate: true,
      onsubmit: (ev) => { ev.preventDefault(); handleSubmit(screen); }
    }, RENDERERS[screen.tipo](screen));

    currentForm = nextForm;

    if (oldForms.length) {
      oldForms.forEach((of) => {
        try { of.getAnimations?.().forEach((a) => a.cancel()); } catch {}
      });
      if (animate && !prefersReduced.matches && oldForms[0].animate && screenId !== 'fine') {
        const exitAnim = oldForms[0].animate(
          [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${-8 * direction}px)` }],
          { duration: 55, easing: 'ease-in', fill: 'forwards' }
        );
        await Promise.race([
          exitAnim.finished.catch(() => {}),
          new Promise((r) => setTimeout(r, 75))
        ]);
        if (myToken !== screenToken) {
          oldForms.forEach((of) => of.remove());
          return;
        }
      }
      oldForms.forEach((of) => of.remove());
    }

    mainEl.querySelectorAll('noscript, .st__screen').forEach((n) => n.remove());
    mainEl.append(nextForm);
    window.scrollTo(0, 0);

    if (animate && nextForm.animate) {
      const targets = nextForm.querySelectorAll(
        '.st__service-badge, .st__top, .st__q, .st__sub, .st__opt, .st__field, .st__consenso, .st__nota, .st__azioni, .st__riassunto, .st__fasi li, .st__promessa, .st__firma, .st__dopo'
      );
      [...targets].forEach((node, i) => {
        node.animate(
          prefersReduced.matches
            ? [{ opacity: 0 }, { opacity: 1 }]
            : [{ opacity: 0, transform: `translateY(${12 * direction}px)` }, { opacity: 1, transform: 'none' }],
          {
            duration: prefersReduced.matches ? 80 : 140,
            delay: prefersReduced.matches ? 0 : Math.min(i, 4) * 10,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            fill: 'backwards'
          }
        );
      });
    }

    const qHeading = nextForm.querySelector('.st__q');
    const firstIn = nextForm.querySelector('.st__input');
    if (firstIn && hasHover.matches) firstIn.focus({ preventScroll: true });
    else qHeading?.focus({ preventScroll: true });

    syncButtonState();
  }

  function pickOption(screen, optId) {
    if (screen.tipo === 'uno') {
      state.r[screen.id] = optId;
      state.r = sanitizeAnswers(state.r);
      saveState();
      currentForm?.querySelectorAll('.st__opt').forEach((btn) => {
        const isOn = btn.dataset.opt === optId;
        btn.classList.toggle('is-on', isOn);
        btn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
      });
      clearTimeout(pickOption._t);
      pickOption._t = setTimeout(() => goForward(screen.id), prefersReduced.matches ? 40 : 120);
      return;
    }

    const updated = toggleMulti(screen, state.r[screen.id] || [], optId);
    if (updated.length) state.r[screen.id] = updated;
    else delete state.r[screen.id];
    saveState();

    const cur = state.r[screen.id] || [];
    currentForm?.querySelectorAll('.st__opt').forEach((btn) => {
      const isOn = cur.includes(btn.dataset.opt);
      btn.classList.toggle('is-on', isOn);
      btn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
    });
    syncButtonState();
  }

  function goForward(fromId) {
    if (state.at !== fromId) return;
    const sc = SCREEN_MAP[fromId];
    if ((sc.tipo === 'uno' || sc.tipo === 'piu') && !isValidOptionValue(sc, state.r[fromId])) return;
    const nxt = nextId(state.r, fromId);
    if (nxt) showScreen(nxt, 1);
  }

  function goBack() {
    const prev = prevId(state.r, state.at);
    if (prev) {
      if ((history.state?.n || 0) > 0 && history.state.st === state.at) {
        history.back();
        return;
      }
      showScreen(prev, -1, { historyMode: 'replace' });
    }
  }

  function syncButtonState() {
    if (!currentForm) return;
    const sc = SCREEN_MAP[state.at];
    const btn = currentForm.querySelector('[data-avanti]');
    if (!btn || !sc) return;

    if (sc.tipo === 'piu') {
      btn.disabled = !isValidOptionValue(sc, state.r[sc.id]);
    } else if (sc.tipo === 'testo') {
      const check = validateSubmission({ risposte: {}, testi: state.testi, contatti: {}, consenso: false });
      btn.disabled = check.errori.some((e) => e === 'riga' || e === 'link' || e === 'messaggio');
    } else if (sc.tipo === 'contatti') {
      btn.disabled = submitting;
    }
  }

  async function handleSubmit(screen) {
    if (screen.tipo === 'testo') {
      const v = validateSubmission({ risposte: {}, testi: state.testi, contatti: {}, consenso: false });
      if (v.errori.includes('riga') || v.errori.includes('link') || v.errori.includes('messaggio')) {
        const bad = ['riga', 'link', 'messaggio'].find((k) => v.errori.includes(k));
        const badEl = currentForm.querySelector(`#f-${bad}`);
        badEl?.closest('.st__field')?.classList.add('is-err');
        badEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        badEl?.focus();
        return;
      }
      goForward(screen.id);
      return;
    }

    if (screen.tipo !== 'contatti' || submitting) return;

    const errBox = currentForm.querySelector('[data-errore]');
    const errActions = currentForm.querySelector('[data-errore-actions]');
    if (errActions) {
      errActions.hidden = true;
      errActions.innerHTML = '';
    }

    const payload = {
      risposte: sanitizeAnswers(state.r),
      testi: state.testi,
      contatti: state.contatti,
      consenso: state.consenso === true,
      lingua: lang()
    };
    const v = validateSubmission(payload);
    const contactErrs = v.errori.filter((e) => ['nome', 'whatsapp', 'email'].includes(e));

    currentForm.querySelectorAll('.st__field').forEach((fEl) => {
      const nm = fEl.querySelector('input, textarea')?.name;
      fEl.classList.toggle('is-err', contactErrs.includes(nm));
    });
    const consensoWrap = currentForm.querySelector('.st__consenso');
    consensoWrap?.classList.toggle('is-err', v.errori.includes('consenso'));

    if (contactErrs.length) {
      if (contactErrs[0] === 'nome') {
        errBox.textContent = txt(UI.nomeReq);
      } else if (contactErrs[0] === 'whatsapp') {
        const rawWa = cleanStr(state.contatti.whatsapp);
        errBox.textContent = txt(rawWa ? UI.whatsapp : UI.whatsappReq);
      } else if (contactErrs[0] === 'email') {
        errBox.textContent = txt(UI.email);
      } else {
        errBox.textContent = '';
      }
      const badEl = currentForm.querySelector(`#f-${contactErrs[0]}`);
      badEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      badEl?.focus();
      return;
    }

    if (v.errori.includes('consenso')) {
      errBox.textContent = txt(UI.consenso);
      consensoWrap?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      currentForm.querySelector('#f-consenso')?.focus({ preventScroll: true });
      return;
    }

    if (!v.ok) {
      errBox.textContent = txt(UI.errore);
      return;
    }

    submitting = true;
    const sendBtn = currentForm.querySelector('[data-invia]');
    sendBtn.disabled = true;
    sendBtn.setAttribute('data-loading', 'true');
    sendBtn.firstChild.textContent = txt(UI.invio);
    errBox.textContent = '';

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 8000) : 0;

    let backendSent = false;
    try {
      const readable = Object.fromEntries(
        Object.entries(payload.risposte).map(([k, val]) => [
          k,
          Array.isArray(val) ? optLabel(k, val, lang()).join(' / ') : optLabel(k, val, lang())
        ])
      );
      const mailPayload = {
        _subject: (lang() === 'ar' ? 'استبيان مشروع جديد — ' : 'New Project Brief — ') + (v.pulito.contatti.nome || ''),
        _replyto: v.pulito.contatti.email || '',
        Name: v.pulito.contatti.nome || '',
        Phone: v.pulito.contatti.whatsapp || '—',
        Email: v.pulito.contatti.email || '—',
        Language: lang() === 'ar' ? 'العربية' : 'English',
        Discipline: state.serviceSlug || '',
        Summary: buildNarrativeSummary(v.pulito.risposte, lang()),
        Project_Line: v.pulito.testi.riga || '',
        Website_Link: v.pulito.testi.link || '—',
        Message: v.pulito.testi.messaggio || '—',
        ...readable,
        _honey: currentForm.querySelector('[data-miele]')?.value || ''
      };

      const res = await fetch(config.api || '/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(mailPayload),
        signal: controller ? controller.signal : undefined
      });

      if (res.status === 429) throw Object.assign(new Error('rate_limit'), { troppi: true });
      if (res.ok) {
        backendSent = true;
      } else if (res.status !== 404 && res.status !== 405) {
        throw new Error(String(res.status));
      }

      state.fatto = {
        nome: v.pulito.contatti.nome,
        r: v.pulito.risposte,
        testi: { ...v.pulito.testi },
        contatti: { ...v.pulito.contatti },
        serviceSlug: state.serviceSlug,
        ref: state.ref,
        backendSent,
        quando: Date.now()
      };
      saveState();
      showScreen('fine', 1, { historyMode: 'replace' });
    } catch (err) {
      errBox.textContent = txt(err.troppi ? UI.troppi : UI.errore);
      if (errActions && !err.troppi) {
        const waBody = buildWhatsAppText({
          r: v.pulito.risposte,
          testi: v.pulito.testi,
          contatti: v.pulito.contatti,
          serviceSlug: state.serviceSlug,
          ref: state.ref
        }, lang());
        const waFallbackHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waBody)}`;
        errActions.append(
          el('a', { href: waFallbackHref, target: '_blank', rel: 'noopener', class: 'st__copy-btn', text: txt(UI.waSend) }),
          el('button', {
            type: 'button',
            class: 'st__copy-btn',
            text: txt(UI.continueDirect),
            onclick: () => {
              state.fatto = {
                nome: v.pulito.contatti.nome,
                r: v.pulito.risposte,
                testi: { ...v.pulito.testi },
                contatti: { ...v.pulito.contatti },
                serviceSlug: state.serviceSlug,
                ref: state.ref,
                backendSent: false,
                quando: Date.now()
              };
              saveState();
              showScreen('fine', 1, { historyMode: 'replace' });
            }
          })
        );
        errActions.hidden = false;
      }
      sendBtn.disabled = false;
      sendBtn.removeAttribute('data-loading');
      sendBtn.firstChild.textContent = txt(screen.tasto);
      errBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      submitting = false;
    }
  }

  function resetAll() {
    state = emptyState();
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    if (location.search.includes('service=')) {
      const url = new URL(location.href);
      url.searchParams.delete('service');
      try { history.replaceState({ st: 'apertura', n: 0 }, '', url.toString()); } catch {}
    }
    showScreen('apertura', -1, { historyMode: 'replace' });
  }

  addEventListener('keydown', (ev) => {
    if (!currentForm) return;
    const sc = SCREEN_MAP[state.at];
    if (!sc) return;

    if (sc.tipo === 'testo' && ev.key === 'Enter' && (ev.metaKey || ev.ctrlKey)) {
      ev.preventDefault();
      handleSubmit(sc);
      return;
    }
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;

    const isInput = ev.target instanceof HTMLInputElement || ev.target instanceof HTMLTextAreaElement;
    if (ev.key === 'Enter' && !isInput) {
      if (ev.target instanceof HTMLButtonElement && !ev.target.matches('[data-avanti]')) return;
      if (sc.tipo === 'apertura' || sc.tipo === 'piu') {
        ev.preventDefault();
        goForward(sc.id);
      }
      return;
    }

    if (ev.target instanceof HTMLInputElement && ev.key === 'Enter' && ev.target.classList.contains('st__input')) {
      const inputs = [...currentForm.querySelectorAll('.st__input')];
      const nxt = inputs[inputs.indexOf(ev.target) + 1];
      if (nxt) {
        ev.preventDefault();
        nxt.focus();
      }
      return;
    }

    if (isInput || ev.key.length !== 1 || (sc.tipo !== 'uno' && sc.tipo !== 'piu')) return;
    const kIdx = KEY_LETTERS.indexOf(ev.key.toUpperCase());
    if (kIdx >= 0 && kIdx < sc.opzioni.length) {
      ev.preventDefault();
      currentForm.querySelectorAll('.st__opt')[kIdx]?.focus({ preventScroll: true });
      pickOption(sc, sc.opzioni[kIdx].id);
    }
  });

  addEventListener('popstate', (ev) => {
    const target = ev.state?.st;
    if (!target || state.at === 'fine') return;
    const active = getActiveIds(state.r);
    if (!active.includes(target) || target === state.at) return;
    const dir = active.indexOf(target) < active.indexOf(state.at) ? -1 : 1;
    const blocked = dir > 0 && active.slice(active.indexOf(state.at), active.indexOf(target)).some((id) => {
      const sc = SCREEN_MAP[id];
      return (sc.tipo === 'uno' || sc.tipo === 'piu') && !isValidOptionValue(sc, state.r[id]);
    });
    if (!blocked) showScreen(target, dir, { historyMode: 'none' });
  });

  function setupLangButtons() {
    const arPath = /^\/ar(\/|$)/i.test(location.pathname);
    const homeEl = document.querySelector('.st__name');
    if (homeEl) homeEl.setAttribute('href', arPath ? '/ar' : '/');
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.setAttribute('href', arPath ? 'https://jisrjo.com/ar/start/' : 'https://jisrjo.com/start/');
    document.querySelectorAll('[data-lang-set]').forEach((btn) => {
      const active = btn.dataset.langSet === lang();
      btn.toggleAttribute('aria-current', active);
      btn.onclick = () => {
        if (btn.dataset.langSet === lang()) return;
        window.__radezLang = btn.dataset.langSet;
        docEl.lang = lang();
        docEl.dir = lang() === 'ar' ? 'rtl' : 'ltr';
        try { localStorage.setItem('radez-lang', lang()); } catch {}
        try {
          const u = new URL(location.href);
          u.searchParams.delete('lang');
          const cleanP = u.pathname.replace(/^\/ar(?=\/|$)/i, '') || '/';
          u.pathname = (lang() === 'ar') ? ('/ar' + cleanP) : cleanP;
          history.replaceState(history.state, '', u.pathname + u.search + u.hash);
        } catch {}
        setupLangButtons();
        showScreen(state.at, 1, { historyMode: 'none', animate: false });
      };
    });
    document.title = `${txt(UI.titolo)} — JISR Agency`;
    const footEl = document.querySelector('[data-foot]');
    if (footEl) footEl.textContent = 'jisrjo.com';
  }

  function init() {
    setupViewportUnits();
    if (!LANGS.includes(lang())) window.__radezLang = 'ar';

    const params = new URLSearchParams(location.search);
    const serviceParam = params.get('service');
    const refParam = (params.get('ref') || '').toLowerCase();
    const saved = loadState();
    if (saved) state = { ...emptyState(), ...saved };
    if (state.fatto && Date.now() - (state.fatto.quando || 0) > 86400000) state = emptyState();

    if (serviceParam && PROFILE_SERVICE_MAP[serviceParam]) {
      const mapped = PROFILE_SERVICE_MAP[serviceParam];
      if (state.fatto || state.serviceSlug !== serviceParam || state.r?.servizio !== mapped.servizio) {
        state = emptyState();
        state.serviceSlug = serviceParam;
        state.r.servizio = mapped.servizio;
        if (mapped.focus && mapped.focusVal) state.r[mapped.focus] = mapped.focusVal;
        state.at = mapped.focusVal
          ? (nextId(state.r, mapped.focus) || 'settore')
          : (nextId(state.r, 'servizio') || 'settore');
      }
    }
    if (refParam === 'dadsters') {
      state.ref = 'dadsters';
      if (state.fatto) state.fatto.ref = 'dadsters';
      try {
        const cleanUrl = new URL(location.href);
        cleanUrl.searchParams.delete('ref');
        history.replaceState(history.state, '', cleanUrl.pathname + (cleanUrl.search || '') + cleanUrl.hash);
      } catch {}
    }

    state.r = sanitizeAnswers(state.r || {});
    let startAt = state.fatto ? 'fine' : state.at;
    const active = getActiveIds(state.r);
    if (!active.includes(startAt)) startAt = 'apertura';

    for (const sid of active) {
      if (sid === startAt) break;
      const sc = SCREEN_MAP[sid];
      if ((sc.tipo === 'uno' || sc.tipo === 'piu') && !isValidOptionValue(sc, state.r[sid])) {
        startAt = sid;
        break;
      }
    }

    setupLangButtons();
    docEl.classList.add('st-pronto');
    showScreen(startAt, 1, { historyMode: 'replace', animate: true });

    window.__radezStart = {
      stato: () => JSON.parse(JSON.stringify(state)),
      schermate: SCREENS.map((s) => s.id),
      activeIds: () => getActiveIds(state.r),
      serviceMap: PROFILE_SERVICE_MAP
    };
  }

  init();
})();
