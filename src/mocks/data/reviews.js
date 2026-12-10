// Sample guest reviews for the demo (not real guests). Each hotel shows a rotating subset.
const POOL = [
  {
    name: 'Ahmed S.',
    country: { en: 'Egypt', ar: 'مصر' },
    title: { en: 'Great location, friendly staff', ar: 'موقع ممتاز وموظفون ودودون' },
    text: {
      en: 'Check-in was quick and the room was ready early. Staff gave us good tips for restaurants nearby.',
      ar: 'تسجيل الدخول كان سريعًا والغرفة كانت جاهزة مبكرًا. الموظفون نصحونا بمطاعم قريبة ممتازة.',
    },
  },
  {
    name: 'Laura M.',
    country: { en: 'Germany', ar: 'ألمانيا' },
    title: { en: 'Exactly like the photos', ar: 'تمامًا مثل الصور' },
    text: {
      en: 'Clean, quiet and comfortable beds. Breakfast had plenty of choice and fresh fruit every day.',
      ar: 'نظيف وهادئ والأسرّة مريحة. الإفطار فيه خيارات كثيرة وفاكهة طازجة كل يوم.',
    },
  },
  {
    name: 'Khaled A.',
    country: { en: 'Saudi Arabia', ar: 'السعودية' },
    title: { en: 'Perfect for families', ar: 'مثالي للعائلات' },
    text: {
      en: 'The kids loved the pool and the family room had enough space for all of us. We will come back.',
      ar: 'الأطفال استمتعوا بالمسبح، والغرفة العائلية كانت واسعة بما يكفي لنا جميعًا. سنعود بالتأكيد.',
    },
  },
  {
    name: 'Nour H.',
    country: { en: 'Jordan', ar: 'الأردن' },
    title: { en: 'Good value', ar: 'قيمة جيدة مقابل السعر' },
    text: {
      en: 'Fair price for what you get. The Wi-Fi was a bit slow in the evening, but everything else was fine.',
      ar: 'سعر مناسب مقابل الخدمة. الواي فاي كان بطيئًا قليلًا في المساء، لكن كل شيء آخر كان جيدًا.',
    },
  },
  {
    name: 'James P.',
    country: { en: 'United Kingdom', ar: 'المملكة المتحدة' },
    title: { en: 'Lovely views', ar: 'إطلالات رائعة' },
    text: {
      en: 'We asked for a high floor and got a beautiful view. The airport transfer was on time both ways.',
      ar: 'طلبنا طابقًا مرتفعًا وحصلنا على إطلالة جميلة. التوصيل من المطار وإليه كان في موعده.',
    },
  },
  {
    name: 'Mona R.',
    country: { en: 'Egypt', ar: 'مصر' },
    title: { en: 'Relaxing stay', ar: 'إقامة مريحة' },
    text: {
      en: 'Calm atmosphere and attentive service. The spa was the highlight of our weekend.',
      ar: 'أجواء هادئة وخدمة منتبهة. السبا كان أجمل ما في عطلة نهاية الأسبوع.',
    },
  },
  {
    name: 'Yusuf K.',
    country: { en: 'Turkey', ar: 'تركيا' },
    title: { en: 'Room could be bigger', ar: 'الغرفة كان يمكن أن تكون أكبر' },
    text: {
      en: 'The standard room is small for two big suitcases, but it was clean and the staff were helpful.',
      ar: 'الغرفة القياسية صغيرة على حقيبتين كبيرتين، لكنها كانت نظيفة والموظفون متعاونون.',
    },
  },
  {
    name: 'Sofia L.',
    country: { en: 'Italy', ar: 'إيطاليا' },
    title: { en: 'Would book again', ar: 'سأحجز مرة أخرى' },
    text: {
      en: 'Easy booking, no surprises at check-in and a very warm welcome. Highly recommended.',
      ar: 'حجز سهل، بلا مفاجآت عند الوصول، واستقبال دافئ جدًا. أنصح به بشدة.',
    },
  },
]

const MONTHS = ['2026-09', '2026-08', '2026-07', '2026-06', '2026-05', '2026-04']

export function reviewsFor(hotel, index) {
  return Array.from({ length: 6 }, (_, k) => {
    const base = POOL[(index + k * 3) % POOL.length]
    const score = Math.max(3, Math.min(5, Math.round((hotel.rating + ((k % 3) - 1) * 0.4) * 10) / 10))
    return { id: `${hotel.id}-r${k + 1}`, sample: true, ...base, score, date: `${MONTHS[k]}-1${k}` }
  })
}

/** Category scores around the overall rating, for the rating bars. */
export function scoresFor(hotel) {
  const clamp = (v) => Math.max(1, Math.min(5, Math.round(v * 10) / 10))
  return {
    cleanliness: clamp(hotel.rating + 0.1),
    location: clamp(hotel.rating + 0.2),
    service: clamp(hotel.rating),
    value: clamp(hotel.rating - 0.2),
  }
}
