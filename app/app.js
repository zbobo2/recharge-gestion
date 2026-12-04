/* Recharge Gestion — UI. Business math lives in calc.js, storage in db.js. */
(function () {
  'use strict';
  var VERSION = '1.2.1';
  var D = DB.data;
  var S = null; // settings record

  var DEFAULT_SETTINGS = {
    id: 'settings', lang: 'fr', rounding: 0, pinHash: '', lowStockDefault: 5, lowStock: {}, lastBackup: null,
    operators: [
      { id: 'iam', name: 'IAM', color: '#0b5fad', defaultPct: 7, buyPct: null, active: true, denoms: [5, 10, 20, 50, 500, 1000, 5000] },
      { id: 'inwi', name: 'Inwi', color: '#7b1fa2', defaultPct: 6.5, buyPct: null, active: true, denoms: [5, 10, 20, 50, 500, 1000, 5000] },
      { id: 'orange', name: 'Orange', color: '#f57c00', defaultPct: 6, buyPct: null, active: true, denoms: [5, 10, 20, 50, 500, 1000, 5000] }
    ]
  };

  /* ---------------- i18n ---------------- */
  var L = {
    app: ['Recharge Gestion', 'تسيير التعبئة'], vente: ['Vente', 'بيع'], clients: ['Clients', 'الكليان'], stock: ['Stock', 'الستوك'],
    cloture: ['Journée', 'النهار'], plus: ['Plus', 'المزيد'], journal: ['Journal des ventes', 'سجل المبيعات'],
    rapports: ['Rapports', 'التقارير'], reglages: ['Réglages', 'الإعدادات'],
    chooseClient: ['Choisir un client', 'اختار الكليان'], walkIn: ['Client de passage', 'كليان عابر'], newClient: ['+ Nouveau client', '+ كليان جديد'],
    change: ['changer', 'بدّل'], calcMode: ['Calculatrice (sans enregistrer)', 'آلة حاسبة (بلا حفظ)'], clear: ['Vider', 'مسح'],
    discount: ['Remise', 'النسبة'], src_default: ['défaut', 'افتراضي'], src_client: ['client', 'خاص بالكليان'], src_sale: ['modifié', 'مبدّل'],
    saveForClient: ['Garder pour ce client', 'حفظها لهاد الكليان'], reset: ['Rétablir', 'رجوع'], stockShort: ['stock', 'ستوك'],
    face: ['Valeur faciale', 'القيمة'], toPay: ['À PAYER', 'خاص يخلص'], oldDebt: ['Ancienne dette', 'الدين القديم'],
    received: ['Montant reçu (DH)', 'المبلغ المقبوض (درهم)'], payAll: ['Tout payé', 'خلّص كلشي'], payNone: ['Tout en crédit', 'كلشي كريدي'],
    applyDebt: ['Le surplus paie l\'ancienne dette', 'الزايد يخلص الدين القديم'], paid: ['Payé', 'مخلّص'], credit: ['Crédit', 'كريدي'],
    debtPaid: ['Dette réglée', 'دين تخلّص'], change_: ['Monnaie à rendre', 'الصرف'], newBalance: ['Nouveau solde client', 'الباقي على الكليان'],
    note: ['Note', 'ملاحظة'], save: ['Enregistrer', 'حفظ'], cancel: ['Annuler', 'إلغاء'], close: ['Fermer', 'سدّ'],
    emptySale: ['Ajoutez des cartes', 'زيد البطاقات'], creditNeedsClient: ['Choisissez un client pour mettre en crédit', 'اختار الكليان باش تسجل الكريدي'],
    dayClosed: ['Journée clôturée. Rouvrez-la dans Clôture.', 'النهار مسدود. حلّو من إغلاق النهار.'],
    lowStockConfirm: ['Stock insuffisant pour : ', 'الستوك ما كافيش ف: '], continue_: ['Continuer ?', 'نكمل؟'],
    creditLimitConfirm: ['Le client dépasse sa limite de crédit', 'الكليان فات الحد ديال الكريدي'],
    noAmount: ['Aucun montant reçu. Le client a payé ?', 'ما دخلتي حتى مبلغ. الكليان خلّص؟'], saved: ['Enregistré', 'تسجّل'],
    shareReceipt: ['Partager le reçu (WhatsApp)', 'صيفط الوصل (واتساب)'], newSale: ['Nouvelle vente', 'بيعة جديدة'],
    search: ['Rechercher nom / téléphone', 'قلب بالاسم ولا التيليفون'], sortName: ['Nom', 'الاسم'], sortDebt: ['Dette', 'الدين'],
    sortVisit: ['Dernière visite', 'آخر زيارة'], showArchived: ['Afficher archivés', 'بيّن المؤرشفين'], totalDebt: ['Dette totale clients', 'مجموع ديون الكليان'],
    name: ['Nom', 'الاسم'], phone: ['Téléphone', 'التيليفون'], shop: ['Magasin', 'الحانوت'], area: ['Quartier', 'الحي'],
    pctPerOp: ['Remise par opérateur (vide = défaut)', 'النسبة لكل مشغل (خاوي = الافتراضي)'], creditLimit: ['Limite de crédit (DH, optionnel)', 'حد الكريدي (اختياري)'],
    openingDebt: ['Dette de départ (avant l\'appli)', 'دين قديم (قبل التطبيق)'], archived: ['Archivé (caché de la liste)', 'مؤرشف (مخبّي)'],
    nameRequired: ['Nom obligatoire', 'الاسم ضروري'], dupPhone: ['Ce téléphone existe déjà pour : ', 'هاد التيليفون كاين عند: '],
    call: ['Appeler', 'عيّط'], edit: ['Modifier', 'بدّل'], collect: ['Encaisser', 'تخلّص'], statement: ['Relevé', 'كشف الحساب'],
    balance: ['Solde dû', 'الباقي عليه'], today: ['Aujourd\'hui', 'اليوم'], d7: ['7 jours', '7 أيام'], d30: ['30 jours', '30 يوم'], all: ['Tout', 'كلشي'],
    sales: ['Ventes', 'المبيعات'], cards: ['cartes', 'بطاقة'], payment: ['Paiement', 'خلاص'], cancelled: ['annulé', 'ملغي'],
    receipt: ['Reçu', 'وصل'], amount: ['Montant', 'المبلغ'],
    cancelSaleQ: ['Annuler cette vente ? Le stock et la dette seront rétablis.', 'نلغي هاد البيعة؟ الستوك والدين غادي يرجعو.'],
    editSaleQ: ['La vente sera annulée puis rechargée dans Vente pour correction.', 'البيعة غادي تتلغى وترجع لشاشة البيع باش تصححها.'],
    cancelPayQ: ['Annuler ce paiement ?', 'نلغي هاد الخلاص؟'], date: ['Date', 'التاريخ'], noData: ['Rien pour le moment', 'والو دابا'],
    purchase: ['+ Achat fournisseur', '+ شراء من الفورنيسور'], adjust: ['Correction', 'تصحيح'], min: ['min', 'الحد'], qty: ['Qté', 'العدد'],
    value: ['Valeur', 'القيمة'], atCost: ['au prix d\'achat', 'بثمن الشرا'], amountPaid: ['Montant payé au fournisseur', 'المبلغ اللي خلّصتي'],
    reason: ['Raison', 'السبب'], denom: ['Carte', 'البطاقة'], lastMoves: ['Derniers mouvements', 'آخر الحركات'],
    open_: ['Ouverte', 'محلول'], closedAt: ['Clôturée à', 'تسدّ ف'], cash: ['Caisse', 'الكاش'],
    openingCash: ['Fond de caisse (début de journée)', 'الكاش ف بداية النهار'], cashSales: ['+ Ventes encaissées', '+ مبيعات مخلّصة'],
    debtsCollected: ['+ Dettes encaissées', '+ ديون تخلّصو'], expenses: ['− Dépenses', '− المصاريف'], addExpense: ['+ Dépense', '+ مصروف'],
    expected: ['= Caisse attendue', '= الكاش اللي خاص يكون'], counted: ['Caisse comptée (ce que vous avez en main)', 'الكاش اللي حسبتي (اللي ف يدك)'],
    gap: ['Écart', 'الفرق'], salesByOp: ['Ventes par opérateur', 'المبيعات حسب المشغل'], newCredit: ['Nouveau crédit', 'كريدي جديد'],
    topDebtors: ['Plus grosses dettes', 'أكبر الديون'], profit: ['Bénéfice', 'الربح'], grossProfit: ['Bénéfice brut', 'الربح الخام'],
    netProfit: ['Bénéfice net (− dépenses)', 'الربح الصافي (− المصاريف)'],
    profitMissing: ['Ajoutez le % d\'achat dans Réglages pour voir le bénéfice', 'زيد نسبة الشرا ف الإعدادات باش يبان الربح'],
    stockLeft: ['Stock restant', 'الستوك الباقي'], toBuy: ['À racheter', 'خاص تشري'], closeDayBtn: ['Clôturer la journée', 'سدّ النهار'],
    closeNoCount: ['Caisse comptée vide. Clôturer quand même ?', 'ما دخلتيش الكاش اللي حسبتي. نسدّ النهار؟'],
    reopen: ['Rouvrir la journée', 'حلّ النهار'], reopenQ: ['Rouvrir cette journée ?', 'نحلّو هاد النهار؟'],
    shareSummary: ['Partager le résumé', 'صيفط الملخص'], backup: ['Sauvegarde', 'نسخة احتياطية'], download: ['Télécharger', 'تحميل'],
    share: ['Partager', 'صيفط'], restore: ['Restaurer une sauvegarde', 'استرجاع نسخة'],
    restoreQ: ['Remplacer TOUTES les données par cette sauvegarde ?', 'نبدّل كاع المعطيات بهاد النسخة؟'], exportCsv: ['Export CSV (ventes)', 'تصدير CSV (المبيعات)'],
    language: ['Langue', 'اللغة'], operators: ['Opérateurs', 'المشغلين'], defaultPct: ['% client par défaut', 'النسبة الافتراضية'],
    buyPct: ['% d\'achat (fournisseur)', 'نسبة الشرا (الفورنيسور)'], denoms: ['Cartes (DH, séparées par virgule)', 'البطاقات (درهم، بفاصلة)'],
    active_: ['Actif', 'مفعّل'], rounding: ['Arrondi du total', 'تقريب المجموع'], noRounding: ['Aucun', 'بلا'], pin: ['Code PIN à l\'ouverture', 'كود عند الفتح'],
    setPin: ['Définir', 'حدّد'], removePin: ['Supprimer', 'حيّد'], wrongPin: ['Code incorrect', 'الكود غالط'],
    yes: ['Oui', 'إيه'], no: ['Non', 'لا'], ok: ['OK', 'واخا'], backupWarn: ['Sauvegarde', 'نسخة'], from: ['Du', 'من'], to: ['Au', 'حتى'],
    thisMonth: ['Ce mois', 'هاد الشهر'], lastMonth: ['Mois dernier', 'الشهر اللي فات'], topClients: ['Meilleurs clients', 'أحسن الكليان'],
    perDay: ['Par jour', 'حسب النهار'], yesterdayCounted: ['Dernière clôture : ', 'آخر إغلاق: '], use: ['Utiliser', 'استعمل'], label: ['Libellé', 'الوصف'],
    closedDayInfo: ['Journée clôturée — lecture seule', 'النهار مسدود — قراءة فقط'], denomsSold: ['Cartes vendues', 'البطاقات المبيوعة'],
    lossWarn: ['Remise supérieure à votre % d\'achat (perte)', 'النسبة كبر من نسبة الشرا (خسارة)'], version: ['Version', 'النسخة'],
    restored: ['Restauré', 'ترجع'], pctSaved: ['Remise enregistrée pour le client', 'النسبة تحفظات للكليان'],
    persistOn: ['Stockage protégé', 'التخزين محمي'], persistOff: ['Stockage non protégé : sauvegardez souvent', 'التخزين ماشي محمي: دير نسخ ديما'],
    clientPage: ['Fiche client', 'صفحة الكليان'], visits: ['ventes', 'بيعات'], lastVisit: ['Dernière visite', 'آخر زيارة'],
    statementTitle: ['Relevé de compte', 'كشف الحساب'], purchaseT: ['Achat', 'شراء'], adjustT: ['Correction', 'تصحيح'], advance: ['Avance', 'تسبيق'], counted: ['Compté', 'المحسوب'], inStock: ['En stock', 'فالستوك'], countHelp: ['Tapez le nombre réel de cartes (vide = pas compté). L’app corrige la différence.', 'كتب العدد الحقيقي ديال البطاقات (خاوي = ما تحسبش). التطبيق كيصحح الفرق.'], noDiff: ['Aucune différence', 'ما كاين حتى فرق'],
    receiptShare: ['Reçu', 'وصل'], walkInShort: ['Passage', 'عابر'], period: ['Période', 'المدة'], count: ['Nb', 'العدد'],
    restoreDone: ['Données restaurées', 'المعطيات ترجعو'], exportOk: ['Sauvegarde créée', 'النسخة تصاوبات'], expensesT: ['Dépenses', 'المصاريف'],
    lastBackup: ['Dernière sauvegarde : ', 'آخر نسخة: '], never: ['jamais', 'عمرك'], settingsSaved: ['Réglages enregistrés', 'الإعدادات تحفظات'],
    cardsCap: ['Cartes', 'البطاقات'], profitShort: ['% achat manquant', 'نسبة الشرا ناقصة'],
    cloudTitle: ['Sauvegarde Google (Sheet + Drive)', 'نسخة ف Google (Sheet + Drive)'],
    cloudHelp: ['Chaque vente est envoyée automatiquement quand il y a internet. Si le téléphone est perdu : installer l\'appli et « Récupérer ».', 'كل بيعة كتطلع بوحدها ملي يكون الإنترنت. إلا ضاع التيليفون: نصب التطبيق و«استرجاع».'],
    cloudConn: ['Connexion Google OK', 'الاتصال مع Google مزيان'], cloudKey: ['Clé secrète', 'الكلمة السرية'], cloudTest: ['Tester', 'جرّب'], cloudSend: ['Envoyer maintenant', 'صيفط دابا'],
    cloudRestore: ['Récupérer depuis Google (nouveau téléphone)', 'استرجاع من Google (تيليفون جديد)'], cloudLast: ['Dernier envoi : ', 'آخر إرسال: '],
    cloudGuide: ['Guide d\'installation (une fois)', 'طريقة التوجيد (مرة وحدة)'], cloudOk: ['Sauvegardé sur Google', 'تحفظ ف Google'],
    cloudFail: ['Échec de l\'envoi Google', 'ما تصيفطش لـ Google'], cloudBadUrl: ['URL ou clé manquante', 'URL ولا الكلمة ناقصين'],
    offline: ['Pas d\'internet — envoi plus tard', 'ما كاينش الإنترنت — غادي يتصيفط من بعد'],
    resetTitle: ['Effacer les données', 'مسح المعطيات'], resetHelp: ['Pour repartir à zéro après les essais. Une sauvegarde est faite avant.', 'باش تبدا من الصفر من بعد التجارب. كتدار نسخة قبل.'],
    resetBtn: ['Effacer…', 'مسح…'], resetQ: ['Que faut-il effacer ?', 'شنو نمسحو؟'],
    resetOps: ['Ventes, paiements, stock, dépenses (garder clients)', 'المبيعات، الخلاص، الستوك، المصاريف (نخليو الكليان)'],
    resetAll: ['Tout, clients compris (garder réglages)', 'كلشي حتى الكليان (نخليو الإعدادات)'],
    resetSure: ['Sûr ? Cette action efface les données de ce téléphone.', 'متأكد؟ هادشي كيمسح المعطيات من هاد التيليفون.'], resetDone: ['Données effacées', 'المعطيات تمسحو'],
    detailTitle: ['Détail des ventes', 'تفاصيل المبيعات'],
    pinPrompt: ['Nouveau code (4 chiffres min.)', 'كود جديد (4 أرقام على الأقل)'], cashIn: ['Encaissé', 'مقبوض']
  };
  function t(k) { var v = L[k]; return v ? v[S && S.lang === 'ar' ? 1 : 0] : k; }

  /* ---------------- helpers ---------------- */
  // One line-icon set: Lucide (ISC licence, lucide.dev), stroke = currentColor. Rule: no emoji in the UI.
  var ICONS = {
    'sale': '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M14 8H8"/><path d="M16 12H8"/><path d="M13 16H8"/>',
    'day': '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    'clients': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    'client': '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    'walk-in': '<path d="M18 20a6 6 0 0 0-12 0"/><circle cx="12" cy="10" r="4"/><circle cx="12" cy="12" r="10"/>',
    'stock': '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7"/><path d="m7.5 4.27 9 5.15"/>',
    'more': '<path d="M4 12h16"/><path d="M4 6h16"/><path d="M4 18h16"/>',
    'cloud': '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    'ok': '<path d="M20 6 9 17l-5-5"/>',
    'alert': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    'money-in': '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
    'lock': '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    'journal': '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
    'credit': '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    'settings': '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    'trash': '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/>'
  };
  function icon(n, cls) { return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[n] || '') + '</svg>'; }
  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(n) { n = Calc.r2(+n || 0); return n.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).replace(/[  ]/g, ' '); }
  function dh(n) { return fmt(n) + ' DH'; }
  function today() { return Calc.dayKey(new Date()); }
  function hm(iso) { var d = new Date(iso); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function dmy(day) { var p = day.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function dm(iso) { var d = new Date(iso); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + ' ' + hm(iso); }
  function addDays(day, n) { var p = day.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2] + n); return Calc.dayKey(d); }
  function op(id) { return S.operators.filter(function (o) { return o.id === id; })[0] || { id: id, name: id, color: '#888', denoms: [] }; }
  function activeOps() { return S.operators.filter(function (o) { return o.active; }); }
  function client(id) { return D.clients.filter(function (c) { return c.id === id; })[0] || null; }
  function dayRec(day) { return D.days.filter(function (d) { return d.day === day; })[0] || null; }
  function isClosed(day) { var r = dayRec(day); return !!(r && r.closed); }
  function balTxt(b) { return b < 0 ? t('advance') + ' ' + dh(-b) : dh(b); }
  function balanceOf(c) { return c ? Calc.clientBalance(c, D.sales, D.payments) : 0; }
  function nowIso() { return new Date().toISOString(); }

  function toast(msg) {
    var el = $('#toast'); el.innerHTML = '<div>' + esc(msg) + '</div>';
    clearTimeout(toast._t); toast._t = setTimeout(function () { el.innerHTML = ''; }, 2200);
  }
  var modalCb = null;
  function modal(html, onClose) { modalCb = onClose || null; $('#modal').innerHTML = '<div class="bg" data-a="modalBg"><div class="sheet">' + html + '</div></div>'; }
  function closeModal() { $('#modal').innerHTML = ''; var cb = modalCb; modalCb = null; if (cb) cb(); }
  /** choice dialog: buttons [{label, value, cls}] → Promise(value | null) */
  function ask(msg, buttons) {
    return new Promise(function (res) {
      ask._res = res;
      modal('<h3>' + esc(msg) + '</h3><div class="row" style="margin-top:12px">' + buttons.map(function (b, i) {
        return '<button class="btn grow ' + (b.cls || '') + '" data-a="askPick" data-i="' + i + '">' + esc(b.label) + '</button>';
      }).join('') + '</div>', function () { if (ask._res) { ask._res(null); ask._res = null; } });
      ask._vals = buttons.map(function (b) { return b.value; });
    });
  }
  function confirmQ(msg) { return ask(msg, [{ label: t('no'), value: false }, { label: t('yes'), value: true, cls: 'primary' }]); }

  async function sha(s) {
    var b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('rg:' + s));
    return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join('');
  }
  function saveSettings() { return DB.put('meta', S); }

  function shareText(text, phone) {
    var p = Calc.normPhone(phone);
    if (p.length === 9) { window.open('https://wa.me/212' + p + '?text=' + encodeURIComponent(text), '_blank'); return; }
    if (navigator.share) { navigator.share({ text: text }).catch(function () {}); return; }
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
  }

  /* ---------------- state ---------------- */
  function emptyDraft() { return { clientId: null, op: (activeOps()[0] || {}).id, qty: {}, pctOv: {}, received: '', applyDebt: true, note: '', calc: false }; }
  var st = { tab: 'vente', draft: null, clientId: null, clientFilter: '7', clientSearch: '', clientSort: 'name', showArchived: false,
    journalDay: null, closeDay: null, repFrom: null, repTo: null };
  function saveDraft() { try { localStorage.setItem('rg-draft', JSON.stringify(st.draft)); } catch (e) {} }
  function loadDraft() { try { var d = JSON.parse(localStorage.getItem('rg-draft')); if (d && d.qty) return d; } catch (e) {} return emptyDraft(); }

  /* ---------------- frame ---------------- */
  var TABS = [['vente', 'sale'], ['cloture', 'day'], ['clients', 'clients'], ['stock', 'stock'], ['plus', 'more']];
  function renderFrame() {
    document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
    var last = [S.lastBackup, S.lastCloud].filter(Boolean).sort().pop();
    var needBackup = (D.sales.length || D.clients.length) && (!last || Date.now() - new Date(last).getTime() > 36 * 3600 * 1000);
    var cb = cloudOn() ? '<button class="warn right ' + (S.cloudErr ? 'err' : cloud.dirty ? 'wait' : 'ok') + '" data-a="goCloud">' + icon('cloud') + ' ' +
      (S.cloudErr ? icon('alert') : cloud.dirty ? '…' : icon('ok') + ' ' + (S.lastCloud ? hm(S.lastCloud) : '')) + '</button>' : '';
    $('#top').innerHTML = '<div class="title">' + t('app') + '</div><div class="date">' + dmy(today()) + '</div>' +
      (cb || (needBackup ? '<button class="warn right" data-a="goBackup">' + t('backupWarn') + '</button>' : ''));
    var cur = st.tab === 'client' ? 'clients' : (['journal', 'rapports', 'reglages'].indexOf(st.tab) >= 0 ? 'plus' : st.tab);
    $('#nav').innerHTML = TABS.map(function (x) {
      return '<button class="' + (cur === x[0] ? 'on' : '') + '" data-a="tab" data-t="' + x[0] + '">' + icon(x[1]) + '<span>' + t(x[0]) + '</span></button>';
    }).join('');
  }
  function render() {
    renderFrame();
    var f = { vente: renderVente, clients: renderClients, client: renderClient, stock: renderStock, cloture: renderCloture,
      plus: renderPlus, journal: renderJournal, rapports: renderRapports, reglages: renderReglages }[st.tab];
    $('#main').innerHTML = f();
    if (st.tab === 'vente') updateVenteLive();
  }

  /* ================= VENTE ================= */
  function draftPcts() {
    var c = client(st.draft.clientId), pcts = {}, src = {};
    S.operators.forEach(function (o) { var r = Calc.resolvePct(S, c, o.id, st.draft.pctOv[o.id]); pcts[o.id] = r.pct; src[o.id] = r.source; });
    return { pcts: pcts, src: src };
  }
  function draftItems() {
    return Object.keys(st.draft.qty).map(function (k) { var p = k.split('|'); return { op: p[0], denom: +p[1], qty: +st.draft.qty[k] || 0 }; })
      .filter(function (i) { return i.qty > 0; });
  }
  function opDenoms(o) { return (o.denoms || []).slice().sort(function (a, b) { return a - b; }); }

  function renderVente() {
    var d = st.draft, c = client(d.clientId), ops = activeOps();
    if (!ops.some(function (o) { return o.id === d.op; })) d.op = (ops[0] || {}).id;
    var o = op(d.op), pp = draftPcts(), stock = Calc.stockLevels(D.moves, D.sales), bal = balanceOf(c);
    var h = '';
    h += '<div class="card clientbar ' + (d.clientId ? '' : 'none') + '" data-a="pickClient"><div class="av">' + icon(c ? 'client' : 'walk-in') + '</div><div class="grow">' +
      (c ? '<b>' + esc(c.name) + '</b><div class="small muted">' + esc([c.shop, c.area].filter(Boolean).join(' · ')) + '</div>'
        : '<b>' + t('chooseClient') + '</b><div class="small muted">' + t('walkIn') + '</div>') + '</div>' +
      (c && bal > 0 ? '<span class="badge red">' + dh(bal) + '</span>' : '') + '<span class="small muted">' + t('change') + ' ›</span></div>';
    h += '<div class="row" style="margin-bottom:8px"><label class="check grow"><input type="checkbox" data-c="calcMode" ' + (d.calc ? 'checked' : '') + '> ' + t('calcMode') + '</label>' +
      '<button class="btn sm" data-a="clearDraft">' + t('clear') + '</button></div>';
    h += '<div class="optabs">' + ops.map(function (x) {
      var n = draftItems().filter(function (i) { return i.op === x.id; }).reduce(function (a, i) { return a + i.qty; }, 0);
      var on = x.id === d.op;
      return '<button class="optab ' + (on ? 'on' : '') + '" style="border-color:' + x.color + ';' + (on ? 'background:' + x.color : 'color:' + x.color) + '" data-a="opTab" data-op="' + x.id + '">' +
        esc(x.name) + (n ? '<span class="cnt">' + n + '</span>' : '') + '</button>';
    }).join('') + '</div>';
    var src = pp.src[o.id];
    h += '<div class="card pctrow ' + (src === 'sale' ? 'mod' : '') + '" style="border-inline-start-color:' + o.color + '">' +
      '<b>' + t('discount') + ' ' + esc(o.name) + '</b><span class="right"></span>' +
      '<button class="btn sm" data-a="pctStep" data-d="-0.5">−</button><input id="pctIn" data-i="pct" inputmode="decimal" value="' + pp.pcts[o.id] + '">' +
      '<b>%</b><button class="btn sm" data-a="pctStep" data-d="0.5">+</button>' +
      '<div style="width:100%" class="row small"><span id="pctBadge" class="badge ' + (src === 'sale' ? 'amber' : src === 'client' ? 'green' : 'grey') + '">' + t('src_' + src) + '</span>' +
      '<span id="pctMod" style="display:' + (src === 'sale' ? 'contents' : 'none') + '"><button class="btn sm" data-a="pctReset">' + t('reset') + '</button>' + (c ? '<button class="btn sm" data-a="pctSaveClient">' + t('saveForClient') + '</button>' : '') + '</span>' +
      '<span id="pctLoss" class="red" style="display:' + (o.buyPct != null && pp.pcts[o.id] > o.buyPct ? 'inline' : 'none') + '">' + t('lossWarn') + '</span></div></div>';
    h += '<div class="card">' + opDenoms(o).map(function (den) {
      var k = o.id + '|' + den, q = +d.qty[k] || 0, s = stock[k] || 0;
      return '<div class="drow ' + (q ? 'has ' : '') + (q > s ? 'low' : '') + '"><div class="dval">' + fmt(den) + ' <span class="small muted">DH</span></div>' +
        '<div class="dstock">' + t('stockShort') + ' ' + fmt(s) + '</div>' +
        '<button class="qb" data-a="qty" data-k="' + k + '" data-d="-1">−</button>' +
        '<input class="qin" data-i="qty" data-k="' + k + '" inputmode="numeric" value="' + (q || '') + '" placeholder="0">' +
        '<button class="qb plus" data-a="qty" data-k="' + k + '" data-d="1">+</button></div>';
    }).join('') + '</div>';
    h += '<div id="summary"></div>';
    h += '<div id="paybox" class="card" ' + (d.calc ? 'style="display:none"' : '') + '>' +
      '<label class="f">' + t('received') + '</label><input id="recIn" data-i="received" inputmode="decimal" value="' + esc(d.received) + '" placeholder="0">' +
      '<div class="row" style="margin-top:8px"><button class="btn grow" data-a="payAll">' + t('payAll') + '</button>' +
      (d.clientId ? '<button class="btn grow" data-a="payNone">' + t('payNone') + '</button>' : '') + '</div>' +
      (c && bal > 0 ? '<label class="check"><input type="checkbox" data-c="applyDebt" ' + (d.applyDebt ? 'checked' : '') + '> ' + t('applyDebt') + '</label>' : '') +
      '<div id="payInfo" class="payinfo"></div>' +
      '<label class="f">' + t('note') + '</label><input data-i="note" value="' + esc(d.note) + '">' +
      '<button class="btn primary block huge" style="margin-top:12px" data-a="saveSale">' + t('save') + '</button></div>';
    return h;
  }

  function updateVenteLive() {
    var d = st.draft, c = client(d.clientId), pp = draftPcts(), items = draftItems();
    var r = Calc.computeSale(S, items, pp.pcts), bal = balanceOf(c);
    var h = '<div class="totalbox">';
    if (r.ops.length) {
      r.ops.forEach(function (x) {
        h += '<div class="kv"><span>' + esc(op(x.op).name) + ' · ' + x.cards + ' ' + t('cards') + ' · ' + dh(x.face) + ' −' + fmt(x.pct) + '%</span><b>' + dh(x.amount) + '</b></div>';
      });
      h += '<div class="kv small"><span>' + t('face') + ' ' + dh(r.face) + '</span><span>' + t('discount') + ' ' + dh(r.discount) + '</span></div>';
    } else h += '<div class="kv small"><span>' + t('emptySale') + '</span></div>';
    h += '<div class="grand"><span>' + t('toPay') + '</span><span>' + fmt(r.total) + ' <span class="cur">DH</span></span></div>';
    if (c && bal > 0) h += '<div class="kv small"><span>' + t('oldDebt') + '</span><span>' + dh(bal) + '</span></div>';
    h += '</div>';
    $('#summary').innerHTML = h;
    var pi = $('#payInfo');
    if (pi) {
      if (d.received === '' || !r.ops.length) { pi.innerHTML = ''; return; }
      var sp = Calc.splitPayment(r.total, d.received, bal, d.applyDebt);
      var nb = Calc.r2(bal + sp.credit - sp.debtPaid);
      pi.innerHTML = '<div class="sep"></div><div class="kv"><span>' + t('paid') + '</span><span class="green">' + dh(sp.paid) + '</span></div>' +
        (sp.credit ? '<div class="kv"><span>' + t('credit') + '</span><span class="red">' + dh(sp.credit) + '</span></div>' : '') +
        (sp.debtPaid ? '<div class="kv"><span>' + t('debtPaid') + '</span><span class="green">' + dh(sp.debtPaid) + '</span></div>' : '') +
        (sp.change ? '<div class="kv"><span>' + t('change_') + '</span><b>' + dh(sp.change) + '</b></div>' : '') +
        (c ? '<div class="kv"><span>' + t('newBalance') + '</span><b class="' + (nb > 0 ? 'red' : '') + '">' + dh(nb) + '</b></div>' : '');
    }
  }

  function pickClientModal(after) {
    modal('<h3>' + t('chooseClient') + '</h3><input id="pickQ" data-i="pickSearch" placeholder="' + t('search') + '" autocomplete="off">' +
      '<div class="row" style="margin:8px 0"><button class="btn primary grow" data-a="newClient" data-after="pick">' + t('newClient') + '</button>' +
      '<button class="btn grow" data-a="pickSet" data-id="">' + t('walkIn') + '</button></div><div id="pickList"></div>');
    pickClientModal.after = after;
    renderPickList('');
  }
  function clientMatches(c, q) {
    if (!q) return true; q = q.toLowerCase();
    return [c.name, c.shop, c.area, c.phone].join(' ').toLowerCase().indexOf(q) >= 0 || (Calc.normPhone(q).length >= 3 && Calc.normPhone(c.phone).indexOf(Calc.normPhone(q)) >= 0);
  }
  function renderPickList(q) {
    var list = D.clients.filter(function (c) { return !c.archived && clientMatches(c, q); })
      .sort(function (a, b) { return (b.lastVisit || '').localeCompare(a.lastVisit || '') || a.name.localeCompare(b.name); }).slice(0, 60);
    var bals = Calc.allBalances(D);
    $('#pickList').innerHTML = list.map(function (c) {
      return '<div class="li" data-a="pickSet" data-id="' + c.id + '"><div class="grow"><b>' + esc(c.name) + '</b><div class="small muted">' +
        esc([c.shop, c.area, c.phone].filter(Boolean).join(' · ')) + '</div></div>' + (bals[c.id] > 0 ? '<span class="badge red">' + dh(bals[c.id]) + '</span>' : '') + '</div>';
    }).join('') || '<p class="muted center">' + t('noData') + '</p>';
  }

  async function saveSale() {
    var d = st.draft, day = today(), c = client(d.clientId), items = draftItems();
    if (!items.length) return toast(t('emptySale'));
    if (isClosed(day)) return toast(t('dayClosed'));
    var pp = draftPcts(), r = Calc.computeSale(S, items, pp.pcts), bal = balanceOf(c);
    if (d.received === '') {
      var v = await ask(t('noAmount'), [{ label: t('payAll'), value: 'all', cls: 'primary' }].concat(c ? [{ label: t('payNone'), value: 'none' }] : []).concat([{ label: t('cancel'), value: null }]));
      if (!v) return;
      d.received = v === 'all' ? String(r.total) : '0';
    }
    var sp = Calc.splitPayment(r.total, d.received, bal, d.applyDebt && bal > 0);
    if (sp.credit > 0 && !c) return toast(t('creditNeedsClient'));
    var stock = Calc.stockLevels(D.moves, D.sales);
    var short = items.filter(function (i) { return i.qty > (stock[i.op + '|' + i.denom] || 0); });
    if (short.length && !(await confirmQ(t('lowStockConfirm') + short.map(function (i) { return op(i.op).name + ' ' + i.denom; }).join(', ') + '. ' + t('continue_')))) return;
    var nb = Calc.r2(bal + sp.credit - sp.debtPaid);
    if (c && Calc.num(c.creditLimit) && nb > Calc.num(c.creditLimit) && !(await confirmQ(t('creditLimitConfirm') + ' (' + dh(c.creditLimit) + '). ' + t('continue_')))) return;
    var usedOps = r.ops.map(function (x) { return x.op; }), pcts = {}, src = {}, buy = {};
    usedOps.forEach(function (k) { pcts[k] = pp.pcts[k]; src[k] = pp.src[k]; buy[k] = Calc.num(op(k).buyPct); });
    var sale = { id: DB.uid(), date: nowIso(), day: day, clientId: c ? c.id : null, clientName: c ? c.name : '', lines: items, pcts: pcts, pctSource: src,
      buyPcts: buy, face: r.face, total: r.total, paid: sp.paid, credit: sp.credit, note: d.note || '', status: 'ok' };
    var pairs = [['sales', sale]];
    if (sp.debtPaid > 0) pairs.push(['payments', { id: DB.uid(), date: sale.date, day: day, clientId: c.id, amount: sp.debtPaid, saleId: sale.id, note: t('vente') }]);
    if (c) { var c2 = Object.assign({}, c, { lastVisit: sale.date }); pairs.push(['clients', c2]); }
    await DB.putMany(pairs);
    st.draft = emptyDraft(); saveDraft();
    render();
    showReceipt(sale, sp.change);
  }

  function receiptText(sale) {
    var c = client(sale.clientId), lines = [];
    lines.push(t('receiptShare') + ' — ' + dmy(sale.day) + ' ' + hm(sale.date));
    if (c) lines.push(c.name + (c.shop ? ' (' + c.shop + ')' : ''));
    var calc = Calc.computeSale({ rounding: 0 }, sale.lines, sale.pcts);
    calc.ops.forEach(function (x) {
      var ls = sale.lines.filter(function (l) { return l.op === x.op && l.qty > 0; }).map(function (l) { return l.qty + '×' + l.denom; }).join(', ');
      lines.push(op(x.op).name + ' : ' + ls + ' (−' + fmt(x.pct) + '%) = ' + dh(x.amount));
    });
    lines.push(t('toPay') + ' : ' + dh(sale.total));
    lines.push(t('paid') + ' : ' + dh(sale.paid));
    if (sale.credit) lines.push(t('credit') + ' : ' + dh(sale.credit));
    if (c) lines.push(t('balance') + ' : ' + balTxt(balanceOf(c)));
    return lines.join('\n');
  }
  function showReceipt(sale, change) {
    var c = client(sale.clientId);
    modal('<h3>' + t('saved') + '</h3>' + (change ? '<div class="card" style="background:var(--amber-bg)"><div class="kv big"><span>' + t('change_') + '</span><span>' + dh(change) + '</span></div></div>' : '') +
      '<pre class="share">' + esc(receiptText(sale)) + '</pre><div class="row"><button class="btn grow" data-a="shareReceipt" data-id="' + sale.id + '">' + t('shareReceipt') + '</button>' +
      '<button class="btn primary grow" data-a="closeModal">' + t('newSale') + '</button></div>');
    void c;
  }

  /* ================= CLIENTS ================= */
  function renderClients() {
    var bals = Calc.allBalances(D), total = 0;
    Object.keys(bals).forEach(function (k) { if (bals[k] > 0) total += bals[k]; });
    var h = '<div class="row" style="margin-bottom:8px"><h2 class="grow">' + t('clients') + '</h2><button class="btn primary" data-a="newClient">' + t('newClient') + '</button></div>';
    h += '<div class="card"><div class="kv"><span>' + t('totalDebt') + '</span><b class="red">' + dh(total) + '</b></div></div>';
    h += '<input data-i="clientSearch" placeholder="' + t('search') + '" value="' + esc(st.clientSearch) + '">';
    h += '<div class="chips">' + [['name', 'sortName'], ['debt', 'sortDebt'], ['visit', 'sortVisit']].map(function (x) {
      return '<button class="chip ' + (st.clientSort === x[0] ? 'on' : '') + '" data-a="clientSort" data-v="' + x[0] + '">' + t(x[1]) + '</button>';
    }).join('') + '<label class="check small"><input type="checkbox" data-c="showArchived" ' + (st.showArchived ? 'checked' : '') + '>' + t('showArchived') + '</label></div>';
    h += '<div class="card" id="clientList">' + clientListHtml(bals) + '</div>';
    return h;
  }
  function clientListHtml(bals) {
    bals = bals || Calc.allBalances(D);
    var list = D.clients.filter(function (c) { return (st.showArchived || !c.archived) && clientMatches(c, st.clientSearch); });
    list.sort(function (a, b) {
      if (st.clientSort === 'debt') return (bals[b.id] || 0) - (bals[a.id] || 0);
      if (st.clientSort === 'visit') return (b.lastVisit || '').localeCompare(a.lastVisit || '');
      return a.name.localeCompare(b.name);
    });
    return list.map(function (c) {
      var b = bals[c.id] || 0;
      return '<div class="li" data-a="openClient" data-id="' + c.id + '"><div class="grow"><b>' + esc(c.name) + '</b>' + (c.archived ? ' <span class="badge grey">' + t('archived') + '</span>' : '') +
        '<div class="small muted">' + esc([c.shop, c.area, c.phone].filter(Boolean).join(' · ')) + '</div></div>' +
        (b > 0 ? '<span class="badge red">' + dh(b) + '</span>' : b < 0 ? '<span class="badge green">' + dh(b) + '</span>' : '') + '</div>';
    }).join('') || '<p class="muted center">' + t('noData') + '</p>';
  }

  function clientForm(c, after) {
    var isNew = !c; c = c || { pct: {} };
    modal('<h3>' + (isNew ? t('newClient') : t('edit')) + '</h3>' +
      '<label class="f">' + t('name') + ' *</label><input id="cfName" value="' + esc(c.name) + '">' +
      '<label class="f">' + t('phone') + '</label><input id="cfPhone" type="tel" inputmode="tel" value="' + esc(c.phone) + '">' +
      '<div class="row nowrap"><div class="grow"><label class="f">' + t('shop') + '</label><input id="cfShop" value="' + esc(c.shop) + '"></div>' +
      '<div class="grow"><label class="f">' + t('area') + '</label><input id="cfArea" value="' + esc(c.area) + '"></div></div>' +
      '<label class="f">' + t('pctPerOp') + '</label><div class="row nowrap">' + S.operators.map(function (o) {
        return '<div class="grow"><div class="small" style="color:' + o.color + ';font-weight:800">' + esc(o.name) + '</div><input id="cfPct_' + o.id + '" inputmode="decimal" placeholder="' + fmt(o.defaultPct) + '" value="' + (c.pct && c.pct[o.id] != null ? c.pct[o.id] : '') + '"></div>';
      }).join('') + '</div>' +
      '<label class="f">' + t('creditLimit') + '</label><input id="cfLimit" inputmode="decimal" value="' + (c.creditLimit != null ? c.creditLimit : '') + '">' +
      '<label class="f">' + t('openingDebt') + '</label><input id="cfOpen" inputmode="decimal" value="' + (c.openingDebt || '') + '">' +
      '<label class="f">' + t('note') + '</label><input id="cfNote" value="' + esc(c.note) + '">' +
      (isNew ? '' : '<label class="check"><input type="checkbox" id="cfArch" ' + (c.archived ? 'checked' : '') + '> ' + t('archived') + '</label>') +
      '<div class="row" style="margin-top:12px"><button class="btn grow" data-a="closeModal">' + t('cancel') + '</button><button class="btn primary grow" data-a="saveClient" data-id="' + (c.id || '') + '">' + t('save') + '</button></div>');
    clientForm.after = after || null;
  }
  async function saveClient(id) {
    var name = $('#cfName').value.trim();
    if (!name) return toast(t('nameRequired'));
    var old = id ? client(id) : null, phone = $('#cfPhone').value.trim();
    var dup = Calc.normPhone(phone).length === 9 && D.clients.filter(function (x) { return x.id !== id && Calc.normPhone(x.phone) === Calc.normPhone(phone); })[0];
    if (dup && !(await confirmQ(t('dupPhone') + dup.name + '. ' + t('continue_')))) return;
    var pct = {};
    S.operators.forEach(function (o) { var v = Calc.num($('#cfPct_' + o.id) ? $('#cfPct_' + o.id).value : ''); if (v !== null) pct[o.id] = v; });
    var c = Object.assign({}, old || { id: DB.uid(), createdAt: nowIso() }, {
      name: name, phone: phone, shop: $('#cfShop').value.trim(), area: $('#cfArea').value.trim(), pct: pct,
      creditLimit: Calc.num($('#cfLimit').value), openingDebt: Calc.num($('#cfOpen').value) || 0, note: $('#cfNote').value.trim(),
      archived: $('#cfArch') ? $('#cfArch').checked : false
    });
    await DB.put('clients', c);
    var after = clientForm.after; clientForm.after = null;
    closeModal(); toast(t('saved'));
    if (after === 'pick') { setDraftClient(c.id); st.tab = 'vente'; }
    render();
  }
  function setDraftClient(id) { st.draft.clientId = id || null; st.draft.pctOv = {}; saveDraft(); }

  /* client page */
  function clientHistory(c) {
    var ev = [];
    D.sales.forEach(function (s) { if (s.clientId === c.id) ev.push({ k: 's', date: s.date, day: s.day, rec: s, delta: s.status === 'cancelled' ? 0 : (s.credit || 0) }); });
    D.payments.forEach(function (p) { if (p.clientId === c.id) ev.push({ k: 'p', date: p.date, day: p.day, rec: p, delta: p.cancelled ? 0 : -(p.amount || 0) }); });
    ev.sort(function (a, b) { return a.date.localeCompare(b.date); });
    var b = Calc.num(c.openingDebt) || 0;
    ev.forEach(function (e) { b = Calc.r2(b + e.delta); e.after = b; });
    return ev;
  }
  function renderClient() {
    var c = client(st.clientId);
    if (!c) { st.tab = 'clients'; return renderClients(); }
    var bal = balanceOf(c), ev = clientHistory(c), pp = {};
    S.operators.forEach(function (o) { pp[o.id] = Calc.resolvePct(S, c, o.id); });
    var from = st.clientFilter === 'all' ? '' : st.clientFilter === '1' ? today() : addDays(today(), -(+st.clientFilter - 1));
    var shown = ev.filter(function (e) { return !from || e.day >= from; });
    var agg = Calc.aggregateSales(shown.filter(function (e) { return e.k === 's'; }).map(function (e) { return e.rec; }), S);
    var h = '<button class="btn sm" data-a="tab" data-t="clients">‹ ' + t('clients') + '</button>';
    h += '<div class="card" style="margin-top:8px"><h2>' + esc(c.name) + '</h2><div class="muted small">' + esc([c.shop, c.area, c.phone].filter(Boolean).join(' · ')) + '</div>' +
      (c.note ? '<div class="small">' + esc(c.note) + '</div>' : '') +
      '<div class="row" style="margin-top:8px">' + (c.phone ? '<a class="btn" href="tel:' + esc(c.phone) + '">' + t('call') + '</a><button class="btn" data-a="waClient">WhatsApp</button>' : '') +
      '<button class="btn" data-a="editClient">' + t('edit') + '</button><button class="btn primary" data-a="saleForClient">' + icon('sale') + ' ' + t('vente') + '</button></div></div>';
    h += '<div class="card"><div class="kv"><span>' + t('balance') + '</span><span class="big ' + (bal > 0 ? 'red' : 'green') + '">' + balTxt(bal) + '</span></div>' +
      (c.creditLimit ? '<div class="small muted">' + t('creditLimit') + ' : ' + dh(c.creditLimit) + '</div>' : '') +
      '<div class="row" style="margin-top:8px"><button class="btn primary grow" data-a="collect">' + t('collect') + '</button><button class="btn grow" data-a="statement">' + t('statement') + '</button></div>' +
      '<div class="sep"></div><div class="row small">' + S.operators.map(function (o) {
        return '<span class="badge ' + (pp[o.id].source === 'client' ? 'green' : 'grey') + '">' + esc(o.name) + ' ' + fmt(pp[o.id].pct) + '%</span>';
      }).join('') + '</div></div>';
    h += '<div class="chips">' + [['1', 'today'], ['7', 'd7'], ['30', 'd30'], ['all', 'all']].map(function (x) {
      return '<button class="chip ' + (st.clientFilter === x[0] ? 'on' : '') + '" data-a="clientFilter" data-v="' + x[0] + '">' + t(x[1]) + '</button>';
    }).join('') + '</div>';
    h += '<div class="card"><div class="kv"><span>' + t('sales') + ' (' + agg.count + ')</span><b>' + dh(agg.total) + '</b></div>' +
      '<div class="row small">' + Object.keys(agg.perOp).filter(function (k) { return agg.perOp[k].cards; }).map(function (k) {
        return '<span class="badge grey">' + esc(op(k).name) + ' ' + agg.perOp[k].cards + ' ' + t('cards') + ' · ' + dh(agg.perOp[k].face) + '</span>';
      }).join('') + '</div></div>';
    h += '<div class="card">' + (shown.slice().reverse().map(function (e) {
      if (e.k === 's') {
        var s = e.rec, cx = s.status === 'cancelled';
        var desc = s.lines.filter(function (l) { return l.qty > 0; }).map(function (l) { return op(l.op).name + ' ' + l.qty + '×' + l.denom; }).join(', ');
        return '<div class="li ' + (cx ? 'cx' : '') + '" data-a="saleActions" data-id="' + s.id + '"><div class="grow"><b>' + dh(s.total) + '</b> <span class="small muted">' + dm(s.date) + '</span>' +
          '<div class="small">' + esc(desc) + '</div><div class="small">' + t('paid') + ' ' + dh(s.paid) + (s.credit ? ' · <span class="red">' + t('credit') + ' ' + dh(s.credit) + '</span>' : '') +
          (cx ? ' · ' + t('cancelled') : '') + (s.note ? ' · ' + esc(s.note) : '') + '</div></div><span class="small muted">' + dh(e.after) + '</span></div>';
      }
      var p = e.rec;
      return '<div class="li ' + (p.cancelled ? 'cx' : '') + '" data-a="payActions" data-id="' + p.id + '"><div class="grow"><b class="green">' + icon('money-in', 'sm') + ' ' + t('payment') + ' ' + dh(p.amount) + '</b> <span class="small muted">' + dm(p.date) + '</span>' +
        (p.note ? '<div class="small">' + esc(p.note) + '</div>' : '') + '</div><span class="small muted">' + dh(e.after) + '</span></div>';
    }).join('') || '<p class="muted center">' + t('noData') + '</p>') + '</div>';
    return h;
  }
  function collectModal(c) {
    var bal = balanceOf(c);
    modal('<h3>' + t('collect') + ' — ' + esc(c.name) + '</h3><div class="kv"><span>' + t('balance') + '</span><b class="' + (bal > 0 ? 'red' : 'green') + '">' + balTxt(bal) + '</b></div>' +
      '<label class="f">' + t('amount') + '</label><input id="colAmt" inputmode="decimal" value="' + (bal > 0 ? bal : '') + '">' +
      '<label class="f">' + t('note') + '</label><input id="colNote">' +
      '<div class="row" style="margin-top:12px"><button class="btn grow" data-a="closeModal">' + t('cancel') + '</button><button class="btn primary grow" data-a="saveCollect">' + t('save') + '</button></div>');
  }
  function statementText(c) {
    var ev = clientHistory(c).filter(function (e) { return e.delta !== 0; }).slice(-12), lines = [t('statementTitle') + ' — ' + c.name, dmy(today())];
    ev.forEach(function (e) {
      if (e.k === 's') lines.push(dm(e.date) + ' ' + t('vente') + ' ' + dh(e.rec.total) + (e.rec.credit ? ' (' + t('credit') + ' ' + dh(e.rec.credit) + ')' : ''));
      else lines.push(dm(e.date) + ' ' + t('payment') + ' −' + dh(e.rec.amount));
    });
    lines.push(t('balance') + ' : ' + balTxt(balanceOf(c)));
    return lines.join('\n');
  }

  /* ================= JOURNAL ================= */
  function renderJournal() {
    var day = st.journalDay || today();
    var sales = D.sales.filter(function (s) { return s.day === day; }).sort(function (a, b) { return b.date.localeCompare(a.date); });
    var pays = D.payments.filter(function (p) { return p.day === day; }).sort(function (a, b) { return b.date.localeCompare(a.date); });
    var h = '<button class="btn sm" data-a="tab" data-t="plus">‹ ' + t('plus') + '</button><h2>' + t('journal') + '</h2>' +
      '<input type="date" data-c="journalDay" value="' + day + '">' + (isClosed(day) ? '<p class="small amber">' + t('closedDayInfo') + '</p>' : '');
    h += '<div class="card" style="margin-top:8px"><h3>' + t('sales') + ' (' + sales.filter(function (s) { return s.status !== 'cancelled'; }).length + ')</h3>' + (sales.map(function (s) {
      var cx = s.status === 'cancelled';
      var desc = s.lines.filter(function (l) { return l.qty > 0; }).map(function (l) { return op(l.op).name + ' ' + l.qty + '×' + l.denom; }).join(', ');
      return '<div class="li ' + (cx ? 'cx' : '') + '" data-a="saleActions" data-id="' + s.id + '"><div class="grow"><b>' + esc(s.clientName || t('walkInShort')) + '</b> <span class="small muted">' + hm(s.date) + '</span>' +
        '<div class="small">' + esc(desc) + '</div></div><div style="text-align:end"><b>' + dh(s.total) + '</b>' + (s.credit ? '<div class="small red">' + t('credit') + ' ' + dh(s.credit) + '</div>' : '') + '</div></div>';
    }).join('') || '<p class="muted center">' + t('noData') + '</p>') + '</div>';
    if (pays.length) h += '<div class="card"><h3>' + t('debtsCollected').replace('+ ', '') + '</h3>' + pays.map(function (p) {
      var c = client(p.clientId);
      return '<div class="li ' + (p.cancelled ? 'cx' : '') + '" data-a="payActions" data-id="' + p.id + '"><div class="grow"><b>' + esc(c ? c.name : '?') + '</b> <span class="small muted">' + hm(p.date) + '</span></div><b class="green">' + dh(p.amount) + '</b></div>';
    }).join('') + '</div>';
    return h;
  }
  function saleActions(id) {
    var s = D.sales.filter(function (x) { return x.id === id; })[0]; if (!s) return;
    var can = s.status !== 'cancelled' && !isClosed(s.day);
    modal('<h3>' + t('saleOf') + ' — ' + dm(s.date) + '</h3><pre class="share">' + esc(receiptText(s)) + '</pre>' +
      '<div class="row"><button class="btn grow" data-a="shareReceipt" data-id="' + s.id + '">' + t('shareReceipt') + '</button></div>' +
      (can ? '<div class="row" style="margin-top:8px">' + (s.day === today() ? '<button class="btn grow" data-a="editSale" data-id="' + s.id + '">' + t('edit') + '</button>' : '') +
        '<button class="btn danger grow" data-a="cancelSale" data-id="' + s.id + '">' + t('cancel') + '</button></div>' : '') +
      '<button class="btn block" style="margin-top:8px" data-a="closeModal">' + t('close') + '</button>');
  }
  async function cancelSale(id, silent) {
    var s = D.sales.filter(function (x) { return x.id === id; })[0];
    if (!s || s.status === 'cancelled') return false;
    if (isClosed(s.day)) { toast(t('dayClosed')); return false; }
    if (!silent && !(await confirmQ(t('cancelSaleQ')))) return false;
    var pairs = [['sales', Object.assign({}, s, { status: 'cancelled', cancelledAt: nowIso() })]];
    D.payments.filter(function (p) { return p.saleId === id && !p.cancelled; }).forEach(function (p) { pairs.push(['payments', Object.assign({}, p, { cancelled: true, cancelledAt: nowIso() })]); });
    await DB.putMany(pairs);
    return true;
  }

  /* ================= STOCK ================= */
  function renderStock() {
    var stock = Calc.stockLevels(D.moves, D.sales);
    var h = '<div class="row" style="margin-bottom:8px"><h2 class="grow">' + t('stock') + '</h2><button class="btn primary" data-a="purchase">' + t('purchase') + '</button>' +
      '<button class="btn" data-a="adjust">' + t('adjust') + '</button></div>';
    S.operators.forEach(function (o) {
      var dens = opDenoms(o).slice();
      Object.keys(stock).forEach(function (k) { var p = k.split('|'); if (p[0] === o.id && stock[k] !== 0 && dens.indexOf(+p[1]) < 0) dens.push(+p[1]); });
      if (!o.active && !dens.some(function (d) { return stock[o.id + '|' + d]; })) return;
      dens.sort(function (a, b) { return a - b; });
      var face = 0;
      var rows = dens.map(function (d) {
        var k = o.id + '|' + d, q = stock[k] || 0, mn = S.lowStock[k] != null ? S.lowStock[k] : S.lowStockDefault;
        face += q * d;
        return '<tr class="' + (q <= mn ? 'low' : '') + '"><td>' + fmt(d) + ' DH</td><td>' + fmt(q) + '</td><td>' + dh(q * d) + '</td>' +
          '<td><input data-c="lowStock" data-k="' + k + '" inputmode="numeric" value="' + mn + '"></td></tr>';
      }).join('');
      var b = Calc.num(o.buyPct);
      h += '<div class="card"><div class="ophead"><span class="dot" style="background:' + o.color + '"></span>' + esc(o.name) + '<span class="right small muted">' + dh(face) +
        (b !== null ? ' · ' + t('atCost') + ' ' + dh(face * (1 - b / 100)) : '') + '</span></div>' +
        '<table class="t"><tr><th>' + t('denom') + '</th><th>' + t('qty') + '</th><th>' + t('value') + '</th><th>' + t('min') + '</th></tr>' + rows + '</table></div>';
    });
    var moves = D.moves.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 25);
    h += '<div class="card"><h3>' + t('lastMoves') + '</h3>' + (moves.map(function (m) {
      return '<div class="li"><div class="grow"><b>' + esc(op(m.op).name) + ' ' + fmt(m.denom) + ' DH</b> <span class="small muted">' + dm(m.date) + ' · ' + t(m.type === 'purchase' ? 'purchaseT' : 'adjustT') + '</span>' +
        (m.note ? '<div class="small">' + esc(m.note) + '</div>' : '') + '</div><b class="' + (m.qty < 0 ? 'red' : 'green') + '">' + (m.qty > 0 ? '+' : '') + fmt(m.qty) + '</b></div>';
    }).join('') || '<p class="muted center">' + t('noData') + '</p>') + '</div>';
    return h;
  }
  function purchaseModal(opId) {
    var o = op(opId || (activeOps()[0] || {}).id);
    modal('<h3>' + t('purchase') + '</h3><div class="optabs">' + activeOps().map(function (x) {
      var on = x.id === o.id;
      return '<button class="optab ' + (on ? 'on' : '') + '" style="border-color:' + x.color + ';' + (on ? 'background:' + x.color : 'color:' + x.color) + '" data-a="purchaseOp" data-op="' + x.id + '">' + esc(x.name) + '</button>';
    }).join('') + '</div>' + opDenoms(o).map(function (d) {
      return '<div class="row nowrap" style="margin:4px 0"><b class="grow">' + fmt(d) + ' DH</b><input style="width:110px" class="pq" data-d="' + d + '" data-i="purchaseQty" inputmode="numeric" placeholder="0"></div>';
    }).join('') + '<div class="kv" style="margin-top:8px"><span>' + t('face') + '</span><b id="purFace">0 DH</b></div>' +
      '<label class="f">' + t('amountPaid') + '</label><input id="purPaid" inputmode="decimal">' +
      '<label class="f">' + t('note') + '</label><input id="purNote">' +
      '<div class="row" style="margin-top:12px"><button class="btn grow" data-a="closeModal">' + t('cancel') + '</button><button class="btn primary grow" data-a="savePurchase" data-op="' + o.id + '">' + t('save') + '</button></div>');
  }
  /** Stock count: every card of one operator on one screen; the app saves only the differences as corrections. */
  function adjustModal(opId) {
    var o = op(opId || (activeOps()[0] || {}).id), stock = Calc.stockLevels(D.moves, D.sales);
    modal('<h3>' + t('adjust') + '</h3><div class="optabs">' + activeOps().map(function (x) {
      var on = x.id === o.id;
      return '<button class="optab ' + (on ? 'on' : '') + '" style="border-color:' + x.color + ';' + (on ? 'background:' + x.color : 'color:' + x.color) + '" data-a="adjustOp" data-op="' + x.id + '">' + esc(x.name) + '</button>';
    }).join('') + '</div><p class="small muted">' + t('countHelp') + '</p>' + opDenoms(o).map(function (d) {
      var q = stock[o.id + '|' + d] || 0;
      return '<div class="row nowrap" style="margin:4px 0"><b class="grow">' + fmt(d) + ' DH</b><span class="small muted" style="margin-right:8px">' + t('inStock') + ' ' + fmt(q) + '</span>' +
        '<input style="width:90px" class="cq" data-d="' + d + '" data-have="' + q + '" inputmode="numeric" placeholder="' + t('counted') + '"></div>';
    }).join('') + '<label class="f">' + t('reason') + '</label><input id="adjNote">' +
      '<div class="row" style="margin-top:12px"><button class="btn grow" data-a="closeModal">' + t('cancel') + '</button><button class="btn primary grow" data-a="saveAdjust" data-op="' + o.id + '">' + t('save') + '</button></div>');
  }

  /* ================= CLÔTURE ================= */
  function gridHtml(sales) {
    var g = Calc.denomGrid(sales, S), ops = g.ops.filter(function (k) { return op(k).active || g.col[k]; });
    var money = st.gridMode === 'dh';
    function cellv(x) { return x && x.qty ? (money ? fmt(x.amount) : fmt(x.qty)) : '<span class="muted">–</span>'; }
    var h = '<div class="chips"><button class="chip ' + (money ? '' : 'on') + '" data-a="gridMode" data-v="qty">' + t('cardsCap') + '</button>' +
      '<button class="chip ' + (money ? 'on' : '') + '" data-a="gridMode" data-v="dh">DH</button></div>';
    h += '<table class="t grid"><tr><th>' + t('denom') + '</th>' + ops.map(function (k) { return '<th style="color:' + op(k).color + '">' + esc(op(k).name) + '</th>'; }).join('') + '<th>Total</th></tr>';
    g.denoms.forEach(function (d) {
      h += '<tr class="' + (g.row[d] ? 'has' : '') + '"><td><b>' + fmt(d) + '</b></td>' + ops.map(function (k) { return '<td>' + cellv(g.cell[k] && g.cell[k][d]) + '</td>'; }).join('') + '<td><b>' + cellv(g.row[d]) + '</b></td></tr>';
    });
    h += '<tr class="tot"><td>' + t('cardsCap') + '</td>' + ops.map(function (k) { return '<td>' + fmt(g.col[k] ? g.col[k].qty : 0) + '</td>'; }).join('') + '<td>' + fmt(g.total.qty) + '</td></tr>';
    h += '<tr class="tot"><td>' + t('face') + '</td>' + ops.map(function (k) { return '<td>' + fmt(g.col[k] ? g.col[k].face : 0) + '</td>'; }).join('') + '<td>' + fmt(g.total.face) + '</td></tr>';
    h += '<tr class="tot"><td>' + t('amount') + '</td>' + ops.map(function (k) { return '<td>' + fmt(g.col[k] ? g.col[k].amount : 0) + '</td>'; }).join('') + '<td>' + fmt(g.total.amount) + '</td></tr></table>';
    return h;
  }
  /** Every sale of the day, one block per client visit, one line per card type. */
  function saleLinesOf(sale) {
    return sale.lines.filter(function (l) { return l.qty > 0; }).slice().sort(function (a, b) {
      return S.operators.map(function (o) { return o.id; }).indexOf(a.op) - S.operators.map(function (o) { return o.id; }).indexOf(b.op) || a.denom - b.denom;
    }).map(function (l) {
      var pct = sale.pcts[l.op] || 0, face = l.qty * l.denom;
      return { op: l.op, denom: l.denom, qty: l.qty, pct: pct, face: face, amount: Calc.r2(face * (1 - pct / 100)) };
    });
  }
  function detailHtml(sales) {
    var list = sales.filter(function (s) { return s.status !== 'cancelled'; }).sort(function (a, b) { return a.date.localeCompare(b.date); });
    if (!list.length) return '<p class="muted center">' + t('noData') + '</p>';
    return list.map(function (s, i) {
      var rows = saleLinesOf(s).map(function (l) {
        return '<tr><td><span class="dot" style="background:' + op(l.op).color + '"></span> ' + esc(op(l.op).name) + ' <b>' + fmt(l.denom) + ' DH</b></td><td>×' + fmt(l.qty) + '</td>' +
          '<td class="muted small">' + fmt(l.face) + ' −' + fmt(l.pct) + '%</td><td><b>' + fmt(l.amount) + '</b></td></tr>';
      }).join('');
      return '<div class="sd" data-a="saleActions" data-id="' + s.id + '"><div class="row nowrap"><span class="badge grey">#' + (i + 1) + '</span><b class="grow">' + esc(s.clientName || t('walkIn')) + '</b>' +
        '<span class="small muted">' + hm(s.date) + '</span></div><table class="t sdt">' + rows + '</table>' +
        '<div class="row nowrap small"><span class="grow">' + t('paid') + ' ' + dh(s.paid) + (s.credit ? ' · <span class="red">' + t('credit') + ' ' + dh(s.credit) + '</span>' : '') + '</span><b>' + dh(s.total) + '</b></div></div>';
    }).join('');
  }
  function detailText(day) {
    var list = D.sales.filter(function (s) { return s.day === day && s.status !== 'cancelled'; }).sort(function (a, b) { return a.date.localeCompare(b.date); });
    var out = [t('detailTitle') + ' — ' + dmy(day)];
    list.forEach(function (s, i) {
      out.push('');
      out.push('#' + (i + 1) + ' ' + hm(s.date) + ' ' + (s.clientName || t('walkIn')));
      saleLinesOf(s).forEach(function (l) { out.push('  ' + op(l.op).name + ' ' + l.denom + ' DH ×' + l.qty + ' = ' + dh(l.amount)); });
      out.push('  Total ' + dh(s.total) + (s.credit ? ' (' + t('credit') + ' ' + dh(s.credit) + ')' : ''));
    });
    var g = Calc.denomGrid(list, S);
    out.push(''); out.push(t('denomsSold') + ' :');
    g.ops.forEach(function (k) { g.denoms.forEach(function (d) { var c = g.cell[k] && g.cell[k][d]; if (c && c.qty) out.push('  ' + op(k).name + ' ' + d + ' DH ×' + c.qty + ' = ' + dh(c.amount)); }); });
    out.push(t('sales') + ' : ' + dh(list.reduce(function (a, s) { return a + s.total; }, 0)) + ' · ' + g.total.qty + ' ' + t('cards'));
    return out.join('\n');
  }
  function kpiHtml(items) {
    return '<div class="kpis">' + items.map(function (x) {
      return '<div class="kpi"><div class="kl">' + x[0] + '</div><div class="kn ' + (x[2] || '') + '">' + String(x[1]).replace(/ DH$/, ' <span class="cur">DH</span>') + '</div>' + (x[3] ? '<div class="ks">' + x[3] + '</div>' : '') + '</div>';
    }).join('') + '</div>';
  }
  function renderCloture() {
    var day = st.closeDay || today(), rec = dayRec(day) || { day: day }, closed = !!rec.closed;
    var s = Calc.daySummary(day, D, S), dis = closed ? 'disabled' : '';
    var prev = D.days.filter(function (x) { return x.day < day && x.closed && x.countedCash != null; }).sort(function (a, b) { return b.day.localeCompare(a.day); })[0];
    var daySales = D.sales.filter(function (x) { return x.day === day; });
    var h = '<div class="row nowrap"><h2 class="grow">' + t('cloture') + '</h2><input type="date" data-c="closeDay" value="' + day + '" style="width:auto"></div>';
    h += '<p class="small ' + (closed ? 'amber' : 'green') + '">' + (closed ? icon('lock', 'sm') + ' ' + t('closedAt') + ' ' + dm(rec.closedAt) : t('open_')) + '</p>';
    h += kpiHtml([
      [t('sales'), dh(s.sales.total), '', s.salesCount + ' · ' + Calc.denomGrid(daySales, S).total.qty + ' ' + t('cards')],
      [t('cashIn'), dh(s.cashFromSales + s.debtsCollected), 'green', t('debtsCollected').replace('+ ', '') + ' ' + fmt(s.debtsCollected)],
      [t('newCredit'), dh(s.newCredit), s.newCredit ? 'red' : '', t('totalDebt') + ' ' + fmt(s.totalDebt)],
      [t('netProfit').split(' (')[0], s.netProfit === null ? '—' : dh(s.netProfit), 'green', s.profit === null ? t('profitShort') : t('expensesT') + ' ' + fmt(s.expensesTotal)]
    ]);
    h += '<div class="card"><h3>' + icon('sale') + ' ' + t('denomsSold') + '</h3>' + gridHtml(daySales) + '</div>';
    h += '<div class="card"><div class="row nowrap"><h3 class="grow">' + icon('journal') + ' ' + t('detailTitle') + ' (' + daySales.filter(function (x) { return x.status !== 'cancelled'; }).length + ')</h3>' +
      '<button class="btn sm" data-a="shareDetail">' + t('share') + '</button></div>' + detailHtml(daySales) + '</div>';
    // 1. cash
    h += '<div class="card"><h3>' + icon('money-in') + ' ' + t('cash') + '</h3><label class="f">' + t('openingCash') + '</label><input data-c="openingCash" inputmode="decimal" ' + dis + ' value="' + (rec.openingCash != null ? rec.openingCash : '') + '">' +
      (prev && rec.openingCash == null && !closed ? '<div class="small muted">' + t('yesterdayCounted') + dh(prev.countedCash) + ' <button class="btn sm" data-a="useLastCount" data-v="' + prev.countedCash + '">' + t('use') + '</button></div>' : '') +
      '<div class="kv"><span>' + t('cashSales') + '</span><span>' + dh(s.cashFromSales) + '</span></div>' +
      '<div class="kv"><span>' + t('debtsCollected') + '</span><span>' + dh(s.debtsCollected) + '</span></div>' +
      '<div class="kv"><span>' + t('expenses') + '</span><span>' + dh(s.expensesTotal) + '</span></div>';
    D.expenses.filter(function (e) { return e.day === day && !e.cancelled; }).forEach(function (e) {
      h += '<div class="kv small muted"><span>· ' + esc(e.label) + '</span><span>' + dh(e.amount) + (closed ? '' : ' <button class="btn sm danger" data-a="delExpense" data-id="' + e.id + '" aria-label="' + t('cancel') + '">' + icon('x', 'sm') + '</button>') + '</span></div>';
    });
    if (!closed) h += '<button class="btn sm" data-a="addExpense">' + t('addExpense') + '</button>';
    h += '<div class="kv total"><span>' + t('expected') + '</span><span>' + dh(s.expected) + '</span></div>' +
      '<label class="f">' + t('counted') + '</label><input data-c="countedCash" inputmode="decimal" ' + dis + ' value="' + (rec.countedCash != null ? rec.countedCash : '') + '">' +
      (s.gap !== null ? '<div class="kv total"><span>' + t('gap') + '</span><span class="' + (Math.abs(s.gap) < 0.01 ? 'green' : 'red') + '">' + (s.gap > 0 ? '+' : '') + dh(s.gap) + '</span></div>' : '') + '</div>';
    // 3. credit
    var bals = Calc.allBalances(D), top = D.clients.filter(function (c) { return bals[c.id] > 0; }).sort(function (a, b) { return bals[b.id] - bals[a.id]; }).slice(0, 5);
    h += '<div class="card"><h3>' + icon('credit') + ' ' + t('credit') + '</h3><div class="kv"><span>' + t('newCredit') + '</span><span class="red">' + dh(s.newCredit) + '</span></div>' +
      '<div class="kv"><span>' + t('debtsCollected').replace('+ ', '') + '</span><span class="green">' + dh(s.debtsCollected) + '</span></div>' +
      '<div class="kv total"><span>' + t('totalDebt') + '</span><span class="red">' + dh(s.totalDebt) + '</span></div>' +
      (top.length ? '<div class="small muted" style="margin-top:6px">' + t('topDebtors') + '</div>' + top.map(function (c) {
        return '<div class="kv small" data-a="openClient" data-id="' + c.id + '"><span>' + esc(c.name) + '</span><span class="red">' + dh(bals[c.id]) + '</span></div>';
      }).join('') : '') + '</div>';
    // 5. stock
    var stock = Calc.stockLevels(D.moves, D.sales), low = [], known = {};
    D.moves.forEach(function (m) { known[m.op + '|' + m.denom] = 1; });
    h += '<div class="card"><h3>' + icon('stock') + ' ' + t('stockLeft') + '</h3>' + activeOps().map(function (o) {
      return '<div class="small"><b style="color:' + o.color + '">' + esc(o.name) + '</b> ' + opDenoms(o).map(function (d) {
        var k = o.id + '|' + d, q = stock[k] || 0, mn = S.lowStock[k] != null ? S.lowStock[k] : S.lowStockDefault;
        if (q <= mn && (known[k] || q < 0)) low.push(o.name + ' ' + d + ' (' + fmt(q) + ')');
        return d + ':' + fmt(q);
      }).join(' · ') + '</div>';
    }).join('') + (low.length ? '<div class="small red" style="margin-top:6px">' + t('toBuy') + ' : ' + esc(low.join(', ')) + '</div>' : '') + '</div>';
    if (!closed) h += '<button class="btn primary block huge" data-a="closeDay">' + t('closeDayBtn') + '</button>';
    else h += '<div class="row"><button class="btn primary grow" data-a="shareSummary">' + t('shareSummary') + '</button><button class="btn grow" data-a="exportJson">' + t('download') + '</button></div>' +
      '<button class="btn danger block" style="margin-top:8px" data-a="reopenDay">' + t('reopen') + '</button>';
    return h;
  }
  function summaryText(day) {
    var s = Calc.daySummary(day, D, S), L2 = [t('cloture') + ' ' + dmy(day)];
    Object.keys(s.sales.perOp).forEach(function (k) {
      var x = s.sales.perOp[k]; if (!x.cards) return;
      var dd = x.denoms, ks = Object.keys(dd).filter(function (d) { return dd[d] > 0; }).sort(function (a, b) { return a - b; });
      L2.push(op(k).name + ' : ' + x.cards + ' ' + t('cards') + ' (' + ks.map(function (d) { return d + '×' + dd[d]; }).join(', ') + ') = ' + dh(x.amount));
    });
    L2.push(t('sales') + ' : ' + dh(s.sales.total) + ' (' + s.salesCount + ')');
    L2.push(t('cashSales') + ' ' + dh(s.cashFromSales));
    L2.push(t('debtsCollected') + ' ' + dh(s.debtsCollected));
    L2.push(t('expenses') + ' ' + dh(s.expensesTotal));
    L2.push(t('expected') + ' ' + dh(s.expected));
    if (s.counted !== null) L2.push(t('counted').split(' (')[0] + ' : ' + dh(s.counted) + ' · ' + t('gap') + ' ' + dh(s.gap));
    L2.push(t('newCredit') + ' : ' + dh(s.newCredit) + ' · ' + t('totalDebt') + ' : ' + dh(s.totalDebt));
    if (s.profit !== null) L2.push(t('netProfit') + ' : ' + dh(s.netProfit));
    return L2.join('\n');
  }
  async function setDayField(day, field, value) {
    var rec = Object.assign({ day: day }, dayRec(day) || {});
    rec[field] = Calc.num(value);
    await DB.put('days', rec);
  }

  /* ================= PLUS / RAPPORTS / RÉGLAGES ================= */
  function renderPlus() {
    return '<h2>' + t('plus') + '</h2>' + [['journal', 'journal'], ['rapports', 'day'], ['reglages', 'settings']].map(function (x) {
      return '<button class="btn block huge" style="margin-bottom:8px;text-align:start" data-a="tab" data-t="' + x[0] + '">' + icon(x[1]) + ' ' + t(x[0]) + '</button>';
    }).join('') + '<div class="card"><h3>' + t('backup') + '</h3><p class="small muted">' + t('lastBackup') + (S.lastBackup ? dm(S.lastBackup) : t('never')) + '</p>' +
      '<div class="row"><button class="btn primary grow" data-a="exportJson">' + t('download') + '</button>' + (navigator.canShare ? '<button class="btn grow" data-a="shareJson">' + t('share') + '</button>' : '') + '</div></div>';
  }
  function renderRapports() {
    var to = st.repTo || today(), from = st.repFrom || addDays(to, -6);
    var sales = D.sales.filter(function (s) { return s.day >= from && s.day <= to && s.status !== 'cancelled'; });
    var pays = D.payments.filter(function (p) { return p.day >= from && p.day <= to && !p.cancelled; });
    var exps = D.expenses.filter(function (e) { return e.day >= from && e.day <= to && !e.cancelled; });
    var agg = Calc.aggregateSales(sales, S);
    var payT = pays.reduce(function (a, p) { return a + p.amount; }, 0), expT = exps.reduce(function (a, e) { return a + e.amount; }, 0);
    var h = '<button class="btn sm" data-a="tab" data-t="plus">‹ ' + t('plus') + '</button><h2>' + t('rapports') + '</h2>';
    var td = today(), m0 = td.slice(0, 8) + '01', pm = addDays(m0, -1);
    h += '<div class="chips">' + [[td, td, 'today'], [addDays(td, -6), td, 'd7'], [m0, td, 'thisMonth'], [pm.slice(0, 8) + '01', pm, 'lastMonth']].map(function (x) {
      return '<button class="chip ' + (from === x[0] && to === x[1] ? 'on' : '') + '" data-a="repPreset" data-f="' + x[0] + '" data-t2="' + x[1] + '">' + t(x[2]) + '</button>';
    }).join('') + '</div><div class="row nowrap"><div class="grow"><label class="f">' + t('from') + '</label><input type="date" data-c="repFrom" value="' + from + '"></div>' +
      '<div class="grow"><label class="f">' + t('to') + '</label><input type="date" data-c="repTo" value="' + to + '"></div></div>';
    h += '<div class="card" style="margin-top:8px"><div class="kv"><span>' + t('sales') + ' (' + agg.count + ')</span><b>' + dh(agg.total) + '</b></div>' +
      '<div class="kv"><span>' + t('face') + '</span><span>' + dh(agg.face) + '</span></div><div class="kv"><span>' + t('discount') + '</span><span>' + dh(agg.discount) + '</span></div>' +
      '<div class="kv"><span>' + t('newCredit') + '</span><span class="red">' + dh(agg.credit) + '</span></div><div class="kv"><span>' + t('debtsCollected').replace('+ ', '') + '</span><span class="green">' + dh(payT) + '</span></div>' +
      '<div class="kv"><span>' + t('expensesT') + '</span><span>' + dh(expT) + '</span></div>' +
      (agg.profit === null ? '<p class="small amber">' + t('profitMissing') + '</p>' : '<div class="kv total"><span>' + t('netProfit') + '</span><span class="green">' + dh(agg.profit - expT) + '</span></div>') + '</div>';
    h += '<div class="card"><h3>' + icon('sale') + ' ' + t('denomsSold') + '</h3>' + gridHtml(sales) + '</div>';
    h += '<div class="card"><h3>' + t('salesByOp') + '</h3><table class="t"><tr><th></th><th>' + t('cards') + '</th><th>' + t('face') + '</th><th>' + t('cashIn') + '</th><th>' + t('profit') + '</th></tr>' +
      Object.keys(agg.perOp).filter(function (k) { return agg.perOp[k].cards; }).map(function (k) {
        var x = agg.perOp[k];
        return '<tr><td>' + esc(op(k).name) + '</td><td>' + x.cards + '</td><td>' + fmt(x.face) + '</td><td>' + fmt(x.amount) + '</td><td>' + (x.profit === null ? '—' : fmt(x.profit)) + '</td></tr>';
      }).join('') + '</table></div>';
    var byC = {};
    sales.forEach(function (s) { var k = s.clientId || '_'; byC[k] = byC[k] || { n: 0, total: 0 }; byC[k].n++; byC[k].total += s.total; });
    var bals = Calc.allBalances(D);
    h += '<div class="card"><h3>' + t('topClients') + '</h3><table class="t"><tr><th>' + t('name') + '</th><th>' + t('count') + '</th><th>' + t('sales') + '</th><th>' + t('balance') + '</th></tr>' +
      Object.keys(byC).sort(function (a, b) { return byC[b].total - byC[a].total; }).slice(0, 15).map(function (k) {
        var c = client(k);
        return '<tr ' + (c ? 'data-a="openClient" data-id="' + k + '"' : '') + '><td>' + esc(c ? c.name : t('walkIn')) + '</td><td>' + byC[k].n + '</td><td>' + fmt(byC[k].total) + '</td><td class="' + (bals[k] > 0 ? 'red' : '') + '">' + (c ? fmt(bals[k]) : '') + '</td></tr>';
      }).join('') + '</table></div>';
    var days = {};
    sales.forEach(function (s) { days[s.day] = days[s.day] || []; days[s.day].push(s); });
    h += '<div class="card"><h3>' + t('perDay') + '</h3><table class="t"><tr><th>' + t('date') + '</th><th>' + t('count') + '</th><th>' + t('sales') + '</th><th>' + t('profit') + '</th></tr>' +
      Object.keys(days).sort().reverse().map(function (d) {
        var a = Calc.aggregateSales(days[d], S);
        return '<tr><td>' + dmy(d) + (isClosed(d) ? ' ' + icon('lock', 'sm') : '') + '</td><td>' + a.count + '</td><td>' + fmt(a.total) + '</td><td>' + (a.profit === null ? '—' : fmt(a.profit)) + '</td></tr>';
      }).join('') + '</table></div>';
    return h;
  }
  function renderReglages() {
    var h = '<button class="btn sm" data-a="tab" data-t="plus">‹ ' + t('plus') + '</button><h2>' + t('reglages') + '</h2>';
    h += '<div class="card"><h3>' + t('language') + '</h3><div class="chips"><button class="chip ' + (S.lang === 'fr' ? 'on' : '') + '" data-a="lang" data-v="fr">Français</button>' +
      '<button class="chip ' + (S.lang === 'ar' ? 'on' : '') + '" data-a="lang" data-v="ar">العربية</button></div></div>';
    h += '<div class="card"><h3>' + t('operators') + '</h3>' + S.operators.map(function (o) {
      return '<div style="border-inline-start:5px solid ' + o.color + ';padding-inline-start:8px;margin-bottom:12px">' +
        '<div class="row nowrap"><input class="grow" id="opName_' + o.id + '" value="' + esc(o.name) + '"><input type="color" id="opColor_' + o.id + '" value="' + o.color + '" style="width:52px;padding:2px">' +
        '<label class="check"><input type="checkbox" id="opActive_' + o.id + '" ' + (o.active ? 'checked' : '') + '>' + t('active_') + '</label></div>' +
        '<div class="row nowrap"><div class="grow"><label class="f">' + t('defaultPct') + '</label><input id="opPct_' + o.id + '" inputmode="decimal" value="' + o.defaultPct + '"></div>' +
        '<div class="grow"><label class="f">' + t('buyPct') + '</label><input id="opBuy_' + o.id + '" inputmode="decimal" value="' + (o.buyPct != null ? o.buyPct : '') + '"></div></div>' +
        '<label class="f">' + t('denoms') + '</label><input id="opDen_' + o.id + '" inputmode="decimal" value="' + o.denoms.join(', ') + '"></div>';
    }).join('') +
      '<label class="f">' + t('rounding') + '</label><select id="setRound">' + [[0, t('noRounding')], [0.5, '0,5 DH'], [1, '1 DH'], [5, '5 DH']].map(function (x) {
        return '<option value="' + x[0] + '" ' + (+S.rounding === x[0] ? 'selected' : '') + '>' + x[1] + '</option>';
      }).join('') + '</select>' +
      '<button class="btn primary block" style="margin-top:12px" data-a="saveSettings">' + t('save') + '</button></div>';
    h += '<div class="card"><h3>' + t('pin') + '</h3><div class="row"><button class="btn grow" data-a="setPin">' + t('setPin') + '</button>' +
      (S.pinHash ? '<button class="btn danger grow" data-a="removePin">' + t('removePin') + '</button>' : '') + '</div></div>';
    h += '<div class="card"><h3>' + t('backup') + '</h3><p class="small muted">' + t('lastBackup') + (S.lastBackup ? dm(S.lastBackup) : t('never')) + '</p>' +
      '<div class="row"><button class="btn primary grow" data-a="exportJson">' + t('download') + '</button>' + (navigator.canShare ? '<button class="btn grow" data-a="shareJson">' + t('share') + '</button>' : '') + '</div>' +
      '<button class="btn block" style="margin-top:8px" data-a="exportCsv">' + t('exportCsv') + '</button>' +
      '<label class="btn block" style="margin-top:8px;text-align:center">' + t('restore') + '<input type="file" accept="application/json,.json" data-c="restoreFile" style="display:none"></label>' +
      '<p class="small muted" id="persistInfo"></p></div>';
    h += '<div class="card" id="cloudCard"><h3>' + icon('cloud') + ' ' + t('cloudTitle') + '</h3><p class="small muted">' + t('cloudHelp') + '</p>' +
      '<label class="f">URL (…/exec)</label><input id="cloudUrl" value="' + esc(S.cloudUrl || '') + '" placeholder="https://script.google.com/macros/s/…/exec">' +
      '<label class="f">' + t('cloudKey') + '</label><input id="cloudKey" type="password" value="' + esc(S.cloudKey || '') + '">' +
      '<div class="row" style="margin-top:8px"><button class="btn grow" data-a="cloudTest">' + t('cloudTest') + '</button><button class="btn primary grow" data-a="cloudSend">' + t('cloudSend') + '</button></div>' +
      '<button class="btn block" style="margin-top:8px" data-a="cloudRestore">' + t('cloudRestore') + '</button>' +
      '<p class="small ' + (S.cloudErr ? 'red' : 'muted') + '">' + (S.cloudErr ? icon('alert', 'sm') + ' ' + esc(S.cloudErr) : t('cloudLast') + (S.lastCloud ? dm(S.lastCloud) : t('never'))) + '</p>' +
      '<a class="small" href="https://github.com/zbobo2/recharge-gestion/blob/main/google/SETUP.md" target="_blank">' + t('cloudGuide') + '</a></div>';
    h += '<div class="card" style="border:1px solid var(--red-bg)"><h3 class="red">' + icon('trash') + ' ' + t('resetTitle') + '</h3><p class="small muted">' + t('resetHelp') + '</p>' +
      '<button class="btn danger block" data-a="resetData">' + t('resetBtn') + '</button></div>';
    h += '<p class="small muted center">' + t('version') + ' ' + VERSION + '</p>';
    setTimeout(function () {
      if (navigator.storage && navigator.storage.persisted) navigator.storage.persisted().then(function (p) { var el = $('#persistInfo'); if (el) el.textContent = p ? t('persistOn') : t('persistOff'); });
    }, 0);
    return h;
  }

  /* backups */
  /* ---------- Google backup ---------- */
  var cloud = { timer: null, busy: false, dirty: localStorage.getItem('rg-dirty') === '1' };
  function cloudOn() { return !!(S && S.cloudUrl && S.cloudKey); }
  function markDirty() { cloud.dirty = true; try { localStorage.setItem('rg-dirty', '1'); } catch (e) {} scheduleCloud(45000); renderFrame(); }
  function scheduleCloud(ms) { if (!cloudOn()) return; clearTimeout(cloud.timer); cloud.timer = setTimeout(function () { cloudPush(false); }, ms); }
  async function cloudCall(payload, url, key) {
    var r = await fetch(url || S.cloudUrl, { method: 'POST', body: JSON.stringify(Object.assign({ key: key || S.cloudKey }, payload)) });
    var j = await r.json();
    if (!j.ok) throw new Error(j.error || 'erreur');
    return j;
  }
  async function cloudPush(manual, tag) {
    if (!cloudOn()) return false;
    if (cloud.busy) { if (!tag) return false; while (cloud.busy) await new Promise(function (r) { setTimeout(r, 300); }); }
    if (!navigator.onLine) { if (manual) toast(t('offline')); scheduleCloud(5 * 60000); return false; }
    cloud.busy = true; renderFrame();
    try {
      await cloudCall({ action: 'backup', tag: tag || '', data: DB.dump(), tables: sheetTables() });
      cloud.dirty = false; try { localStorage.removeItem('rg-dirty'); } catch (e) {}
      S.lastCloud = nowIso(); S.cloudErr = ''; await saveSettings();
      if (manual) toast(t('cloudOk'));
      return true;
    } catch (e) {
      S.cloudErr = String(e.message || e); await saveSettings(); scheduleCloud(5 * 60000);
      if (manual) toast(t('cloudFail'));
      return false;
    } finally { cloud.busy = false; renderFrame(); if (st.tab === 'reglages' && manual) render(); }
  }
  /** Readable tabs for the Google Sheet (rewritten at every sync). */
  function sheetTables() {
    var bals = Calc.allBalances(D), stock = Calc.stockLevels(D.moves, D.sales);
    var ventes = [['Date', 'Heure', 'Client', 'Opérateur', 'Carte', 'Qté', 'Facial', 'Remise %', 'Montant ligne', 'Total vente', 'Payé', 'Crédit', 'Statut', 'Note', 'ID vente']];
    D.sales.slice().sort(function (a, b) { return a.date.localeCompare(b.date); }).forEach(function (s) {
      s.lines.filter(function (l) { return l.qty > 0; }).forEach(function (l) {
        var pct = s.pcts[l.op] || 0;
        ventes.push([s.day, hm(s.date), s.clientName || t('walkIn'), op(l.op).name, l.denom, l.qty, l.qty * l.denom, pct, Calc.r2(l.qty * l.denom * (1 - pct / 100)), s.total, s.paid, s.credit, s.status, s.note || '', s.id]);
      });
    });
    var pays = [['Date', 'Heure', 'Client', 'Montant', 'Note', 'Statut', 'Avec vente']];
    D.payments.slice().sort(function (a, b) { return a.date.localeCompare(b.date); }).forEach(function (p) {
      var c = client(p.clientId); pays.push([p.day, hm(p.date), c ? c.name : '', p.amount, p.note || '', p.cancelled ? 'annulé' : 'ok', p.saleId ? 'oui' : '']);
    });
    var cl = [['Nom', 'Téléphone', 'Magasin', 'Quartier'].concat(S.operators.map(function (o) { return '% ' + o.name; })).concat(['Solde dû', 'Limite crédit', 'Dernière visite', 'Archivé', 'Note'])];
    D.clients.slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).forEach(function (c) {
      cl.push([c.name, c.phone || '', c.shop || '', c.area || ''].concat(S.operators.map(function (o) { return c.pct && c.pct[o.id] != null ? c.pct[o.id] : ''; }))
        .concat([bals[c.id] || 0, c.creditLimit || '', c.lastVisit ? c.lastVisit.slice(0, 10) : '', c.archived ? 'oui' : '', c.note || '']));
    });
    var stk = [['Opérateur', 'Carte', 'Quantité', 'Valeur faciale']];
    Object.keys(stock).sort().forEach(function (k) { var p = k.split('|'); stk.push([op(p[0]).name, +p[1], stock[k], stock[k] * +p[1]]); });
    var days = {};
    D.sales.forEach(function (s) { days[s.day] = 1; }); D.days.forEach(function (d) { days[d.day] = 1; });
    var jr = [['Date', 'Fond de caisse', 'Ventes', 'Ventes encaissées', 'Dettes encaissées', 'Dépenses', 'Caisse attendue', 'Caisse comptée', 'Écart', 'Nouveau crédit', 'Bénéfice net', 'Clôturée']];
    var cpj = [['Date', 'Opérateur', 'Carte', 'Qté', 'Facial', 'Montant']];
    Object.keys(days).sort().forEach(function (d) {
      var x = Calc.daySummary(d, D, S), r = dayRec(d) || {};
      jr.push([d, x.opening, x.sales.total, x.cashFromSales, x.debtsCollected, x.expensesTotal, x.expected, x.counted == null ? '' : x.counted, x.gap == null ? '' : x.gap, x.newCredit, x.netProfit == null ? '' : x.netProfit, r.closed ? 'oui' : '']);
      var g = Calc.denomGrid(D.sales.filter(function (s) { return s.day === d; }), S);
      g.ops.forEach(function (k) { g.denoms.forEach(function (dn) { var c = g.cell[k] && g.cell[k][dn]; if (c && c.qty) cpj.push([d, op(k).name, dn, c.qty, c.face, c.amount]); }); });
    });
    return { 'Ventes': ventes, 'Paiements': pays, 'Clients': cl, 'Stock': stk, 'Journées': jr, 'Cartes par jour': cpj };
  }

  function backupBlob() { return new Blob([JSON.stringify(DB.dump())], { type: 'application/json' }); }
  function backupName() { return 'recharge-sauvegarde-' + today() + '-' + hm(nowIso()).replace(':', '') + '.json'; }
  function download(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
  async function markBackup() { S.lastBackup = nowIso(); await saveSettings(); renderFrame(); }
  async function exportJson() { download(backupBlob(), backupName()); await markBackup(); toast(t('exportOk')); }
  async function shareJson() {
    var f = new File([backupBlob()], backupName(), { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: backupName() }); await markBackup(); } catch (e) {} }
    else exportJson();
  }
  function exportCsv() {
    var rows = [['date', 'heure', 'client', 'operateur', 'carte', 'qte', 'facial', 'remise_pct', 'total_vente', 'paye', 'credit', 'statut', 'vente_id']];
    D.sales.slice().sort(function (a, b) { return a.date.localeCompare(b.date); }).forEach(function (s) {
      s.lines.filter(function (l) { return l.qty > 0; }).forEach(function (l) {
        rows.push([s.day, hm(s.date), s.clientName || '', op(l.op).name, l.denom, l.qty, l.qty * l.denom, s.pcts[l.op], s.total, s.paid, s.credit, s.status, s.id]);
      });
    });
    var csv = '﻿' + rows.map(function (r) { return r.map(function (v) { v = String(v == null ? '' : v); return /[";\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(';'); }).join('\n');
    download(new Blob([csv], { type: 'text/csv' }), 'recharge-ventes-' + today() + '.csv');
  }

  /* ================= EVENTS ================= */
  var A = {
    tab: function (ds) { st.tab = ds.t; if (ds.t === 'vente' || ds.t === 'cloture') { st.closeDay = null; } render(); window.scrollTo(0, 0); },
    modalBg: function (ds, el, e) { if (e.target === el) closeModal(); },
    closeModal: function () { closeModal(); },
    askPick: function (ds) { var r = ask._res; ask._res = null; closeModal(); if (r) r(ask._vals[+ds.i]); },
    goBackup: function () { st.tab = 'plus'; render(); },
    // vente
    pickClient: function () { pickClientModal(); },
    pickSet: function (ds) { setDraftClient(ds.id); closeModal(); st.tab = 'vente'; render(); },
    opTab: function (ds) { st.draft.op = ds.op; saveDraft(); render(); },
    qty: function (ds) {
      var q = Math.max(0, (+st.draft.qty[ds.k] || 0) + (+ds.d));
      if (q) st.draft.qty[ds.k] = q; else delete st.draft.qty[ds.k];
      saveDraft(); render();
    },
    pctStep: function (ds) {
      var o = st.draft.op, cur = draftPcts().pcts[o];
      st.draft.pctOv[o] = Math.max(0, Calc.r2(cur + (+ds.d))); saveDraft(); render();
    },
    pctReset: function () { delete st.draft.pctOv[st.draft.op]; saveDraft(); render(); },
    pctSaveClient: async function () {
      var c = client(st.draft.clientId), o = st.draft.op; if (!c) return;
      var c2 = Object.assign({}, c, { pct: Object.assign({}, c.pct || {}) }); c2.pct[o] = st.draft.pctOv[o];
      await DB.put('clients', c2); delete st.draft.pctOv[o]; saveDraft(); render(); toast(t('pctSaved'));
    },
    clearDraft: function () { var keep = st.draft.calc; st.draft = emptyDraft(); st.draft.calc = keep; saveDraft(); render(); },
    payAll: function () { var r = Calc.computeSale(S, draftItems(), draftPcts().pcts); st.draft.received = String(r.total); saveDraft(); $('#recIn').value = st.draft.received; updateVenteLive(); },
    payNone: function () { st.draft.received = '0'; saveDraft(); $('#recIn').value = '0'; updateVenteLive(); },
    saveSale: function () { saveSale(); },
    shareReceipt: function (ds) { var s = D.sales.filter(function (x) { return x.id === ds.id; })[0]; if (s) { var c = client(s.clientId); shareText(receiptText(s), c && c.phone); } },
    // clients
    newClient: function (ds) { clientForm(null, ds.after); },
    saveClient: function (ds) { saveClient(ds.id); },
    clientSort: function (ds) { st.clientSort = ds.v; render(); },
    openClient: function (ds) { st.clientId = ds.id; st.tab = 'client'; render(); window.scrollTo(0, 0); },
    editClient: function () { clientForm(client(st.clientId)); },
    saleForClient: function () { setDraftClient(st.clientId); st.tab = 'vente'; render(); window.scrollTo(0, 0); },
    waClient: function () { var c = client(st.clientId); shareText('', c.phone); },
    clientFilter: function (ds) { st.clientFilter = ds.v; render(); },
    collect: function () { var c = client(st.clientId); if (isClosed(today())) return toast(t('dayClosed')); collectModal(c); },
    saveCollect: async function () {
      var amt = Calc.num($('#colAmt').value); if (!(amt > 0)) return;
      await DB.put('payments', { id: DB.uid(), date: nowIso(), day: today(), clientId: st.clientId, amount: Calc.r2(amt), note: $('#colNote').value.trim() });
      var c = client(st.clientId); await DB.put('clients', Object.assign({}, c, { lastVisit: nowIso() }));
      closeModal(); toast(t('saved')); render();
    },
    statement: function () { var c = client(st.clientId); shareText(statementText(c), c.phone); },
    saleActions: function (ds) { saleActions(ds.id); },
    cancelSale: async function (ds) { closeModal(); if (await cancelSale(ds.id)) { toast(t('saved')); render(); } },
    editSale: async function (ds) {
      closeModal();
      if (!(await confirmQ(t('editSaleQ')))) return;
      var s = D.sales.filter(function (x) { return x.id === ds.id; })[0];
      if (!(await cancelSale(ds.id, true))) return;
      var dr = emptyDraft(); dr.clientId = s.clientId; dr.note = s.note || '';
      s.lines.forEach(function (l) { if (l.qty > 0) dr.qty[l.op + '|' + l.denom] = l.qty; });
      Object.keys(s.pctSource || {}).forEach(function (k) { if (s.pctSource[k] === 'sale') dr.pctOv[k] = s.pcts[k]; });
      dr.op = s.lines[0] ? s.lines[0].op : dr.op;
      st.draft = dr; saveDraft(); st.tab = 'vente'; render();
    },
    payActions: async function (ds) {
      var p = D.payments.filter(function (x) { return x.id === ds.id; })[0];
      if (!p || p.cancelled || isClosed(p.day)) return;
      if (await confirmQ(t('cancelPayQ') + ' ' + dh(p.amount))) { await DB.put('payments', Object.assign({}, p, { cancelled: true, cancelledAt: nowIso() })); render(); }
    },
    // stock
    purchase: function () { purchaseModal(); },
    purchaseOp: function (ds) { purchaseModal(ds.op); },
    savePurchase: async function (ds) {
      var o = op(ds.op), date = nowIso(), pid = DB.uid(), pairs = [], face = 0;
      document.querySelectorAll('.pq').forEach(function (inp) {
        var q = Calc.num(inp.value); if (!(q > 0)) return;
        face += q * +inp.dataset.d;
        pairs.push(['moves', { id: DB.uid(), date: date, day: today(), op: o.id, denom: +inp.dataset.d, qty: q, type: 'purchase', purchaseId: pid, note: $('#purNote').value.trim() }]);
      });
      if (!pairs.length) return toast(t('emptySale'));
      var paid = Calc.num($('#purPaid').value);
      if (paid !== null) pairs[0][1].paid = paid;
      await DB.putMany(pairs); closeModal(); toast(t('saved') + ' ' + dh(face)); render();
    },
    adjust: function () { adjustModal(); },
    adjustOp: function (ds) { adjustModal(ds.op); },
    saveAdjust: async function (ds) {
      var date = nowIso(), note = $('#adjNote').value.trim(), pairs = [];
      document.querySelectorAll('.cq').forEach(function (inp) {
        var c = Calc.num(inp.value); if (c === null || c < 0) return;
        var diff = c - Calc.num(inp.dataset.have);
        if (diff) pairs.push(['moves', { id: DB.uid(), date: date, day: today(), op: ds.op, denom: +inp.dataset.d, qty: diff, type: 'adjust', note: note || t('counted') }]);
      });
      if (!pairs.length) { closeModal(); return toast(t('noDiff')); }
      await DB.putMany(pairs); closeModal(); toast(t('saved') + ' (' + pairs.length + ')'); render();
    },

    // clôture
    addExpense: function () {
      modal('<h3>' + t('addExpense') + '</h3><label class="f">' + t('label') + '</label><input id="exLabel"><label class="f">' + t('amount') + '</label><input id="exAmt" inputmode="decimal">' +
        '<div class="row" style="margin-top:12px"><button class="btn grow" data-a="closeModal">' + t('cancel') + '</button><button class="btn primary grow" data-a="saveExpense">' + t('save') + '</button></div>');
    },
    saveExpense: async function () {
      var a = Calc.num($('#exAmt').value); if (!(a > 0)) return;
      await DB.put('expenses', { id: DB.uid(), date: nowIso(), day: st.closeDay || today(), label: $('#exLabel').value.trim() || '—', amount: Calc.r2(a) });
      closeModal(); render();
    },
    delExpense: async function (ds) {
      var e = D.expenses.filter(function (x) { return x.id === ds.id; })[0];
      if (e && await confirmQ(t('cancel') + ' ' + e.label + ' ' + dh(e.amount) + ' ?')) { await DB.put('expenses', Object.assign({}, e, { cancelled: true })); render(); }
    },
    useLastCount: async function (ds) { await setDayField(st.closeDay || today(), 'openingCash', ds.v); render(); },
    closeDay: async function () {
      var day = st.closeDay || today(), rec = dayRec(day) || {};
      if (rec.countedCash == null && !(await confirmQ(t('closeNoCount')))) return;
      var s = Calc.daySummary(day, D, S);
      await DB.put('days', Object.assign({ day: day }, rec, { closed: true, closedAt: nowIso(), summary: s }));
      render();
      if (cloudOn()) cloudPush(true);
      else { try { download(backupBlob(), backupName()); await markBackup(); } catch (e) {} }
      shareText(summaryText(day));
    },
    shareSummary: function () { shareText(summaryText(st.closeDay || today())); },
    reopenDay: async function () {
      var day = st.closeDay || today();
      if (await confirmQ(t('reopenQ'))) { await DB.put('days', Object.assign({}, dayRec(day), { closed: false, reopenedAt: nowIso() })); render(); }
    },
    // rapports / réglages
    goCloud: function () { st.tab = 'reglages'; render(); setTimeout(function () { var c = $('#cloudCard'); if (c) c.scrollIntoView(); }, 0); },
    cloudTest: async function () {
      var url = $('#cloudUrl').value.trim(), key = $('#cloudKey').value.trim();
      if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(url)) return toast(t('cloudBadUrl'));
      try { await cloudCall({ action: 'ping' }, url, key); S.cloudUrl = url; S.cloudKey = key; S.cloudErr = ''; await saveSettings(); toast( t('cloudConn')); render(); }
      catch (e) { toast(t('cloudFail') + ' : ' + (e.message || e)); }
    },
    cloudSend: async function () {
      var url = $('#cloudUrl').value.trim(), key = $('#cloudKey').value.trim();
      if (url !== S.cloudUrl || key !== S.cloudKey) { S.cloudUrl = url; S.cloudKey = key; await saveSettings(); }
      if (!cloudOn()) return toast(t('cloudBadUrl'));
      await cloudPush(true);
    },
    cloudRestore: async function () {
      if (!cloudOn()) return toast(t('cloudBadUrl'));
      try {
        var j = await cloudCall({ action: 'latest' });
        if (!j.data) return toast(t('noData'));
        if (!(await confirmQ(t('restoreQ') + ' (' + j.file + ')'))) return;
        var keep = { cloudUrl: S.cloudUrl, cloudKey: S.cloudKey };
        await DB.restore(j.data);
        S = D.meta.filter(function (m) { return m.id === 'settings'; })[0] || JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
        Object.assign(S, keep, { cloudErr: '' }); S.lowStock = S.lowStock || {}; await saveSettings();
        st.draft = emptyDraft(); saveDraft(); toast(t('restoreDone')); render();
      } catch (e) { toast(t('cloudFail') + ' : ' + (e.message || e)); }
    },
    resetData: async function () {
      var v = await ask(t('resetQ'), [{ label: t('resetOps'), value: 'ops', cls: 'danger' }, { label: t('resetAll'), value: 'all', cls: 'danger' }, { label: t('cancel'), value: null }]);
      if (!v) return;
      if (!(await confirmQ(t('resetSure')))) return;
      download(backupBlob(), backupName().replace('.json', '-avant-effacement.json'));
      if (cloudOn()) await cloudPush(false, 'avant-effacement');
      var list = ['sales', 'payments', 'moves', 'expenses', 'days'];
      if (v === 'all') list.push('clients');
      await DB.clearStores(list);
      st.draft = emptyDraft(); saveDraft(); st.tab = 'vente'; toast(t('resetDone')); render();
    },
    shareDetail: function () { shareText(detailText(st.closeDay || today())); },
    gridMode: function (ds) { st.gridMode = ds.v; render(); },
    repPreset: function (ds) { st.repFrom = ds.f; st.repTo = ds.t2; render(); },
    lang: async function (ds) { S.lang = ds.v; await saveSettings(); render(); },
    saveSettings: async function () {
      S.operators = S.operators.map(function (o) {
        var dens = $('#opDen_' + o.id).value.split(/[,;\s]+/).map(Calc.num).filter(function (x) { return x > 0; });
        dens = dens.filter(function (x, i) { return dens.indexOf(x) === i; }).sort(function (a, b) { return a - b; });
        return Object.assign({}, o, { name: $('#opName_' + o.id).value.trim() || o.name, color: $('#opColor_' + o.id).value, active: $('#opActive_' + o.id).checked,
          defaultPct: Calc.num($('#opPct_' + o.id).value) || 0, buyPct: Calc.num($('#opBuy_' + o.id).value), denoms: dens.length ? dens : o.denoms });
      });
      S.rounding = +$('#setRound').value;
      await saveSettings(); toast(t('settingsSaved')); render();
    },
    setPin: function () {
      modal('<h3>' + t('pin') + '</h3><label class="f">' + t('pinPrompt') + '</label><input id="pinNew" type="password" inputmode="numeric">' +
        '<div class="row" style="margin-top:12px"><button class="btn grow" data-a="closeModal">' + t('cancel') + '</button><button class="btn primary grow" data-a="savePin">' + t('save') + '</button></div>');
    },
    savePin: async function () { var v = $('#pinNew').value.trim(); if (v.length < 4) return toast(t('pinPrompt')); S.pinHash = await sha(v); await saveSettings(); closeModal(); render(); },
    removePin: async function () { if (await confirmQ(t('removePin') + ' ?')) { S.pinHash = ''; await saveSettings(); render(); } },
    exportJson: function () { exportJson(); },
    shareJson: function () { shareJson(); },
    exportCsv: function () { exportCsv(); }
  };

  var C = { // change events
    calcMode: function (el) { st.draft.calc = el.checked; saveDraft(); $('#paybox').style.display = el.checked ? 'none' : ''; },
    applyDebt: function (el) { st.draft.applyDebt = el.checked; saveDraft(); updateVenteLive(); },
    showArchived: function (el) { st.showArchived = el.checked; render(); },
    journalDay: function (el) { st.journalDay = el.value || today(); render(); },
    closeDay: function (el) { st.closeDay = el.value || today(); render(); },
    openingCash: async function (el) { await setDayField(st.closeDay || today(), 'openingCash', el.value); render(); },
    countedCash: async function (el) { await setDayField(st.closeDay || today(), 'countedCash', el.value); render(); },
    lowStock: async function (el) { var v = Calc.num(el.value); if (v === null) delete S.lowStock[el.dataset.k]; else S.lowStock[el.dataset.k] = v; await saveSettings(); render(); },
    adjOp: function () { fillAdjDen(); },
    repFrom: function (el) { st.repFrom = el.value; render(); },
    repTo: function (el) { st.repTo = el.value; render(); },
    restoreFile: async function (el) {
      var f = el.files[0]; if (!f) return;
      try {
        var data = JSON.parse(await f.text());
        if (!(await confirmQ(t('restoreQ')))) return;
        await DB.restore(data);
        S = D.meta.filter(function (m) { return m.id === 'settings'; })[0] || JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
        st.draft = emptyDraft(); saveDraft(); toast(t('restoreDone')); render();
      } catch (e) { toast(e.message || 'Erreur'); }
    }
  };

  var I = { // input events (typing — no full re-render, keeps focus)
    qty: function (el) {
      var q = Math.max(0, Math.floor(Calc.num(el.value) || 0));
      if (q) st.draft.qty[el.dataset.k] = q; else delete st.draft.qty[el.dataset.k];
      el.closest('.drow').classList.toggle('has', q > 0);
      var tab = document.querySelector('.optab[data-op="' + st.draft.op + '"]'), n = draftItems().filter(function (i) { return i.op === st.draft.op; }).reduce(function (a, i) { return a + i.qty; }, 0);
      if (tab) { var cnt = tab.querySelector('.cnt'); if (!cnt && n) { cnt = document.createElement('span'); cnt.className = 'cnt'; tab.appendChild(cnt); } if (cnt) { cnt.textContent = n; cnt.style.display = n ? '' : 'none'; } }
      saveDraft(); updateVenteLive();
    },
    pct: function (el) {
      var v = Calc.num(el.value); if (v === null) return;
      st.draft.pctOv[st.draft.op] = v; saveDraft(); updateVenteLive();
      var o = op(st.draft.op), b = $('#pctBadge');
      el.closest('.pctrow').classList.add('mod'); b.className = 'badge amber'; b.textContent = t('src_sale');
      $('#pctMod').style.display = 'contents';
      $('#pctLoss').style.display = o.buyPct != null && v > o.buyPct ? 'inline' : 'none';
    },
    received: function (el) { st.draft.received = el.value.trim(); saveDraft(); updateVenteLive(); },
    note: function (el) { st.draft.note = el.value; saveDraft(); },
    pickSearch: function (el) { renderPickList(el.value.trim()); },
    clientSearch: function (el) { st.clientSearch = el.value.trim(); $('#clientList').innerHTML = clientListHtml(); },
    purchaseQty: function () {
      var face = 0; document.querySelectorAll('.pq').forEach(function (i) { face += (Calc.num(i.value) || 0) * +i.dataset.d; });
      $('#purFace').textContent = dh(face);
      var o = op($('[data-a="savePurchase"]').dataset.op), b = Calc.num(o.buyPct);
      if (b !== null) $('#purPaid').placeholder = fmt(face * (1 - b / 100));
    }
  };

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-a]'); if (!el) return;
    var f = A[el.dataset.a]; if (f) f(el.dataset, el, e);
  });
  document.addEventListener('change', function (e) { var el = e.target; if (el.dataset && el.dataset.c && C[el.dataset.c]) C[el.dataset.c](el); });
  document.addEventListener('input', function (e) { var el = e.target; if (el.dataset && el.dataset.i && I[el.dataset.i]) I[el.dataset.i](el); });

  /* ================= START ================= */
  function lockScreen() {
    return new Promise(function (res) {
      var div = document.createElement('div'); div.className = 'lock';
      div.innerHTML = '<div>' + icon('lock', 'lg') + '</div><div>' + t('app') + '</div><input type="password" inputmode="numeric" id="lockIn" autofocus>';
      document.body.appendChild(div);
      var inp = div.querySelector('input');
      inp.addEventListener('input', async function () {
        if (inp.value.length >= 4 && (await sha(inp.value)) === S.pinHash) { div.remove(); res(); }
      });
      inp.focus();
    });
  }

  async function start() {
    try { await DB.load(); } catch (e) { $('#main').innerHTML = '<p class="red">Stockage indisponible : ' + esc(e.message) + '</p>'; return; }
    S = D.meta.filter(function (m) { return m.id === 'settings'; })[0];
    if (!S) { S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS)); await saveSettings(); }
    S.lowStock = S.lowStock || {};
    st.draft = loadDraft();
    if (S.pinHash) await lockScreen();
    render();
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    DB.onChange = function (stores) { if (stores.length === 1 && stores[0] === 'meta') return; markDirty(); };
    window.addEventListener('online', function () { if (cloud.dirty) scheduleCloud(3000); });
    if (cloud.dirty) scheduleCloud(5000);
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () {});
  }
  start();
})();
