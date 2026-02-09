const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

const OrdemServico = sequelize.define('OrdemServico', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  numero_os: {
    type: DataTypes.STRING(20),
    unique: true
  },
  cliente_nome: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  cliente_telefone: {
    type: DataTypes.STRING(20)
  },
  cliente_email: {
    type: DataTypes.STRING(100)
  },
  aparelho_marca: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  aparelho_modelo: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  problema_descricao: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  diagnostico_id: {
    type: DataTypes.INTEGER,
    references: {
      model: 'diagnosticos',
      key: 'id'
    }
  },
  status: {
    type: DataTypes.ENUM(
      'orcamento',
      'aprovado',
      'em_andamento',
      'aguardando_peca',
      'testes',
      'pronto',
      'entregue',
      'cancelado'
    ),
    defaultValue: 'orcamento'
  },
  valor_orcamento: {
    type: DataTypes.DECIMAL(10, 2)
  },
  valor_final: {
    type: DataTypes.DECIMAL(10, 2)
  },
  data_entrada: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  data_previsao: {
    type: DataTypes.DATE
  },
  data_saida: {
    type: DataTypes.DATE
  },
  observacoes: {
    type: DataTypes.TEXT
  },
  usuario_id: {
    type: DataTypes.INTEGER,
    references: {
      model: 'usuarios',
      key: 'id'
    }
  }
}, {
  tableName: 'ordens_servico',
  hooks: {
    beforeCreate: (os) => {
      if (!os.numero_os) {
        const year = new Date().getFullYear();
        const random = Math.floor(Math.random() * 10000);
        os.numero_os = `OS-${year}-${String(random).padStart(4, '0')}`;
      }
    }
  }
});

module.exports = OrdemServico;