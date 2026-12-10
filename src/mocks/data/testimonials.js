import avatar from '@/assets/home/testimonial-avatar.webp'

// Sample reviews for the demo (requirements doc 3.3): not real customers.
export const testimonials = [
  {
    id: 't1',
    sample: true,
    name: { en: 'Mariam Adel', ar: 'مريم عادل' },
    role: { en: 'Family trip to Hurghada', ar: 'رحلة عائلية إلى الغردقة' },
    avatar,
    text: {
      en: 'Booking took a few minutes and the price at checkout was exactly what I saw on the hotel page. We paid at the property, which made planning with the kids much easier.',
      ar: 'الحجز أخذ دقائق قليلة، والسعر في صفحة الدفع كان نفس السعر في صفحة الفندق بالضبط. دفعنا في الفندق، وده سهّل علينا التخطيط مع الأولاد.',
    },
  },
  {
    id: 't2',
    sample: true,
    name: { en: 'Omar Haddad', ar: 'عمر حداد' },
    role: { en: 'Business stay in Cairo', ar: 'إقامة عمل في القاهرة' },
    avatar: null,
    text: {
      en: 'I compared a few hotels by rating and distance, booked one in Zamalek and added an airport transfer in the same step. Everything was confirmed by email right away.',
      ar: 'قارنت بين كذا فندق حسب التقييم والموقع، وحجزت في الزمالك وأضفت التوصيل من المطار في نفس الخطوة. وصلني التأكيد على الإيميل فوراً.',
    },
  },
  {
    id: 't3',
    sample: true,
    name: { en: 'Sara Lindqvist', ar: 'سارة ليندكفيست' },
    role: { en: 'Diving week in Dahab', ar: 'أسبوع غوص في دهب' },
    avatar: null,
    text: {
      en: 'The trip planner pointed me to Dahab and I found a small lodge right by the Blue Hole. Clear photos, honest reviews and no surprises when I arrived.',
      ar: 'مخطط الرحلات رشّح لي دهب، ولقيت نُزل صغير جنب البلو هول. صور واضحة وتقييمات صادقة ومفيش مفاجآت لما وصلت.',
    },
  },
]
