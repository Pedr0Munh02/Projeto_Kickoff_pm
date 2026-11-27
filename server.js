const express = require('express');
const path = require('path');

// Carrega o banco: isso cria as tabelas e os dados de exemplo, se necessário
require('./database/database');

const rotasResiduos = require('./routes/residuos');
const rotasPontos = require('./routes/pontos');

const app = express();
const PORTA = 3000;

// Permite que o servidor entenda dados em formato JSON
app.use(express.json());

// Entrega os arquivos da pasta public (HTML, CSS, JS e imagens)
app.use(express.static(path.join(__dirname, 'public')));

// Conecta as rotas da API
app.use('/api/residuos', rotasResiduos);
app.use('/api/pontos', rotasPontos);

// Qualquer rota /api que não exista devolve um erro 404 em JSON
app.use('/api', (req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' });
});

// Liga o servidor
app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`);
});