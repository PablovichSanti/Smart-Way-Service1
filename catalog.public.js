/*
 * catalog.public.js
 * =====================================================================
 * البيانات العامة للخدمات والآجال والتنبيهات والأسئلة الشائعة.
 * هذا الملف خالٍ تماماً من أي أسماء أو أرقام أو عناوين خاصة بمكتب معين.
 * قاعدة الدقة: لا تُخترَع وثائق أو رسوم أو آجال أو روابط غير مؤكدة.
 * أي خدمة غير مؤكدة الوثائق تُضبط على verified: false فتظهر عبارة
 * «تأكد معنا قبل التنقل».
 * =====================================================================
 */
window.PUBLIC_CATALOG = {
  // الفئات الرئيسية للخدمات (يمكنك إضافة فئات جديدة أو تعديلها من لوحة إدارة المحتوى)
  categories: [
    { id: "popular", label: "الأكثر طلباً" },
    { id: "auto", label: "السيارات" },
    { id: "admin", label: "الوثائق الإدارية" },
    { id: "education", label: "التعليم والمكتبة" }
  ],

  // موارد وروابط ونماذج مفيدة (أضف مواردك الحقيقية بسهولة من لوحة إدارة المحتوى؛ يُخفى القسم تلقائياً إن بقيت فارغة)
  resources: [],

  // الآجال الرسمية (تنتهي عند 23:59 بتوقيت Africa/Algiers)
  // عدّل أو أضف الآجال عند صدور إعلانات رسمية جديدة
  deadlines: [
    {
      id: "onefd-reg",
      title: "تسجيلات المراسلة",
      from: "",
      to: "2026-12-31",
      docs: [
        "شهادة مدرسية",
        "شهادة ميلاد",
        "صورة شمسية واحدة"
      ],
      source: "ONEFD",
      updatedAt: "2026-12-26",
      verified: true,
      serviceId: "edu-registrations"
    },
    {
      id: "onefd-cc1",
      title: "فرض المراقبة المستمرة 1",
      from: "",
      to: "2027-01-21",
      docs: [
        "معلومات التسجيل"
      ],
      source: "ONEFD",
      updatedAt: "2026-12-26",
      verified: true,
      serviceId: "edu-registrations"
    },
    {
      id: "bac-bem-libre",
      title: "الباك والبيام للأحرار",
      from: "2027-01-04",
      to: "2027-02-02",
      docs: [
        "بطاقة التعريف",
        "شهادة مدرسية",
        "الهاتف لرسالة التأكيد"
      ],
      source: "وزارة التربية",
      updatedAt: "2026-12-26",
      verified: true,
      serviceId: "edu-bac-bem"
    }
  ],

  // دليل الخدمات الشامل
  services: [
    // ---- الأكثر طلباً ----
    {
      id: "pop-allocation-chomage",
      category: "popular",
      name: "منحة البطالة (مواعيد وتجديد)",
      aliases: [
        "منحة البطالة", "لانام", "انام", "ANEM", "minha", "minhat al bitala",
        "تجديد البطالة", "موعد لانام", "وسيط", "wassit", "allocation chomage"
      ],
      mode: "عن بُعد",
      shortDesc: "حجز ومتابعة مواعيد منحة البطالة وتجديد التسجيل عبر المنصة الرسمية.",
      longDesc: "مساعدة في إدخال المعلومات وحجز المواعيد أو متابعة تجديد التسجيل ضمن الإجراءات المعتمدة.",
      docs: [],
      prepare: [],
      commonMistakes: [],
      source: "",
      updatedAt: "",
      verified: false,
      whatsappMessage: "السلام عليكم، أريد الاستفسار عن خدمة منحة البطالة (مواعيد وتجديد) والوثائق المطلوبة."
    },
    {
      id: "pop-edahabia",
      category: "popular",
      name: "البطاقة الذهبية",
      aliases: [
        "البطاقة الذهبية", "الذهبية", "edahabia", "eccp", "baridimob",
        "بريد الجزائر", "البريد", "poste", "طلب البطاقة", "كارت الذهبية", "carte edahabia"
      ],
      mode: "عن بُعد",
      shortDesc: "تقديم طلب البطاقة الذهبية أو متابعة الإجراءات المتعلقة بالحساب البريدي.",
      longDesc: "مرافقة في تعبئة طلب البطاقة الذهبية والتحقق من بيانات الحساب قبل الإرسال.",
      docs: [],
      prepare: [],
      commonMistakes: [],
      source: "",
      updatedAt: "",
      verified: false,
      whatsappMessage: "السلام عليكم، أريد الاستفسار عن خدمة البطاقة الذهبية وما أحتاج لإحضاره."
    },
    {
      id: "pop-aadl",
      category: "popular",
      name: "سكنات عدل (عدل 3 / دفع عدل 2)",
      aliases: [
        "عدل", "سكنات عدل", "عدل 3", "عدل 2", "AADL", "AADL 3", "AADL 2",
        "دفع عدل", "شطر عدل", "وصل عدل", "اكتتاب عدل", "logement aadl"
      ],
      mode: "عن بُعد",
      shortDesc: "مرافقة في إجراءات سكنات عدل 3 واستخراج أو متابعة أوامر الدفع لعدل 2.",
      longDesc: "متابعة الملف الإلكتروني وطباعة الوصلات والإشعارات الخاصة ببرنامج عدل.",
      docs: [],
      prepare: [],
      commonMistakes: [],
      source: "",
      updatedAt: "",
      verified: false,
      whatsappMessage: "السلام عليكم، أريد الاستفسار عن خدمة سكنات عدل (عدل 3 / دفع عدل 2)."
    },
    {
      id: "pop-concours",
      category: "popular",
      name: "مسابقات التوظيف",
      aliases: [
        "مسابقات التوظيف", "توظيف", "مسابقة", "concours", "وظيفة عمومية",
        "fonction publique", "دوسيي مسابقة", "تسجيل في مسابقة", "اعلانات التوظيف"
      ],
      mode: "مختلط",
      shortDesc: "التسجيل الإلكتروني وتحضير ملفات المشاركة في مسابقات التوظيف.",
      longDesc: "مرافقة في تعبئة الاستمارات الإلكترونية وطباعة وصلات التسجيل حسب شروط كل مسابقة.",
      docs: [],
      prepare: [],
      commonMistakes: [],
      source: "",
      updatedAt: "",
      verified: false,
      whatsappMessage: "السلام عليكم، أريد الاستفسار عن خدمة التسجيل في مسابقات التوظيف."
    },
    {
      id: "pop-awlya",
      category: "popular",
      name: "فضاء الأولياء",
      aliases: [
        "فضاء الأولياء", "فضاء الاولياء", "awlya", "awlyaa", "كشف النقاط",
        "نقاط التلاميذ", "أولياء التلاميذ", "تسجيل السنة الأولى", "تحويل تلميذ", "education"
      ],
      mode: "عن بُعد",
      shortDesc: "إنشاء الحساب ومتابعة كشوف النقاط والإجراءات المدرسية عبر فضاء الأولياء.",
      longDesc: "مساعدة أولياء التلاميذ في الولوج إلى الحساب ومتابعة الإشعارات والخدمات المدرسية.",
      docs: [],
      prepare: [],
      commonMistakes: [],
      source: "",
      updatedAt: "",
      verified: false,
      whatsappMessage: "السلام عليكم، أريد الاستفسار عن خدمة فضاء الأولياء."
    },

    // ---- السيارات ----
    {
      id: "auto-naftal-tires",
      category: "auto",
      name: "منصة نفطال (العجلات)",
      aliases: [
        "نفطال", "العجلات", "عجلات نفطال", "بنوات", "pneu", "pneus",
        "naftal", "منصة نفطال", "حجز عجلات", "طايرات", "إطارات"
      ],
      mode: "عن بُعد",
      shortDesc: "تقديم ومتابعة طلبات العجلات عبر منصة نفطال.",
      longDesc: "مرافقة في إدخال بيانات المركبة والمقاس المطلوب ومتابعة حالة الطلب.",
      docs: [],
      prepare: [],
      commonMistakes: [],
      source: "",
      updatedAt: "",
      verified: false,
      whatsappMessage: "السلام عليكم، أريد الاستفسار عن خدمة منصة نفطال (العجلات)."
    },
    {
      id: "auto-fiat",
      category: "auto",
      name: "تسجيلات فيات (Doblo, Panda)",
      aliases: [
        "فيات", "fiat", "doblo", "panda", "دوبلو", "باندا", "تسجيل سيارة",
        "فيات الجزائر", "fiat algerie", "طلب سيارة", "commande fiat", "doblò"
      ],
      mode: "عن بُعد",
      shortDesc: "مرافقة في التسجيل الإلكتروني ومتابعة الطلبات لسيارات فيات (Doblo، Panda).",
      longDesc: "تعبئة الاستمارة الإلكترونية وطباعة وصل التسجيل عند فتح باب التسجيلات.",
      docs: [],
      prepare: [],
      commonMistakes: [],
      source: "",
      updatedAt: "",
      verified: false,
      whatsappMessage: "السلام عليكم، أريد الاستفسار عن خدمة تسجيلات فيات (Doblo, Panda)."
    },
    {
      id: "auto-vignette-fuel",
      category: "auto",
      name: "قسيمة السيارات ورسم الوقود",
      aliases: [
        "قسيمة السيارات", "لا فينيات", "فينيات", "vignette", "قاسمة",
        "رسم الوقود", "taxe carburant", "السيارات", "طابع السيارة", "qassima"
      ],
      mode: "مختلط",
      shortDesc: "متابعة إجراءات قسيمة السيارات ورسم الوقود واستخراج الوصلات عند التوفر.",
      longDesc: "مساعدة في الإجراءات الرقمية المتعلقة بقسيمة السيارات ورسم الوقود حسب الترتيبات الرسمية.",
      docs: [],
      prepare: [],
      commonMistakes: [],
      source: "",
      updatedAt: "",
      verified: false,
      whatsappMessage: "السلام عليكم، أريد الاستفسار عن خدمة قسيمة السيارات ورسم الوقود."
    },

    // ---- الوثائق الإدارية ----
    {
      id: "adm-extract-docs",
      category: "admin",
      name: "استخراج الوثائق",
      aliases: [
        "استخراج الوثائق", "حالة مدنية", "شهادة ميلاد", "إقامة", "etat civil",
        "naissance", "residence", "وثائق إدارية", "أوراق", "extrait de naissance"
      ],
      mode: "مختلط",
      shortDesc: "مساعدة في طلب واستخراج الوثائق الإدارية المتاحة عبر البوابات الرقمية.",
      longDesc: "مرافقة في تقديم الطلبات الرقمية وطباعة الوثائق الصادرة عبر المنصات الرسمية.",
      docs: [],
      prepare: [],
      commonMistakes: [],
      source: "",
      updatedAt: "",
      verified: false,
      whatsappMessage: "السلام عليكم، أريد الاستفسار عن خدمة استخراج الوثائق الإدارية."
    },
    {
      id: "adm-loss-declaration",
      category: "admin",
      name: "تصريحات الضياع",
      aliases: [
        "تصريح الضياع", "تصريحات الضياع", "ضياع وثيقة", "declaration de perte",
        "perte", "ضاعلي", "وثيقة ضائعة", "إقرار ضياع"
      ],
      mode: "مختلط",
      shortDesc: "تحرير وتقديم تصريحات ضياع الوثائق الشخصية والإدارية.",
      longDesc: "مرافقة في إعداد تصريح الضياع واستخراجه بالصيغة المطلوبة.",
      docs: [],
      prepare: [],
      commonMistakes: [],
      source: "",
      updatedAt: "",
      verified: false,
      whatsappMessage: "السلام عليكم، أريد الاستفسار عن خدمة تصريحات الضياع."
    },
    {
      id: "adm-cnas-casnos",
      category: "admin",
      name: "شهادات CNAS وCASNOS",
      aliases: [
        "CNAS", "CASNOS", "كناس", "كاسنوس", "الضمان الاجتماعي", "شهادة انتساب",
        "شهادة عدم الانتساب", "affiliation", "non affiliation", "الشفاء", "chifa", "الانتساب"
      ],
      mode: "عن بُعد",
      shortDesc: "استخراج شهادات الانتساب وعدم الانتساب والخدمات الرقمية لدى CNAS وCASNOS.",
      longDesc: "مرافقة في الولوج إلى البوابات الإلكترونية للضمان الاجتماعي وطباعة الشهادات المطلوبة.",
      docs: [],
      prepare: [],
      commonMistakes: [],
      source: "",
      updatedAt: "",
      verified: false,
      whatsappMessage: "السلام عليكم، أريد الاستفسار عن خدمة شهادات CNAS وCASNOS."
    },
    {
      id: "adm-nif",
      category: "admin",
      name: "طلب NIF",
      aliases: [
        "NIF", "رقم التعريف الجبائي", "نيف", "jibayatic", "جبايتك",
        "numero identification fiscale", "بطاقة جبائية", "الضرائب", "تسجيل جبائي"
      ],
      mode: "عن بُعد",
      shortDesc: "تقديم طلب رقم التعريف الجبائي (NIF) ومتابعة حالته إلكترونياً.",
      longDesc: "إدخال طلب الحصول على رقم التعريف الجبائي وطباعة الوصل الخاص به.",
      docs: [],
      prepare: [],
      commonMistakes: [],
      source: "",
      updatedAt: "",
      verified: false,
      whatsappMessage: "السلام عليكم، أريد الاستفسار عن خدمة طلب رقم التعريف الجبائي (NIF)."
    },
    {
      id: "adm-casier-judiciaire",
      category: "admin",
      name: "صحيفة السوابق العدلية",
      aliases: [
        "السوابق العدلية", "صحيفة السوابق", "casier judiciaire", "كازي",
        "العدالة", "وزارة العدل", "البطاقة رقم 3", "bulletin 3", "soawabiq"
      ],
      mode: "عن بُعد",
      shortDesc: "تقديم طلب استخراج صحيفة السوابق العدلية إلكترونياً.",
      longDesc: "مرافقة في تعبئة الطلب الإلكتروني والتحقق من المعطيات قبل الإرسال.",
      docs: [],
      prepare: [],
      commonMistakes: [],
      source: "",
      updatedAt: "",
      verified: false,
      whatsappMessage: "السلام عليكم، أريد الاستفسار عن خدمة صحيفة السوابق العدلية."
    },
    {
      id: "adm-quittance",
      category: "admin",
      name: "الطابع الجبائي (Quittance)",
      aliases: [
        "الطابع الجبائي", "quittance", "كيتونس", "tanber", "تانبر",
        "طابع", "timbre fiscal", "دفع الطابع", "وصل الطابع", "tabi3", "جواز السفر"
      ],
      mode: "عن بُعد",
      shortDesc: "استخراج وصل الطابع الجبائي الإلكتروني (Quittance) لمختلف المعاملات.",
      longDesc: "مرافقة في إصدار وصل الطابع الجبائي وطباعته للاستخدام الإداري.",
      docs: [],
      prepare: [],
      commonMistakes: [],
      source: "",
      updatedAt: "",
      verified: false,
      whatsappMessage: "السلام عليكم، أريد الاستفسار عن خدمة الطابع الجبائي (Quittance)."
    },
    {
      id: "adm-certificat-negatif",
      category: "admin",
      name: "الشهادة السلبية",
      aliases: [
        "الشهادة السلبية", "سلبية", "السجل العقاري", "certificat negatif",
        "negatif", "شهادة ملكية", "حفظ عقاري", "المحافظة العقارية"
      ],
      mode: "مختلط",
      shortDesc: "مرافقة في طلب وتحضير ملف الشهادة السلبية.",
      longDesc: "توضيح الخطوات ومساعدة في إعداد الاستمارات المطلوبة للاستخراج.",
      docs: [],
      prepare: [],
      commonMistakes: [],
      source: "",
      updatedAt: "",
      verified: false,
      whatsappMessage: "السلام عليكم، أريد الاستفسار عن خدمة الشهادة السلبية."
    },
    {
      id: "adm-non-rc",
      category: "admin",
      name: "شهادة عدم القيد في السجل التجاري",
      aliases: [
        "عدم القيد", "السجل التجاري", "عدم التسجيل في السجل التجاري", "CNRC",
        "sidjilcom", "سجيل كوم", "registre commerce", "non inscription rc"
      ],
      mode: "عن بُعد",
      shortDesc: "مساعدة في طلب شهادة عدم القيد في السجل التجاري ومتابعتها.",
      longDesc: "مرافقة في تقديم الطلب الإلكتروني والتحقق من المعطيات اللازمة.",
      docs: [],
      prepare: [],
      commonMistakes: [],
      source: "",
      updatedAt: "",
      verified: false,
      whatsappMessage: "السلام عليكم، أريد الاستفسار عن خدمة شهادة عدم القيد في السجل التجاري."
    },
    {
      id: "adm-extrait-role",
      category: "admin",
      name: "مستخرج الضرائب (Extrait de rôle)",
      aliases: [
        "مستخرج الضرائب", "extrait de role", "اكستري دو رول", "ضرائب",
        "impots", "DGI", "وضعية جبائية", "إبراء الضرائب", "شهادة الضرائب"
      ],
      mode: "عن بُعد",
      shortDesc: "مرافقة في طلب مستخرج الضرائب (Extrait de rôle) ومتابعة استخراجه.",
      longDesc: "مساعدة في تقديم الطلب واستخراج الوثيقة عند توفرها رقمياً.",
      docs: [],
      prepare: [],
      commonMistakes: [],
      source: "",
      updatedAt: "",
      verified: false,
      whatsappMessage: "السلام عليكم، أريد الاستفسار عن خدمة مستخرج الضرائب (Extrait de rôle)."
    },

    // ---- التعليم والمكتبة ----
    {
      id: "edu-registrations",
      category: "education",
      name: "تسجيلات جامعية ومدرسية ومراسلة",
      aliases: [
        "تسجيلات", "مراسلة", "ONEFD", "اونافد", "تسجيل جامعي", "بروغراس",
        "progres", "orientation", "منحة جامعية", "إيواء", "مدرسية", "bac", "correspondance",
        "فرض المراقبة", "المراقبة المستمرة", "مراسلة 2026", "مراسلة 2027"
      ],
      mode: "مختلط",
      shortDesc: "مرافقة في التسجيلات الجامعية والمدرسية والتكوين عن بُعد (المراسلة).",
      longDesc: "تعبئة الاستمارات الرسمية وطباعة ملفات التسجيل ووصلات الإيداع، ومتابعة فروض المراقبة المستمرة للمراسلة.",
      docs: [
        "شهادة مدرسية",
        "شهادة ميلاد",
        "صورة شمسية واحدة"
      ],
      prepare: [
        "هذه الوثائق تخص تسجيلات المراسلة (ONEFD)؛ للتسجيلات الجامعية أو المدرسية الأخرى تأكد معنا قبل التنقل."
      ],
      commonMistakes: [],
      source: "ONEFD",
      updatedAt: "2026-12-26",
      verified: true,
      deadlineId: "onefd-reg",
      whatsappMessage: "السلام عليكم، أريد الاستفسار عن التسجيلات الجامعية والمدرسية أو المراسلة."
    },
    {
      id: "edu-bac-bem",
      category: "education",
      name: "تسجيلات الباك والبيام للأحرار",
      aliases: [
        "باك", "بكالوريا", "بيام", "شهادة التعليم المتوسط", "أحرار", "احرار",
        "bac libre", "bem libre", "onec", "اوناك", "وزارة التربية", "candidat libre"
      ],
      mode: "مختلط",
      shortDesc: "التسجيل في امتحاني البكالوريا وشهادة التعليم المتوسط للمترشحين الأحرار.",
      longDesc: "تعبئة استمارة التسجيل الرسمية وطباعة الوصلات وفق الرزنامة المعلنة من وزارة التربية.",
      docs: [
        "بطاقة التعريف",
        "شهادة مدرسية",
        "الهاتف لرسالة التأكيد"
      ],
      prepare: [
        "إحضار الهاتف نفسه لاستلام رسالة التأكيد أثناء عملية التسجيل."
      ],
      commonMistakes: [],
      source: "وزارة التربية",
      updatedAt: "2026-12-26",
      verified: true,
      deadlineId: "bac-bem-libre",
      whatsappMessage: "السلام عليكم، أريد الاستفسار عن تسجيلات الباك والبيام للأحرار."
    },
    {
      id: "edu-research",
      category: "education",
      name: "بحوث ومذكرات تخرج",
      aliases: [
        "بحوث", "بحث", "مذكرة تخرج", "مذكرات", "ميموار", "memoire",
        "exposés", "تقرير تربص", "عرض بوربوينت", "powerpoint", "word", "تنسيق مذكرة"
      ],
      mode: "مختلط",
      shortDesc: "إعداد وتنسيق البحوث الأكاديمية ومذكرات التخرج وتقارير التربص.",
      longDesc: "كتابة وتنسيق ومراجعة شكلية للملفات والعروض التقديمية بجودة جاهزة للطباعة أو التسليم.",
      docs: [],
      prepare: [],
      commonMistakes: [],
      source: "",
      updatedAt: "",
      verified: false,
      whatsappMessage: "السلام عليكم، أريد الاستفسار عن خدمة إعداد وتنسيق بحوث ومذكرات التخرج."
    },
    {
      id: "edu-cv",
      category: "education",
      name: "سيرة ذاتية",
      aliases: [
        "سيرة ذاتية", "سيفي", "CV", "resume", "رسالة تحفيزية",
        "lettre de motivation", "طلب عمل", "demande emploi", "تصميم cv"
      ],
      mode: "عن بُعد",
      shortDesc: "إعداد وتصميم سيرة ذاتية واضحة ومنظمة بالعربية أو الفرنسية.",
      longDesc: "صياغة وتنسيق السيرة الذاتية وإخراجها بصيغة PDF جاهزة للطباعة والإرسال.",
      docs: [],
      prepare: [],
      commonMistakes: [],
      source: "",
      updatedAt: "",
      verified: false,
      whatsappMessage: "السلام عليكم، أريد الاستفسار عن خدمة إعداد سيرة ذاتية (CV)."
    },
    {
      id: "edu-print-scan",
      category: "education",
      name: "طباعة وتصوير وسكانير",
      aliases: [
        "طباعة", "فوتوكوبي", "تصوير", "سكانير", "imprimer", "impression",
        "photocopie", "scan", "PDF", "تغليف", "plastification", "نسخ وثائق"
      ],
      mode: "حضوري",
      shortDesc: "خدمات الطباعة بالأبيض والأسود أو الألوان، التصوير الضوئي، والمسح الضوئي (سكانير).",
      longDesc: "تحويل الوثائق الورقية إلى PDF بدقة واضحة وطباعة الملفات والاستمارات بالمقاسات المعتادة.",
      docs: [],
      prepare: [],
      commonMistakes: [],
      source: "",
      updatedAt: "",
      verified: false,
      whatsappMessage: "السلام عليكم، أريد الاستفسار عن خدمة الطباعة والتصوير والسكانير."
    },
    {
      id: "edu-match-tickets",
      category: "education",
      name: "حجز تذاكر المباريات",
      aliases: [
        "تذاكر المباريات", "تذكرتي", "tadkirati", "كرة القدم", "ماتش",
        "تذكرة ملعب", "حجز تذكرة", "مباراة", "football", "ticket", "stade"
      ],
      mode: "عن بُعد",
      shortDesc: "مساعدة في حجز وطباعة تذاكر المباريات عبر المنصات الرسمية المعتمدة.",
      longDesc: "مرافقة في إدخال بيانات التذكرة وطباعتها عند فتح باب الحجز الرسمي.",
      docs: [],
      prepare: [],
      commonMistakes: [],
      source: "",
      updatedAt: "",
      verified: false,
      whatsappMessage: "السلام عليكم، أريد الاستفسار عن خدمة حجز تذاكر المباريات."
    }
  ],

  // التنبيهات الأساسية
  notices: [
    {
      id: "notice-security",
      title: "تنبيه أمان مهم",
      text: "لا ترسل كلمات السر أو رموز التأكيد (OTP) عبر الرسائل أو لأي جهة. احتفظ بها لنفسك دائماً ولا تقدّمها إلا عند حضورك الشخصي أو عبر المنصة الرسمية مباشرة."
    },
    {
      id: "notice-changes",
      title: "تحديث الوثائق والآجال",
      text: "الوثائق المطلوبة والآجال قد تتغير حسب الإعلانات الرسمية الصادرة عن الوزارات والهيئات المعنية. يُنصح بالتأكد قبل التنقل."
    }
  ],

  // الأسئلة الشائعة (قصيرة ومباشرة)
  faq: [
    {
      id: "faq-docs",
      q: "ما الوثائق التي يجب إحضارها؟",
      a: "تجد الوثائق المؤكدة داخل بطاقة كل خدمة أو في قسم الآجال. للخدمات التي تحمل عبارة «تأكد معنا قبل التنقل»، راسلنا قبل زيارتك حتى لا تتنقل دون ملف كامل."
    },
    {
      id: "faq-remote",
      q: "هل يمكن إنجاز الخدمة عن بُعد دون التنقل؟",
      a: "نعم للخدمات المصنّفة «عن بُعد»، ويمكن متابعة جزء من الخدمات «المختلطة» عن بُعد. أما الخدمات «الحضورية» مثل الطباعة والتصوير فتتم في المكتب. وتذكّر ألا ترسل كلمات السر أو رموز التأكيد أبداً."
    },
    {
      id: "faq-hours",
      q: "ما أوقات العمل وكيف أعرف إن كان المكتب مفتوحاً الآن؟",
      a: "تعرض الصفحة حالة «مفتوح الآن» أو «مغلق الآن» تلقائياً بتوقيت الجزائر (Africa/Algiers) مع موعد الإغلاق أو الفتح التالي، وتجد الجدول الكامل من السبت إلى الجمعة في قسم الموقع والتواصل."
    },
    {
      id: "faq-preview",
      q: "هل حفظ التعديلات عبر استيراد JSON ينشرها للزوار؟",
      a: "لا. استيراد ملف JSON يُستخدم للمعاينة المحلية داخل متصفحك فقط، ولا يغيّر الملفات المنشورة لباقي الزوار."
    }
  ]
};
