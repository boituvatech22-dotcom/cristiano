const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

const Solucao = sequelize.define('Solucao', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  titulo: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  marca: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  modelo: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  falha: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  solucao: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  nivel_dificuldade: {
    type: DataTypes.ENUM('facil', 'medio', 'dificil'),
    defaultValue: 'medio'
  },
  tempo_estimado: {
    type: DataTypes.INTEGER // Em minutos
  },
  ferramentas_necessarias: {
    type: DataTypes.TEXT
  },
  imagens_url: {
    type: DataTypes.JSON
  },
  videos_url: {
    type: DataTypes.STRING(255)
  },
  acessos: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  eficacia: {
    type: DataTypes.INTEGER,
    defaultValue: 0 // 0-100%
  },
  tags: {
    type: DataTypes.JSON
  },
  usuario_id: {
    type: DataTypes.INTEGER,
    references: {
      model: 'usuarios',
      key: 'id'
    }
  }
}, {
  tableName: 'solucoes',
  indexes: [
    {
      fields: ['marca', 'modelo']
    },
    {
      fields: ['tags']
    }
  ]
});

module.exports = Solucao;