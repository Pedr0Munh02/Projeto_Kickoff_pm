const express = require('express');
const db = require('../database/database');
const { normalizar } = require('../utils');

const router = express.Router();

// GET /api/residuos  ou  /api/residuos?busca=nome
router.get('/', (req, res) => {
  try {
    const busca = normalizar(req.query.busca).trim();

    let residuos = db.prepare('SELECT * FROM residuos ORDER BY nome').all();

    // Se o usuário digitou algo, mantém só os resíduos cujo nome contém o texto
    if (busca) {
      residuos = residuos.filter((residuo) => normalizar(residuo.nome).includes(busca));
    }

    res.json(residuos);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao buscar resíduos' });
  }
});

// GET /api/residuos/:id  (detalhes de um resíduo + onde descartar)
router.get('/:id', (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({ erro: 'ID inválido' });
    }

    const residuo = db.prepare('SELECT * FROM residuos WHERE id = ?').get(id);

    if (!residuo) {
      return res.status(404).json({ erro: 'Resíduo não encontrado' });
    }

    // Pontos de coleta que aceitam esse resíduo
    residuo.pontos = db
      .prepare(
        `SELECT p.id, p.nome, p.endereco, p.cidade, p.bairro
         FROM pontos_coleta p
         JOIN materiais_aceitos m ON m.ponto_coleta_id = p.id
         WHERE m.residuo_id = ?
         ORDER BY p.nome`
      )
      .all(id);

    res.json(residuo);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao buscar resíduo' });
  }
});

module.exports = router;