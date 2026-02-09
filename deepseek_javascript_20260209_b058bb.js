const jwt = require('jsonwebtoken');
const { Usuario } = require('../models');
const { validationResult } = require('express-validator');

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      nome: user.nome,
      email: user.email,
      tipo: user.tipo
    },
    process.env.JWT_SECRET || 'techunion-secret-key',
    { expiresIn: '24h' }
  );
};

exports.login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, senha } = req.body;

    // Buscar usuário
    const usuario = await Usuario.findOne({ where: { email } });
    
    if (!usuario) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    // Verificar senha
    const senhaValida = await usuario.verificarSenha(senha);
    if (!senhaValida) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    // Verificar se usuário está ativo
    if (!usuario.ativo) {
      return res.status(403).json({ error: 'Usuário desativado' });
    }

    // Atualizar último login
    usuario.ultimo_login = new Date();
    await usuario.save();

    // Gerar token
    const token = generateToken(usuario);

    // Retornar dados do usuário e token
    res.json({
      success: true,
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        tipo: usuario.tipo,
        especialidade: usuario.especialidade,
        avatar_url: usuario.avatar_url
      }
    });

  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

exports.registrar = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { nome, email, senha, tipo, especialidade } = req.body;

    // Verificar se email já existe
    const usuarioExistente = await Usuario.findOne({ where: { email } });
    if (usuarioExistente) {
      return res.status(400).json({ error: 'Email já cadastrado' });
    }

    // Criar usuário
    const usuario = await Usuario.create({
      nome,
      email,
      senha_hash: senha,
      tipo: tipo || 'tecnico',
      especialidade
    });

    // Gerar token
    const token = generateToken(usuario);

    res.status(201).json({
      success: true,
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        tipo: usuario.tipo,
        especialidade: usuario.especialidade
      }
    });

  } catch (error) {
    console.error('Erro no registro:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

exports.perfil = async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.userId, {
      attributes: { exclude: ['senha_hash'] }
    });

    if (!usuario) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    res.json({ success: true, usuario });

  } catch (error) {
    console.error('Erro ao buscar perfil:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

exports.atualizarPerfil = async (req, res) => {
  try {
    const { nome, especialidade, senha_atual, nova_senha } = req.body;
    
    const usuario = await Usuario.findByPk(req.userId);
    
    if (!usuario) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    // Verificar senha atual se for alterar senha
    if (nova_senha) {
      if (!senha_atual) {
        return res.status(400).json({ error: 'Senha atual é obrigatória' });
      }
      
      const senhaValida = await usuario.verificarSenha(senha_atual);
      if (!senhaValida) {
        return res.status(400).json({ error: 'Senha atual incorreta' });
      }
      
      usuario.senha_hash = nova_senha;
    }

    // Atualizar outros campos
    if (nome) usuario.nome = nome;
    if (especialidade) usuario.especialidade = especialidade;

    await usuario.save();

    res.json({
      success: true,
      message: 'Perfil atualizado com sucesso',
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        tipo: usuario.tipo,
        especialidade: usuario.especialidade,
        avatar_url: usuario.avatar_url
      }
    });

  } catch (error) {
    console.error('Erro ao atualizar perfil:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};