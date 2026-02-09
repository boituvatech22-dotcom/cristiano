const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

const Diagnostico = sequelize.define('Diagnostico', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  codigo: {
    type: DataTypes.STRING(20),
    unique: true
  },
  marca: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  modelo: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  imei: {
    type: DataTypes.STRING(20)
  },
  sintomas: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  logs_uart: {
    type: DataTypes.TEXT
  },
  resultado_diagnostico: {
    type: DataTypes.TEXT
  },
  nivel_prioridade: {
    type: DataTypes.ENUM('baixa', 'media', 'alta', 'critica'),
    defaultValue: 'media'
  },
  status: {
    type: DataTypes.ENUM('pendente', 'em_andamento', 'concluido', 'cancelado'),
    defaultValue: 'pendente'
  },
  tipo_problema: {
    type: DataTypes.ENUM('hardware', 'software', 'ambos', 'desconhecido')
  },
  solucao_recomendada_id: {
    type: DataTypes.INTEGER,
    references: {
      model: 'solucoes',
      key: 'id'
    }
  },
  usuario_id: {
    type: DataTypes.INTEGER,
    references: {
      model: 'usuarios',
      key: 'id'
    }
  },
  data_conclusao: {
    type: DataTypes.DATE
  }
}, {
  tableName: 'diagnosticos',
  hooks: {
    beforeCreate: (diagnostico) => {
      if (!diagnostico.codigo) {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000);
        diagnostico.codigo = `DIAG-${timestamp}-${random}`;
      }
    }
  }
});

module.exports = Diagnostico;