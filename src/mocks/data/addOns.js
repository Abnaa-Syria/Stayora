// Add-on services offered at booking (requirements doc, section 4.6). Prices are USD.
// unit: trip = once per stay, person = per person taking part, person_day = per person per night.

const TRANSFERS = [
  {
    id: 'private-transfer',
    icon: 'car',
    title: { en: 'Private airport transfer', ar: 'توصيل خاص من المطار' },
    description: { en: 'A driver meets you at arrivals. Sedan for up to 3 guests.', ar: 'سائق ينتظرك في صالة الوصول. سيارة سيدان حتى 3 ضيوف.' },
    price: 90,
    unit: 'trip',
    needsFlight: true,
  },
  {
    id: 'vip-transfer',
    icon: 'crown',
    title: { en: 'Luxury airport transfer', ar: 'توصيل فاخر من المطار' },
    description: { en: 'Premium car with water and Wi-Fi on board, for up to 4 guests.', ar: 'سيارة فاخرة مع مياه وواي فاي، حتى 4 ضيوف.' },
    price: 150,
    unit: 'trip',
    needsFlight: true,
  },
  {
    id: 'departure-transfer',
    icon: 'plane',
    title: { en: 'Transfer to the airport', ar: 'توصيل إلى المطار' },
    description: { en: 'Ride from the hotel to the airport on your check-out day.', ar: 'من الفندق إلى المطار يوم المغادرة.' },
    price: 80,
    unit: 'trip',
  },
]

// `for`: destination categories a tour suits; `only`: limits it to some destinations.
const TOURS = [
  {
    id: 'snorkeling',
    icon: 'waves',
    for: ['beach'],
    title: { en: 'Snorkeling boat trip', ar: 'رحلة غطس بالقارب' },
    description: { en: 'Half a day on the reef with gear, guide and lunch.', ar: 'نصف يوم عند الشعاب مع المعدات والمرشد والغداء.' },
    price: 55,
    unit: 'person',
  },
  {
    id: 'sunset-cruise',
    icon: 'sunset',
    for: ['beach', 'luxury'],
    title: { en: 'Sunset cruise', ar: 'رحلة بحرية وقت الغروب' },
    description: { en: 'Two hours at sea with drinks and live music.', ar: 'ساعتان في البحر مع مشروبات وموسيقى حية.' },
    price: 40,
    unit: 'person',
  },
  {
    id: 'desert-safari',
    icon: 'mountain',
    for: ['nature'],
    title: { en: 'Desert safari by 4×4', ar: 'سفاري الصحراء بسيارات الدفع الرباعي' },
    description: { en: 'Dunes, a Bedouin camp and dinner under the stars.', ar: 'كثبان رملية ومخيم بدوي وعشاء تحت النجوم.' },
    price: 60,
    unit: 'person',
  },
  {
    id: 'history-tour',
    icon: 'landmark',
    for: ['cultural'],
    title: { en: 'Guided history tour', ar: 'جولة تاريخية مع مرشد' },
    description: { en: 'The main sites with an Egyptologist, tickets included.', ar: 'أهم المواقع مع مرشد متخصص في الآثار، شاملة التذاكر.' },
    price: 45,
    unit: 'person',
  },
  {
    id: 'felucca',
    icon: 'sailboat',
    for: ['cultural', 'city'],
    only: ['cairo', 'giza', 'luxor', 'aswan'],
    title: { en: 'Nile felucca ride', ar: 'رحلة فلوكة في النيل' },
    description: { en: 'An hour on a traditional sailing boat on the Nile.', ar: 'ساعة على مركب شراعي تقليدي في النيل.' },
    price: 25,
    unit: 'person',
  },
  {
    id: 'city-tour',
    icon: 'map',
    for: ['city', 'family'],
    title: { en: 'City highlights tour', ar: 'جولة في أبرز معالم المدينة' },
    description: { en: 'Markets, viewpoints and local food in four hours.', ar: 'الأسواق وأجمل الإطلالات والأكل المحلي في أربع ساعات.' },
    price: 35,
    unit: 'person',
  },
]

const EXTRAS = [
  {
    id: 'breakfast',
    icon: 'coffee',
    title: { en: 'Daily breakfast', ar: 'إفطار يومي' },
    description: { en: 'Buffet breakfast every morning of your stay.', ar: 'إفطار بوفيه كل صباح طوال إقامتك.' },
    price: 18,
    unit: 'person_day',
  },
  {
    id: 'late-checkout',
    icon: 'clock',
    title: { en: 'Late check-out', ar: 'مغادرة متأخرة' },
    description: { en: 'Keep your room until 4:00 PM on your last day.', ar: 'احتفظ بغرفتك حتى الساعة 4 عصرًا في آخر يوم.' },
    price: 40,
    unit: 'trip',
  },
  {
    id: 'celebration',
    icon: 'gift',
    title: { en: 'Celebration setup', ar: 'تجهيز للاحتفال' },
    description: { en: 'Flowers, balloons and a cake waiting in your room.', ar: 'ورود وبالونات وكيكة في انتظارك في الغرفة.' },
    price: 60,
    unit: 'trip',
  },
  {
    id: 'spa',
    icon: 'flower',
    title: { en: 'Spa session', ar: 'جلسة سبا' },
    description: { en: 'A 60-minute massage at the hotel spa.', ar: 'مساج لمدة 60 دقيقة في سبا الفندق.' },
    price: 70,
    unit: 'person',
  },
]

/** Groups of add-ons for a hotel: tours suit its destination; breakfast shows only when not included, the spa only when the hotel has one. */
export function addOnsFor(hotel, destination) {
  const tours = TOURS.filter(
    (t) => t.for.some((c) => destination.categories.includes(c)) && (!t.only || t.only.includes(destination.slug)),
  ).slice(0, 3)
  const extras = EXTRAS.filter((e) => {
    if (e.id === 'breakfast') return !hotel.amenities.includes('breakfast')
    if (e.id === 'spa') return hotel.amenities.includes('spa')
    return true
  })
  const clean = ({ for: _for, only: _only, ...a }) => a
  return [
    { id: 'transfers', items: TRANSFERS },
    { id: 'tours', items: tours.map(clean) },
    { id: 'extras', items: extras },
  ].filter((g) => g.items.length)
}
