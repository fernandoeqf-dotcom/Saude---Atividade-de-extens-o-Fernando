// ===============================
// Importação das bibliotecas
// ===============================
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

// ===============================
// Configuração inicial
// ===============================
const app = express();
const PORT = 3000;

// Caminho absoluto do banco de dados (garante que o arquivo correto será usado)
const dbPath = path.join(__dirname, 'saude.db');
console.log('📁 Caminho do banco:', dbPath);

// ===============================
// Conexão com o banco de dados
// ===============================
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Erro ao conectar ao banco de dados:', err.message);
  } else {
    console.log('✅ Banco de dados conectado com sucesso!');
  }
});

// ===============================
// Middlewares
// ===============================
app.use(cors());
app.use(express.json());

// ===============================
// Rota principal de teste
// ===============================
app.get('/', (req, res) => {
  res.send('Servidor do app de saúde está funcionando!');
});

// ===============================
// Rota para listar hospitais
// ===============================
app.get('/api/hospitais', (req, res) => {
  const query = 'SELECT * FROM hospital';
  db.all(query, [], (err, rows) => {
    if (err) {
      console.error('Erro ao buscar hospitais:', err.message);
      res.status(500).json({ erro: err.message });
    } else {
      res.json(rows);
    }
  });
});

// ===============================
// Inicialização do servidor
// ===============================
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});
// ===============================
// Rota para listar quantidade de pacientes por hospital
// ===============================
app.get('/api/pacientes', (req, res) => {
  const query = `
    SELECT hospital.nome AS hospital, COUNT(paciente.id) AS total_pacientes
    FROM hospital
    LEFT JOIN paciente ON hospital.id = paciente.hospital_id
    GROUP BY hospital.id
  `;
  db.all(query, [], (err, rows) => {
    if (err) {
      res.status(500).json({ erro: err.message });
    } else {
      res.json(rows);
    }
  });
});

// ===============================
// Rota para adicionar novo paciente
// ===============================
app.post('/api/pacientes', (req, res) => {
  const { nome, hospital_id } = req.body;

  if (!nome || !hospital_id) {
    return res.status(400).json({ erro: 'Nome e hospital são obrigatórios.' });
  }

  const query = `INSERT INTO paciente (nome, hospital_id) VALUES (?, ?)`;
  db.run(query, [nome, hospital_id], function (err) {
    if (err) {
      res.status(500).json({ erro: err.message });
    } else {
      res.json({ id: this.lastID, nome, hospital_id });
    }
  });
});
