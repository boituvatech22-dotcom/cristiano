# 1. Clonar o projeto
git clone https://github.com/seu-usuario/techunion-solutions.git
cd techunion-solutions

# 2. Configurar variáveis de ambiente
cp .env.example .env
# Editar .env com suas configurações

# 3. Iniciar todos os serviços
docker-compose up -d

# 4. Acessar aplicação
# Backend: http://localhost:3000
# Frontend: http://localhost:8080
# phpMyAdmin: http://localhost:8081