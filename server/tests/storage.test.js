import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';

describe('JSON Storage Persistence, Concurrency & Corruption Handling', () => {
  let tempDir;
  let dataFile;

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'movie-watchlist-storage-'));
    dataFile = path.join(tempDir, 'movies.json');
    process.env.DATA_FILE = dataFile;
  });

  afterEach(async () => {
    delete process.env.DATA_FILE;
    vi.restoreAllMocks();
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it('auto-creates missing data file as []', async () => {
    const app = createApp();
    const res = await request(app).get('/api/movies');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);

    const raw = await fs.readFile(dataFile, 'utf8');
    expect(JSON.parse(raw)).toEqual([]);
  });

  it('persists records across server restarts', async () => {
    // First server instance creates a record and listens on an ephemeral port
    const firstApp = createApp();
    const firstServer = firstApp.listen(0);
    const { port: firstPort } = firstServer.address();

    const createRes = await request(`http://127.0.0.1:${firstPort}`)
      .post('/api/movies')
      .send({ title: 'Persistent Film', releaseYear: 2020, status: 'WATCHED' });

    expect(createRes.status).toBe(201);
    const createdId = createRes.body.id;

    await new Promise((resolve) => firstServer.close(resolve));

    // Second server instance starts fresh and reads the same DATA_FILE
    const secondApp = createApp();
    const secondServer = secondApp.listen(0);
    const { port: secondPort } = secondServer.address();

    const getRes = await request(`http://127.0.0.1:${secondPort}`).get(`/api/movies/${createdId}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.title).toBe('Persistent Film');
    expect(getRes.body.status).toBe('WATCHED');

    await new Promise((resolve) => secondServer.close(resolve));
  });

  it('serializes concurrent writes without losing any records', async () => {
    const app = createApp();
    const totalRequests = 25;

    const responses = await Promise.all(
      Array.from({ length: totalRequests }, (_, idx) =>
        request(app)
          .post('/api/movies')
          .send({ title: `Concurrent Movie ${idx + 1}` })
      )
    );

    expect(responses.every((res) => res.status === 201)).toBe(true);

    const listRes = await request(app).get('/api/movies');
    expect(listRes.status).toBe(200);
    expect(listRes.body).toHaveLength(totalRequests);

    const raw = await fs.readFile(dataFile, 'utf8');
    const stored = JSON.parse(raw);
    expect(stored).toHaveLength(totalRequests);
  });

  it('does not overwrite a corrupted data file and returns a clear 500 error', async () => {
    const corruptedContent = '{ not valid json [[[ ';
    await fs.writeFile(dataFile, corruptedContent, 'utf8');

    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const app = createApp();

    const res = await request(app).get('/api/movies');
    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe('STORAGE_ERROR');
    expect(res.body.error.message).not.toContain(dataFile);
    expect(errorSpy).toHaveBeenCalled();

    const afterRaw = await fs.readFile(dataFile, 'utf8');
    expect(afterRaw).toBe(corruptedContent);
  });
});
