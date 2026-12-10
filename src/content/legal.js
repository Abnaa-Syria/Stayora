// DRAFT legal text, shown with a "draft" notice. The final wording comes from the team
// (requirements doc, section 5.11, open question). Keep section ids stable: they are link anchors.

export const LEGAL = {
  terms: {
    updated: '2026-12-10',
    sections: [
      {
        id: 'about',
        title: { en: 'About these terms', ar: 'عن هذه الشروط' },
        body: {
          en: ['These terms apply when you use Stayora to search for and book stays. By creating an account or making a booking you agree to them.', 'Stayora connects you with hotels. Your stay is provided by the hotel, which also has its own house rules.'],
          ar: ['تنطبق هذه الشروط عند استخدامك Stayora للبحث عن الإقامات وحجزها. بإنشاء حساب أو إتمام حجز فإنك توافق عليها.', 'تربطك Stayora بالفنادق، ويقدّم الفندق الإقامة نفسها وله قواعده الخاصة.'],
        },
      },
      {
        id: 'account',
        title: { en: 'Your account', ar: 'حسابك' },
        body: {
          en: ['You sign in with a one-time code sent to your email or phone. Keep access to them safe, and tell us if you think someone else used your account.'],
          ar: ['تسجّل الدخول برمز لمرة واحدة يُرسل إلى بريدك أو جوالك. حافظ على أمان الوصول إليهما، وأخبرنا إذا ظننت أن شخصًا آخر استخدم حسابك.'],
        },
      },
      {
        id: 'prices',
        title: { en: 'Prices and payment', ar: 'الأسعار والدفع' },
        body: {
          en: ['Prices are per room per night. Taxes and fees and any member discount are shown before you pay, and the total you confirm is the total you are charged.', 'If you choose to pay at the property, the hotel collects the payment during your stay.'],
          ar: ['الأسعار لكل غرفة في الليلة. تظهر الضرائب والرسوم وأي خصم للأعضاء قبل الدفع، والإجمالي الذي تؤكده هو ما يُخصم منك.', 'إذا اخترت الدفع في الفندق فإن الفندق يحصّل المبلغ أثناء إقامتك.'],
        },
      },
      {
        id: 'cancellation',
        title: { en: 'Changes and cancellation', ar: 'التعديل والإلغاء' },
        body: {
          en: ['Each room shows its cancellation policy before you book. Rooms with free cancellation can be cancelled at no cost until the time shown; after that, one night is charged. Non-refundable rooms are not refunded.'],
          ar: ['تظهر سياسة الإلغاء لكل غرفة قبل الحجز. الغرف ذات الإلغاء المجاني يمكن إلغاؤها دون رسوم حتى الموعد الموضّح، وبعده تُحتسب ليلة واحدة. الغرف غير القابلة للاسترداد لا يُسترد مبلغها.'],
        },
      },
      {
        id: 'add-ons',
        title: { en: 'Extra services', ar: 'الخدمات الإضافية' },
        body: {
          en: ['Transfers, tours and other extras are provided by the hotel or its partners. Times and availability can change, and we will tell you if they do.'],
          ar: ['يقدّم الفندق أو شركاؤه خدمات التوصيل والجولات والإضافات الأخرى. قد تتغير المواعيد والتوفر، وسنبلغك إذا حدث ذلك.'],
        },
      },
      {
        id: 'liability',
        title: { en: 'Our responsibility', ar: 'مسؤوليتنا' },
        body: {
          en: ['We work to keep hotel information accurate, but photos and descriptions come from the hotels. We are not responsible for what happens during a stay that is under the hotel’s control.'],
          ar: ['نحرص على دقة معلومات الفنادق، لكن الصور والأوصاف مصدرها الفنادق. لسنا مسؤولين عمّا يحدث أثناء الإقامة مما يقع تحت سيطرة الفندق.'],
        },
      },
      {
        id: 'contact',
        title: { en: 'Contact', ar: 'التواصل' },
        body: {
          en: ['Questions about these terms? Write to support@stayora.com or use the contact page.'],
          ar: ['لديك أسئلة عن هذه الشروط؟ راسلنا على support@stayora.com أو استخدم صفحة التواصل.'],
        },
      },
    ],
  },
  privacy: {
    updated: '2026-12-10',
    sections: [
      {
        id: 'data',
        title: { en: 'What we collect', ar: 'البيانات التي نجمعها' },
        body: {
          en: ['Your name, email, phone number and, if you add them, your nationality, date of birth and photo. For bookings: dates, guests, special requests and the payment method you used. We never store full card numbers.'],
          ar: ['اسمك وبريدك ورقم جوالك، وإن أضفتها: جنسيتك وتاريخ ميلادك وصورتك. وللحجوزات: التواريخ والضيوف والطلبات الخاصة ووسيلة الدفع المستخدمة. لا نحتفظ أبدًا بأرقام البطاقات كاملة.'],
        },
      },
      {
        id: 'use',
        title: { en: 'How we use it', ar: 'كيف نستخدمها' },
        body: {
          en: ['To make and manage your bookings, send confirmations and codes, answer your messages and, if you agree, send you offers.'],
          ar: ['لإتمام حجوزاتك وإدارتها، وإرسال التأكيدات والرموز، والرد على رسائلك، وإرسال العروض إذا وافقت على ذلك.'],
        },
      },
      {
        id: 'sharing',
        title: { en: 'Who we share it with', ar: 'مع من نشاركها' },
        body: {
          en: ['The hotel you book receives the details it needs for your stay. Payment providers process payments. We do not sell your data.'],
          ar: ['يتلقى الفندق الذي تحجزه البيانات اللازمة لإقامتك، وتعالج شركات الدفع المدفوعات. لا نبيع بياناتك.'],
        },
      },
      {
        id: 'device',
        title: { en: 'Data on your device', ar: 'البيانات على جهازك' },
        body: {
          en: ['We keep your language, currency, favorites and sign-in on your device so the site remembers them.'],
          ar: ['نحفظ لغتك وعملتك ومفضلتك وتسجيل دخولك على جهازك ليتذكرها الموقع.'],
        },
      },
      {
        id: 'rights',
        title: { en: 'Your choices', ar: 'خياراتك' },
        body: {
          en: ['You can update your details or turn off offers from your profile, and delete your account at any time.'],
          ar: ['يمكنك تعديل بياناتك أو إيقاف العروض من ملفك الشخصي، وحذف حسابك في أي وقت.'],
        },
      },
      {
        id: 'retention',
        title: { en: 'How long we keep it', ar: 'مدة الاحتفاظ' },
        body: {
          en: ['We keep booking records as long as the law requires, and delete the rest when you delete your account.'],
          ar: ['نحتفظ بسجلات الحجز للمدة التي يفرضها القانون، ونحذف الباقي عند حذف حسابك.'],
        },
      },
      {
        id: 'contact',
        title: { en: 'Contact', ar: 'التواصل' },
        body: {
          en: ['Questions about your data? Write to support@stayora.com.'],
          ar: ['لديك أسئلة عن بياناتك؟ راسلنا على support@stayora.com.'],
        },
      },
    ],
  },
}
