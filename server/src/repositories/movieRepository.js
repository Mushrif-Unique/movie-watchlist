import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { StorageError } from '../utils/errors.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../../..');
const DEFAULT_DATA_FILE = path.resolve(REPO_ROOT, 'server/data/movies.json');

const fileLocks = new Map();

export function getDataFilePath() {
  const configured = process.env.DATA_FILE?.trim();
  if (!configured) {
    return DEFAULT_DATA_FILE;
  }
  return path.resolve(REPO_ROOT, configured);
}

/**
 * Serializes all file operations per resolved file path so concurrent
 * read-modify-write requests cannot interleave or lose updates.
 */
function enqueue(filePath, task) {
  const previous = fileLocks.get(filePath) || Promise.resolve();
  const next = previous.then(task, task);
  const cleanup = next.then(
    () => {
      if (fileLocks.get(filePath) === cleanup) {
        fileLocks.delete(filePath);
      }
    },
    () => {
      if (fileLocks.get(filePath) === cleanup) {
        fileLocks.delete(filePath);
      }
    }
  );
  fileLocks.set(filePath, cleanup);
  return next;
}

async function writeJsonAtomic(filePath, data) {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });

  const tmpPath = path.join(dir, `${path.basename(filePath)}.${crypto.randomUUID()}.tmp`);
  const serialized = `${JSON.stringify(data, null, 2)}\n`;

  let handle;
  try {
    handle = await fs.open(tmpPath, 'w');
    await handle.writeFile(serialized, 'utf8');
    await handle.sync();
    await handle.close();
    handle = undefined;
    await fs.rename(tmpPath, filePath);
  } catch (err) {
    if (handle) {
      await handle.close().catch(() => {});
    }
    await fs.rm(tmpPath, { force: true }).catch(() => {});
    throw err;
  }
}

async function readMoviesFile(filePath) {
  let raw;
  try {
    raw = await fs.readFile(filePath, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') {
      await writeJsonAtomic(filePath, []);
      return [];
    }
    console.error('Failed to read movie data file:', err);
    throw new StorageError('Unable to read movie data storage');
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    console.error('Corrupted JSON in movie data file:', err.message);
    throw new StorageError('Movie data file contains invalid JSON');
  }

  if (!Array.isArray(parsed)) {
    console.error('Invalid root structure in movie data file: expected an array');
    throw new StorageError('Movie data file has an invalid format');
  }

  return parsed;
}

export const movieRepository = {
  async findAll() {
    const filePath = getDataFilePath();
    return enqueue(filePath, () => readMoviesFile(filePath));
  },

  async findById(id) {
    const movies = await this.findAll();
    return movies.find((movie) => movie.id === id) || null;
  },

  /**
   * Executes a read-modify-write transaction atomically under the file mutex.
   * The callback receives the current array and returns { movies, result, changed }.
   */
  async transact(mutator) {
    const filePath = getDataFilePath();
    return enqueue(filePath, async () => {
      const currentMovies = await readMoviesFile(filePath);
      const { movies, result, changed = true } = await mutator(currentMovies);
      if (changed) {
        try {
          await writeJsonAtomic(filePath, movies);
        } catch (err) {
          console.error('Failed to write movie data file:', err);
          throw new StorageError('Unable to persist movie data');
        }
      }
      return result;
    });
  },
};
