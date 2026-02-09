# 1. Clonar o projeto
git clone https://github.com/seu-usuario/techunion-solutions.git
cd techunion-solutions

# 2. Configurar banco de dados MySQL
mysql -u root -p < database/techunion_db.sql

# 3. Instalar dependências do backend
cd backend
npm install

# 4. Configurar variáveis de ambiente
cp .env.example .env
# Editar .env com suas configurações

# 5. Iniciar servidor
npm start

# 6. Acessar frontend
# Coloque os arquivos HTML em qualquer servidor web (Apache, Nginx, etc.)
# ou simplesmente abra o index.html no navegador