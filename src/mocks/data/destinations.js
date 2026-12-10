import dahab from '@/assets/destinations/dahab.webp'
import cairo from '@/assets/destinations/cairo.webp'
import saintCatherine from '@/assets/destinations/saint-catherine.webp'
import sharm from '@/assets/destinations/sharm-el-sheikh.webp'
import alamein from '@/assets/destinations/el-alamein.webp'
import aswan from '@/assets/destinations/aswan.webp'
import giza from '@/assets/destinations/giza.webp'
import hurghada from '@/assets/destinations/hurghada.webp'
import luxor from '@/assets/destinations/luxor.webp'

const EGYPT = { en: 'Egypt', ar: 'مصر' }

// Order matters: it is the order of the "Trending destinations" mosaic (3 / 4 / 2 tiles).
// `categories` feed the chips on the destinations page, `vibes` the home trip planner.
export const destinations = [
  {
    slug: 'dahab',
    name: { en: 'Dahab', ar: 'دهب' },
    image: dahab,
    categories: ['beach', 'nature'],
    vibes: ['beach', 'snorkeling', 'hiking'],
  },
  {
    slug: 'giza',
    name: { en: 'Giza', ar: 'الجيزة' },
    image: giza,
    categories: ['cultural', 'city'],
    vibes: ['history', 'photography'],
  },
  {
    slug: 'saint-catherine',
    name: { en: 'Saint Catherine', ar: 'سانت كاترين' },
    image: saintCatherine,
    categories: ['nature', 'cultural'],
    vibes: ['hiking', 'photography'],
  },
  {
    slug: 'sharm-el-sheikh',
    name: { en: 'Sharm El Sheikh', ar: 'شرم الشيخ' },
    image: sharm,
    categories: ['beach', 'luxury', 'family'],
    vibes: ['beach', 'snorkeling'],
  },
  {
    slug: 'el-alamein',
    name: { en: 'El Alamein', ar: 'العلمين' },
    image: alamein,
    categories: ['beach', 'luxury', 'family'],
    vibes: ['beach'],
  },
  {
    slug: 'luxor',
    name: { en: 'Luxor', ar: 'الأقصر' },
    image: luxor,
    categories: ['cultural'],
    vibes: ['history', 'photography'],
  },
  {
    slug: 'cairo',
    name: { en: 'Cairo', ar: 'القاهرة' },
    image: cairo,
    categories: ['city', 'cultural'],
    vibes: ['history'],
  },
  {
    slug: 'hurghada',
    name: { en: 'Hurghada', ar: 'الغردقة' },
    image: hurghada,
    categories: ['beach', 'family'],
    vibes: ['beach', 'snorkeling'],
  },
  {
    slug: 'aswan',
    name: { en: 'Aswan', ar: 'أسوان' },
    image: aswan,
    categories: ['cultural', 'nature'],
    vibes: ['history', 'photography', 'hiking'],
  },
].map((d) => ({ ...d, country: EGYPT }))
