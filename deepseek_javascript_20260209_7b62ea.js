const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  // Obter token do header
  const authHeader = req.headers.authorization;
  
  if (!authHeader) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }

  // Formato: Bearer <token>
  const parts = authHeader.split(' ');
  
  if (parts.length !== 2) {
    return res.status(401).json({ error: 'Erro no token' });
  }

  const [scheme, token] = parts;
  
  if (!/^Bearer$/i.test(scheme)) {
    return res.status(401).json({ error: 'Token mal formatado' });
  }

  // Verificar token
  jwt.verify(token, process.env.JWT_SECRET || 'techunion-secret-key', (err, decoded) => {
    if (err) {
      return res.status(401).json({ error: 'Token inválido' });
    }

    // Adicionar dados do usuário à requisição
    req.userId = decoded.id;
    req.userTipo = decoded.tipo;
    
    next();
  });
};

const adminMiddleware = (req, res, next) => {
  if (req.userTipo !== 'admin') {
    return res.status(403).json({ error: 'Acesso restrito a administradores' });
  }
  next();
};

const tecnicoMiddleware = (req, res, next) => {
  if (!['admin', 'tecnico'].includes(req.userTipo)) {
    return res.status(403).json({ error: 'Acesso restrito a técnicos' });
  }
  next();
};

module.exports = {
  authMiddleware,
  adminMiddleware,
  tecnicoMiddleware
};