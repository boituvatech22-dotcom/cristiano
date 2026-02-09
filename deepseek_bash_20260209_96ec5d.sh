#!/bin/bash

echo "🚀 Instalando TechUnion Solutions 1.3.2"

# Verificar Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não encontrado. Instale Node.js 18+ primeiro."
    exit 1
fi

echo "✅ Node.js encontrado: $(node --version)"

# Verificar MySQL
if ! command -v mysql &> /dev/null; then
    echo "⚠️  MySQL não encontrado. Instale MySQL 8.0+ ou use Docker."
fi

# Instalar dependências do backend
echo "📦 Instalando dependências do backend..."
cd backend
npm install
cd ..

# Criar arquivo .env
if [ ! -f .env ]; then
    echo "📝 Criando arquivo .env..."
    cp .env.example .env
    echo "⚠️  Configure o arquivo .env com suas credenciais!"
fi

# Criar banco de dados
echo "🗄️  Criando banco de dados..."
mysql -u root -p -e "SOURCE database/techunion_db.sql" 2>/dev/null || {
    echo "⚠️  Não foi possível criar o banco automaticamente."
    echo "⚠️  Execute manualmente: mysql -u root -p < database/techunion_db.sql"
}

# Criar diretórios necessários
mkdir -p backend/uploads backend/logs frontend/uploads

echo ""
echo "✨ Instalação concluída!"
echo ""
echo "📋 Próximos passos:"
echo "1. Configure o arquivo .env com suas credenciais"
echo "2. Inicie o servidor: npm start (na pasta backend)"
echo "3. Acesse: http://localhost:3000"
echo "4. Login: admin@techunion.com / admin123"
echo ""
echo "🐳 Alternativa com Docker: docker-compose up -d"