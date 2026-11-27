const express = require('express');
const db = require('../database/database');
const { normalizar } = require('../utils');

const router = express.Router();

// Busca os resíduos aceitos por um ponto de coleta
const buscarAceitos = db.prepare(
  `SELECT r.id, r.nome, r.categoria
   FROM materiais_aceitos m
   JOIN residuos r ON r.id = m.residuo_id
   WHERE m.ponto_coleta_id = ?
   ORDER BY r.nome`
);

// GET /api/pontos  com filtros opcionais: ?cidade=  ?bairro=  ?residuo=id
router.get('/', (req, res) => {
  try {
    const cidade = normalizar(req.query.cidade).trim();
    const bairro = normalizar(req.query.bairro).trim();
    const residuo = String(req.query.residuo || '').trim();

    let sql = 'SELECT DISTINCT p.* FROM pontos_coleta p';
    const condicoes = [];
    const valores = [];

    // O filtro por resíduo é feito no SQL, com consulta parametrizada
    if (residuo) {
      const residuoId = Number(residuo);
      if (!Number.isInteger(residuoId)) {
        return res.status(400).json({ erro: 'ID de resíduo inválido' });
      }
      sql += ' JOIN materiais_aceitos m ON m.ponto_coleta_id = p.id';
      condicoes.push('m.residuo_id = ?');
      valores.push(residuoId);
    }

    if (condicoes.length > 0) {
      sql += ' WHERE ' + condicoes.join(' AND ');
    }

    sql += ' ORDER BY p.nome';

    let pontos = db.prepare(sql).all(...valores);

    // Cidade e bairro são filtrados aqui, ignorando acentos e maiúsculas
    if (cidade) {
      pontos = pontos.filter((ponto) => normalizar(ponto.cidade).includes(cidade));
    }

    if (bairro) {
      pontos = pontos.filter((ponto) => normalizar(ponto.bairro).includes(bairro));
    }

    // Anexa a lista de resíduos aceitos em cada ponto
    for (const ponto of pontos) {
      ponto.residuos_aceitos = buscarAceitos.all(ponto.id);
    }

    res.json(pontos);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao buscar pontos de coleta' });
  }
});

// GET /api/pontos/:id
router.get('/:id', (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({ erro: 'ID inválido' });
    }

    const ponto = db.prepare('SELECT * FROM pontos_coleta WHERE id = ?').get(id);

    if (!ponto) {
      return res.status(404).json({ erro: 'Ponto de coleta não encontrado' });
    }

    ponto.residuos_aceitos = buscarAceitos.all(id);

    res.json(ponto);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao buscar ponto de coleta' });
  }
});

module.exports = router;