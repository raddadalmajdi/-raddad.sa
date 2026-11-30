التحقق البنكي من الدفع — Cloud Functions (خطة Blaze)

لا تضع مفتاح sk_ في الموقع أو Git أبداً.

1) من مجلد المشروع:
   cd functions && npm install && cd ..

2) أضف أسرار ميسر (نفس حساب pk_test / pk_live على الموقع):
   firebase functions:secrets:set MOYASAR_SECRET_KEY
   (الصق sk_test_... أو sk_live_... من لوحة ميسر)

3) (اختياري) رمز ويب‌هوك للإشعارات:
   firebase functions:secrets:set MOYASAR_WEBHOOK_SECRET
   سجّل في ميسر عنوان:
   https://us-central1-raddad-sa.cloudfunctions.net/moyasarWebhook
   مع ترويسة: x-raddad-webhook-token: <السر>

4) النشر:
   firebase deploy --only functions,firestore:rules

5) السلوك:
   - pay-success.html يستدعي verifyMoyasarPayment (Callable)
   - السيرفر يجلب العملية من API ميسر ويثبت المبلغ/الخطة
   - يكتب /payments بحالة moyasar_verified (لا يمكن للمتصفح تزويرها)
   - روابط الدفع تُغلق paid من السيرفر فقط

6) Firebase App Check (موصى به لاحقاً):
   فعّله في Console + أضف VITE_RECAPTCHA_SITE_KEY في .env

حتى يُضبط MOYASAR_SECRET_KEY يبقى pk_test على الموقع للتجربة لكن
التسجيل الآمن في Firestore لن يكتمل حتى الخطوة 2–4.