import express from 'express';
import cors from 'cors';
import prisma from './lib/prisma';

export const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', async (_, res) => {
    try {
        const userCount = await prisma.user.count();
        console.log('users: ', userCount)
        res.json({ status: 'ok', userCount });
    } catch (e) {
        console.error('Health check error:', e); 
        res.status(500).json({ status: 'error' });
    }
});
