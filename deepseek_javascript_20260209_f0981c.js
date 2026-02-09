const app = require('./app');
const { sequelize } = require('./src/models');

const PORT = process.env.PORT || 3000;

// Sincronizar banco de dados e iniciar servidor
sequelize.sync({ alter: true })
  .then(() => {
    console.log('✅ Banco de dados sincronizado');
    
    const server = app.listen(PORT, () => {
      console.log(`🚀 Servidor rodando na porta ${PORT}`);
      console.log(`📡 URL: http://localhost:${PORT}`);
    });

    // Configurar Socket.io para logs em tempo real
    const io = require('socket.io')(server, {
      cors: {
        origin: "http://localhost:8080",
        methods: ["GET", "POST"]
      }
    });

    io.on('connection', (socket) => {
      console.log('🔌 Nova conexão Socket.io');
      
      socket.on('uart-data', (data) => {
        // Broadcast dados UART para outros clientes
        socket.broadcast.emit('uart-update', data);
      });
      
      socket.on('diagnostico-update', (data) => {
        // Atualizações de diagnóstico em tempo real
        socket.broadcast.emit('novo-diagnostico', data);
      });
    });
    
    app.set('socketio', io);
  })
  .catch(err => {
    console.error('❌ Erro ao sincronizar banco de dados:', err);
  });