import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { movieRepository } from './repositories/movieRepository.js';
import { movieService } from './services/movieService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function monthsAgoDate(monthsAgo, day = 15) {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
  const maxDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  const clampedDay = Math.min(day, maxDay);
  const yyyy = target.getFullYear();
  const mm = String(target.getMonth() + 1).padStart(2, '0');
  const dd = String(clampedDay).padStart(2, '0');
  const candidate = `${yyyy}-${mm}-${dd}`;
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
  return candidate > today ? today : candidate;
}

const DEMO_MOVIES = [
  {
    title: 'Inception',
    releaseYear: 2010,
    genre: 'Sci-Fi',
    duration: 148,
    director: 'Christopher Nolan',
    description:
      'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea.',
    status: 'WATCHED',
    rating: 9,
    review: 'Inventive layered structure, memorable score, and tight pacing from start to finish.',
    isFavorite: true,
    watchedDate: monthsAgoDate(0, 5),
  },
  {
    title: 'Parasite',
    releaseYear: 2019,
    genre: 'Thriller',
    duration: 132,
    director: 'Bong Joon-ho',
    description:
      'Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.',
    status: 'WATCHED',
    rating: 10,
    review: 'Masterful tonal shifts and razor-sharp social commentary.',
    isFavorite: true,
    watchedDate: monthsAgoDate(1, 18),
  },
  {
    title: 'Spirited Away',
    releaseYear: 2001,
    genre: 'Animation',
    duration: 125,
    director: 'Hayao Miyazaki',
    description:
      'During her family move to the suburbs, a sullen 10-year-old girl wanders into a world ruled by gods, witches, and spirits.',
    status: 'WATCHED',
    rating: 9,
    review: 'Richly imagined world-building with timeless emotional resonance.',
    isFavorite: true,
    watchedDate: monthsAgoDate(2, 11),
  },
  {
    title: 'The Grand Budapest Hotel',
    releaseYear: 2014,
    genre: 'Comedy',
    duration: 99,
    director: 'Wes Anderson',
    description:
      'A writer encounters the owner of an aging high-class hotel, who tells him of his early years serving as a lobby boy.',
    status: 'WATCHED',
    rating: 8,
    review: 'Whimsical, precise, and surprisingly poignant.',
    isFavorite: false,
    watchedDate: monthsAgoDate(3, 22),
  },
  {
    title: 'Arrival',
    releaseYear: 2016,
    genre: 'Sci-Fi',
    duration: 116,
    director: 'Denis Villeneuve',
    description:
      'A linguist works with the military to communicate with alien lifeforms after twelve mysterious spacecraft appear around the world.',
    status: 'WATCHED',
    rating: 9,
    review: 'Thoughtful science fiction anchored by an unforgettable emotional core.',
    isFavorite: false,
    watchedDate: monthsAgoDate(5, 9),
  },
  {
    title: 'Mad Max: Fury Road',
    releaseYear: 2015,
    genre: 'Action',
    duration: 120,
    director: 'George Miller',
    description:
      'In a post-apocalyptic wasteland, a woman rebels against a tyrannical ruler in search of her homeland.',
    status: 'WATCHED',
    rating: 9,
    review: 'Relentless visual storytelling with extraordinary practical stunts.',
    isFavorite: true,
    watchedDate: monthsAgoDate(7, 14),
  },
  {
    title: 'Past Lives',
    releaseYear: 2023,
    genre: 'Drama',
    duration: 106,
    director: 'Celine Song',
    description:
      'Nora and Hae Sung, two deeply connected childhood friends, are wrested apart after Nora’s family emigrates from South Korea.',
    status: 'WATCHING',
    rating: null,
    review: null,
    isFavorite: false,
  },
  {
    title: 'The Godfather',
    releaseYear: 1972,
    genre: 'Crime',
    duration: 175,
    director: 'Francis Ford Coppola',
    description:
      'The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant youngest son.',
    status: 'WATCHING',
    rating: null,
    review: null,
    isFavorite: true,
  },
  {
    title: 'Dune: Part Two',
    releaseYear: 2024,
    genre: 'Sci-Fi',
    duration: 166,
    director: 'Denis Villeneuve',
    description:
      'Paul Atreides unites with the Fremen while on a warpath of revenge against the conspirators who destroyed his family.',
    status: 'PLANNED',
    rating: null,
    review: null,
    isFavorite: false,
  },
  {
    title: 'Anatomy of a Fall',
    releaseYear: 2023,
    genre: 'Mystery',
    duration: 151,
    director: 'Justine Triet',
    description:
      'A woman is suspected of her husband’s murder, and their blind son faces a moral dilemma as the sole witness.',
    status: 'PLANNED',
    rating: null,
    review: null,
    isFavorite: false,
  },
];

async function runSeed() {
  const existing = await movieRepository.findAll();
  if (existing.length > 0) {
    console.log(
      `Data file already contains ${existing.length} movie(s). Skipping seed to preserve existing data.`
    );
    return;
  }

  for (const movie of DEMO_MOVIES) {
    await movieService.createMovie(movie);
  }

  console.log(`Seeded ${DEMO_MOVIES.length} demo movies.`);
}

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
