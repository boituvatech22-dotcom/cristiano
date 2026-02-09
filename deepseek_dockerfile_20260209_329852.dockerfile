FROM node:18-alpine

WORKDIR /app

# Instalar dependências
COPY package*.json ./
RUN npm ci --only=production

# Copiar código fonte
COPY . .

# Criar diretório de uploads
RUN mkdir -p uploads logs

# Expor porta
EXPOSE 3000

# Comando de inicialização
CMD ["node", "src/server.js"]