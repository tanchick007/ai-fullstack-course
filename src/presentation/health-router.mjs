import { Hono } from 'hono';

export const healthRouter = {
    routes: new Hono()
        .get('/', (c) => c.json({ status: 'ok' }))
        .all('/', (c) => c.json({ error: 'Method Not Allowed' }, 405, { Allow: 'GET, HEAD' })),
};
