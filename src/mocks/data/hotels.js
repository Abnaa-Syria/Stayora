import hotel1 from '@/assets/hotels/hotel-1.webp'
import hotel2 from '@/assets/hotels/hotel-2.webp'
import hotel3 from '@/assets/hotels/hotel-3.webp'
import hotel4 from '@/assets/hotels/hotel-4.webp'
import hotel5 from '@/assets/hotels/hotel-5.webp'
import hotel6 from '@/assets/hotels/hotel-6.webp'
import hotel7 from '@/assets/hotels/hotel-7.webp'
import room1 from '@/assets/hotels/room-1.webp'
import room2 from '@/assets/hotels/room-2.webp'
import room3 from '@/assets/hotels/room-3.webp'
import room4 from '@/assets/hotels/room-4.webp'
import room5 from '@/assets/hotels/room-5.webp'
import room6 from '@/assets/hotels/room-6.webp'
import room7 from '@/assets/hotels/room-7.webp'

const COVERS = [hotel1, hotel2, hotel3, hotel4, hotel5, hotel6, hotel7]
const ROOMS = [room1, room2, room3, room4, room5, room6, room7]

// [english name, arabic name, destination slug, stars]
const SEED = [
  ['Red Sea Pearl Resort', 'منتجع لؤلؤة البحر الأحمر', 'hurghada', 5],
  ['Coral Bay Hotel', 'فندق خليج المرجان', 'hurghada', 4],
  ['Marina Sun Suites', 'أجنحة مارينا صن', 'hurghada', 3],
  ['Palm Lagoon Resort', 'منتجع بالم لاجون', 'hurghada', 4],
  ['Naama Bay Royal', 'نعمة باي رويال', 'sharm-el-sheikh', 5],
  ['Sinai Breeze Resort', 'منتجع نسيم سيناء', 'sharm-el-sheikh', 4],
  ['Ras Um Sid Retreat', 'منتجع رأس أم سيد', 'sharm-el-sheikh', 5],
  ['Tiran View Hotel', 'فندق إطلالة تيران', 'sharm-el-sheikh', 3],
  ['Blue Hole Lodge', 'نُزل البلو هول', 'dahab', 3],
  ['Lighthouse Bay Hotel', 'فندق خليج الفنار', 'dahab', 4],
  ['Dahab Oasis Camp', 'مخيم واحة دهب', 'dahab', 3],
  ['Nile Corniche Grand', 'جراند كورنيش النيل', 'cairo', 5],
  ['Zamalek Garden Hotel', 'فندق حديقة الزمالك', 'cairo', 4],
  ['Downtown Boutique Stay', 'إقامة وسط البلد', 'cairo', 3],
  ['Heliopolis Palace', 'قصر مصر الجديدة', 'cairo', 5],
  ['Pyramids View Inn', 'نُزل إطلالة الأهرامات', 'giza', 4],
  ['Sphinx Gate Hotel', 'فندق بوابة أبو الهول', 'giza', 3],
  ['Giza Plateau Resort', 'منتجع هضبة الجيزة', 'giza', 5],
  ['Karnak Riverside Hotel', 'فندق الكرنك على النيل', 'luxor', 4],
  ['Valley of Kings Lodge', 'نُزل وادي الملوك', 'luxor', 3],
  ['Winter Palace Luxor', 'قصر الشتاء الأقصر', 'luxor', 5],
  ['Elephantine Island Resort', 'منتجع جزيرة إلفنتين', 'aswan', 5],
  ['Nubian Sunset Hotel', 'فندق غروب النوبة', 'aswan', 4],
  ['Cataract Nile View', 'إطلالة الشلال', 'aswan', 4],
  ['Mount Sinai Eco Lodge', 'نُزل جبل سيناء البيئي', 'saint-catherine', 3],
  ['Monastery Valley Hotel', 'فندق وادي الدير', 'saint-catherine', 4],
  ['Alamein Shores Resort', 'منتجع شواطئ العلمين', 'el-alamein', 5],
  ['Marassi Bay Hotel', 'فندق خليج مراسي', 'el-alamein', 4],
  ['North Coast Suites', 'أجنحة الساحل الشمالي', 'el-alamein', 4],
  ['White Sands Resort', 'منتجع الرمال البيضاء', 'el-alamein', 5],
]

