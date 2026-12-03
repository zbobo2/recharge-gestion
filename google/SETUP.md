# النسخة الاحتياطية ف Google (مرة وحدة، 10 دقايق)

كل بيعة كتطلع بوحدها (ملي يكون الإنترنت) لـ Google Sheet + ملف ف Google Drive.
إلا ضاع التيليفون: كتنصب التطبيق ف تيليفون جديد ← Réglages ← "Récupérer depuis Google".

دير هادشي من البيسي، بحساب Google ديال صاحب الخدمة:

1. حل https://sheets.new ← سمّي الملف `Recharge Gestion`.
2. Extensions ← Apps Script.
3. مسح كلشي ف `Code.gs` ولصق المحتوى ديال الملف `google/Code.gs` (من GitHub).  ← Enregistrer 💾
4. فوق، اختار الدالة `setup` ← Exécuter. Google غادي يطلب الإذن ← Autoriser
   (إلا بان "Google n'a pas validé cette application": Paramètres avancés ← Accéder à … ← Autoriser).
5. حل "Journal d'exécution": كاين سطر `CLE A COPIER DANS L'APPLI : xxxxx` ← نسخ الكلمة.
6. Déployer ← Nouveau déploiement ← النوع: **Application Web**
   - Exécuter en tant que: **Moi**
   - Qui a accès: **Tout le monde**
   ← Déployer ← نسخ **l'URL de l'application Web** (كتسالي بـ `/exec`).
7. ف التطبيق ف التيليفون: Plus ← Réglages ← ☁ Sauvegarde Google:
   لصق URL والكلمة ← "Tester" ← خاص يبان ✔ ← "Envoyer maintenant".

ملاحظات:
- الكلمة (clé) سرية: اللي عندو URL + clé يقدر يقرا المعطيات. ما تصيفطهاش لحتى واحد.
- إلا بدلتي الكود ف Apps Script: Déployer ← Gérer les déploiements ← ✏️ ← Version: Nouvelle ← Déployer (URL كيبقى نفسو).
- الأوراق (Ventes, Paiements, Clients, Stock, Journées, Cartes par jour) كتتكتب من جديد ف كل مزامنة: ما تكتبش فيهم بيدك.
