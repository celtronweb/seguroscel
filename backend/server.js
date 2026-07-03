const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Configuração CORS (Crucial para rodar em domínios diferentes)
// Em produção, substitua '*' pelo domínio do seu frontend, ex: 'https://app.meuseguro.com'
app.use(cors({
    origin: '*', 
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Aumentar limite para uploads de imagens base64 (padrão do app)
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

// Middleware de Log Simples
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// --- Rotas da API ---

// 1. Ler Coleção
app.get('/api/:collection', async (req, res) => {
  const collectionName = req.params.collection;
  try {
    const [rows] = await db.query(
      'SELECT data FROM app_collections WHERE collection_name = ?',
      [collectionName]
    );

    if (rows.length > 0) {
      res.json(rows[0].data);
    } else {
      res.json([]); // Retorna array vazio se não existir
    }
  } catch (err) {
    console.error(`Erro ao ler ${collectionName}:`, err);
    res.status(500).json({ error: 'Erro interno do servidor de banco de dados' });
  }
});

// 2. Salvar Coleção (Substituição completa do array)
app.post('/api/:collection', async (req, res) => {
  const collectionName = req.params.collection;
  const data = req.body;

  try {
    // MySQL 5.7+ suporta JSON nativo. 
    // Usamos ON DUPLICATE KEY UPDATE para fazer "Upsert" (Inserir ou Atualizar)
    await db.query(
      `INSERT INTO app_collections (collection_name, data) 
       VALUES (?, ?) 
       ON DUPLICATE KEY UPDATE data = VALUES(data), updated_at = NOW()`,
      [collectionName, JSON.stringify(data)]
    );

    res.json({ success: true, message: 'Dados sincronizados com sucesso.' });
  } catch (err) {
    console.error(`Erro ao salvar ${collectionName}:`, err);
    res.status(500).json({ error: 'Erro ao gravar no banco de dados' });
  }
});

// Health Check (Para monitoramento de uptime)
app.get('/', (req, res) => {
  res.send('API WebcelSeguros Status: Online 🟢');
});

// Tratamento de erro 404
app.use((req, res) => {
    res.status(404).send({ url: req.originalUrl + ' não encontrado' });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor backend rodando na porta ${PORT}`);
});