const AMENITIES = ['wifi', 'pool', 'breakfast', 'restaurant', 'parking', 'gym', 'spa', 'bar', 'beach', 'airportShuttle', 'familyRooms']

/** Property type from the name, so filters and names agree. */
function typeOf(name) {
  if (/Resort|Retreat/.test(name)) return 'resort'
  if (/Lodge|Camp|Inn/.test(name)) return 'lodge'
  if (/Suites|Stay/.test(name)) return 'apartment'
  return 'hotel'
}

const ROOM_TYPES = [
  { key: 'standard', name: { en: 'Standard Room', ar: 'غرفة قياسية' }, factor: 1, guests: 2, size: 26, bed: 'queen' },
  { key: 'deluxe', name: { en: 'Deluxe Double', ar: 'غرفة ديلوكس مزدوجة' }, factor: 1.35, guests: 2, size: 32, bed: 'king' },
  { key: 'family', name: { en: 'Family Room', ar: 'غرفة عائلية' }, factor: 1.6, guests: 4, size: 42, bed: 'twoQueens' },
  { key: 'suite', name: { en: 'Junior Suite', ar: 'جناح صغير' }, factor: 2.1, guests: 3, size: 55, bed: 'king' },
]

/** Small deterministic PRNG so the mock data is the same on every load. */
function rng(seed) {
  // Spread small seeds out; their first values would otherwise all be near 0.
  let s = (seed * 48271) % 2147483647
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

const BASE_PRICE = { 3: 70, 4: 140, 5: 260 }

export const hotels = SEED.map(([en, ar, destination, stars], i) => {
  const r = rng(i + 7)
  const base = Math.round((BASE_PRICE[stars] * (0.8 + r() * 0.6)) / 5) * 5
  const rooms = ROOM_TYPES.slice(0, 2 + Math.floor(r() * 3)).map((type, j) => ({
    id: `h${i + 1}-${type.key}`,
    type: type.key,
    name: type.name,
    pricePerNight: Math.round((base * type.factor) / 5) * 5,
    maxGuests: type.guests,
    sizeM2: type.size,
    bed: type.bed,
    image: ROOMS[(i + j) % ROOMS.length],
    available: 1 + Math.floor(r() * 6),
    freeCancellationHours: r() > 0.3 ? 48 : null,
    payAtProperty: r() > 0.4,
  }))
  const discount = i % 4 === 1 ? [10, 15, 20, 25, 30][i % 5] : 0
  return {
    id: `h${i + 1}`,
    name: { en, ar },
    destination,
    stars,
    rating: Math.round((3.8 + r() * 1.1) * 10) / 10,
    reviewCount: 40 + Math.floor(r() * 900),
    cover: COVERS[i % COVERS.length],
    gallery: [COVERS[i % COVERS.length], ...ROOMS.slice(i % 3, (i % 3) + 4), COVERS[(i + 3) % COVERS.length]],
    type: typeOf(en),
    amenities: ['wifi', ...AMENITIES.slice(1).filter(() => r() > 0.4)],
    checkIn: '14:00',
    checkOut: '12:00',
    rooms,
    discountPercent: discount,
    recommended: i % 3 === 0,
  }
})

/** Nightly price of a room after the hotel's deal discount. The card, details and checkout all use this. */
export function roomPrice(hotel, room) {
  return hotel.discountPercent ? Math.round(room.pricePerNight * (1 - hotel.discountPercent / 100)) : room.pricePerNight
}

/** Lowest nightly price across the hotel's rooms, after the deal discount. */
export function minPriceOf(hotel) {
  return Math.min(...hotel.rooms.map((room) => roomPrice(hotel, room)))
}

export function originalMinPriceOf(hotel) {
  return Math.min(...hotel.rooms.map((room) => room.pricePerNight))
}
