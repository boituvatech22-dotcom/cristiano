const { Solucao, Usuario } = require('../models');
const { Op } = require('sequelize');

exports.listarSolucoes = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      marca,
      modelo,
      falha,
      nivel_dificuldade,
      tags
    } = req.query;

    const offset = (page - 1) * limit;

    // Construir filtros
    const where = {};
    
    if (marca) where.marca = { [Op.like]: `%${marca}%` };
    if (modelo) where.modelo = { [Op.like]: `%${modelo}%` };
    if (falha) where.falha = { [Op.like]: `%${falha}%` };
    if (nivel_dificuldade) where.nivel_dificuldade = nivel_dificuldade;
    
    if (tags) {
      where.tags = {
        [Op.overlap]: tags.split(',')
      };
    }

    // Buscar soluções com paginação
    const { count, rows } = await Solucao.findAndCountAll({
      where,
      include: [{
        model: Usuario,
        attributes: ['id', 'nome', 'especialidade']
      }],
      order: [['acessos', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    // Incrementar acessos
    rows.forEach(async (solucao) => {
      solucao.acessos += 1;
      await solucao.save();
    });

    res.json({
      success: true,
      total: count,
      paginas: Math.ceil(count / limit),
      pagina_atual: parseInt(page),
      solucoes: rows
    });

  } catch (error) {
    console.error('Erro ao listar soluções:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

exports.buscarSolucao = async (req, res) => {
  try {
    const { id } = req.params;

    const solucao = await Solucao.findByPk(id, {
      include: [{
        model: Usuario,
        attributes: ['id', 'nome', 'especialidade']
      }]
    });

    if (!solucao) {
      return res.status(404).json({ error: 'Solução não encontrada' });
    }

    // Incrementar acessos
    solucao.acessos += 1;
    await solucao.save();

    res.json({ success: true, solucao });

  } catch (error) {
    console.error('Erro ao buscar solução:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

exports.criarSolucao = async (req, res) => {
  try {
    const {
      titulo,
      marca,
      modelo,
      falha,
      solucao,
      nivel_dificuldade,
      tempo_estimado,
      ferramentas_necessarias,
      tags
    } = req.body;

    // Criar solução
    const novaSolucao = await Solucao.create({
      titulo,
      marca,
      modelo,
      falha,
      solucao,
      nivel_dificuldade,
      tempo_estimado,
      ferramentas_necessarias,
      tags: tags ? tags.split(',') : [],
      usuario_id: req.userId,
      imagens_url: req.files ? req.files.map(file => `/uploads/${file.filename}`) : []
    });

    res.status(201).json({
      success: true,
      message: 'Solução criada com sucesso',
      solucao: novaSolucao
    });

  } catch (error) {
    console.error('Erro ao criar solução:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

exports.atualizarSolucao = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Buscar solução
    const solucao = await Solucao.findByPk(id);

    if (!solucao) {
      return res.status(404).json({ error: 'Solução não encontrada' });
    }

    // Verificar se o usuário é o criador ou admin
    if (solucao.usuario_id !== req.userId && req.userTipo !== 'admin') {
      return res.status(403).json({ error: 'Permissão negada' });
    }

    // Atualizar campos
    Object.keys(updates).forEach(key => {
      if (updates[key] !== undefined) {
        solucao[key] = updates[key];
      }
    });

    await solucao.save();

    res.json({
      success: true,
      message: 'Solução atualizada com sucesso',
      solucao
    });

  } catch (error) {
    console.error('Erro ao atualizar solução:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

exports.excluirSolucao = async (req, res) => {
  try {
    const { id } = req.params;

    const solucao = await Solucao.findByPk(id);

    if (!solucao) {
      return res.status(404).json({ error: 'Solução não encontrada' });
    }

    // Verificar se o usuário é o criador ou admin
    if (solucao.usuario_id !== req.userId && req.userTipo !== 'admin') {
      return res.status(403).json({ error: 'Permissão negada' });
    }

    await solucao.destroy();

    res.json({
      success: true,
      message: 'Solução excluída com sucesso'
    });

  } catch (error) {
    console.error('Erro ao excluir solução:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

exports.salvarMinhaSolucao = async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.userId);
    
    // Em uma implementação real, isso salvaria em uma tabela de favoritos
    res.json({
      success: true,
      message: 'Solução salva em "Minhas Soluções"'
    });

  } catch (error) {
    console.error('Erro ao salvar solução:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};