import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import serverless from 'serverless-http';
import nodemailer from 'nodemailer';
import { db } from './src/db/index';
import { appCollections } from './src/db/schema';
import { eq } from 'drizzle-orm';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

// In-memory logs for debugging
const serverLogs: string[] = [];
const addLog = (msg: string) => {
  const log = `${new Date().toISOString()} - ${msg}`;
  console.log(log);
  serverLogs.push(log);
  if (serverLogs.length > 100) serverLogs.shift();
};

// Configure Nodemailer
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  logger: true,
  debug: true
});

// Verify SMTP connection on startup
if (process.env.SMTP_USER && process.env.SMTP_PASS) {
  addLog(`📧 SMTP Configurado para o usuário: ${process.env.SMTP_USER}`);
  transporter.verify((error) => {
    if (error) {
      addLog(`❌ Erro na configuração SMTP: ${error.message}`);
    } else {
      addLog('✅ Servidor de e-mail pronto.');
    }
  });
}

async function createApp() {
  const app = express();
  
  app.use(cors());
  app.use(bodyParser.json({ limit: '50mb' }));
  app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

  const apiRouter = express.Router();
  
  apiRouter.get('/debug/logs', (req, res) => res.json(serverLogs));
  apiRouter.get('/health', (req, res) => res.json({ status: 'ok' }));

  apiRouter.get('/:collection', async (req, res) => {
    const collectionName = req.params.collection;
    try {
      const result = await db.select().from(appCollections).where(eq(appCollections.collectionName, collectionName)).limit(1);
      res.json(result.length > 0 ? result[0].data : []);
    } catch (err) {
      res.status(500).json({ error: 'DB Error' });
    }
  });

  apiRouter.post('/send-email', async (req, res) => {
    const { to, subject, body } = req.body;
    addLog(`📧 Tentativa de envio para: ${to} | Assunto: ${subject}`);
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      try {
        await transporter.sendMail({
          from: process.env.SMTP_FROM || `"WebcelSeguros" <${process.env.SMTP_USER}>`,
          to, subject, text: body,
          html: `<div style="font-family: sans-serif; padding: 20px; color: #333; line-height: 1.6;">${body.replace(/\n/g, '<br>')}</div>`,
        });
        addLog(`✅ E-mail ENVIADO com sucesso para: ${to}`);
        res.json({ success: true });
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error);
        addLog(`❌ Erro no envio SMTP: ${errorMsg}`);
        res.status(500).json({ success: false, error: 'SMTP Fail', details: errorMsg });
      }
    } else {
      addLog(`⚠️ [MOCK MODE] Simulação de envio para: ${to}`);
      res.json({ success: true, message: 'Mock sent' });
    }
  });

  apiRouter.post('/:collection', async (req, res) => {
    const collectionName = req.params.collection;
    const data = req.body;
    try {
      await db.insert(appCollections).values({ collectionName, data }).onConflictDoUpdate({
        target: appCollections.collectionName,
        set: { data, updatedAt: new Date() }
      });
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: 'DB Error' });
    }
  });

  app.use('/api', apiRouter);
  if (process.env.NETLIFY) app.use('/', apiRouter);

  return app;
}

async function initDb() {
  try {
    await db.execute(`CREATE TABLE IF NOT EXISTS app_collections (collection_name VARCHAR(255) PRIMARY KEY, data JSONB NOT NULL, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
    console.log('✅ DB Initialized');
  } catch (err) {
    console.error('❌ DB Init Fail:', err);
  }
}

// Start sequence
const isNetlify = !!process.env.NETLIFY;

if (!isNetlify) {
  const app = await createApp();
  
  // Vite Dev Middleware
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
        if (!req.path.startsWith('/api/')) res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server on port ${PORT}`);
    initDb();
  });
}

// Handler for serverless
const baseApp = await createApp();
export const handler = serverless(baseApp);
