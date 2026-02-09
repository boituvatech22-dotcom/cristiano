const sequelize = require('../../config/database');
const Usuario = require('./Usuario');
const Solucao = require('./Solucao');
const Diagnostico = require('./Diagnostico');
const OrdemServico = require('./OrdemServico');

// Definição das relações
Usuario.hasMany(Solucao, { foreignKey: 'usuario_id' });
Solucao.belongsTo(Usuario, { foreignKey: 'usuario_id' });

Usuario.hasMany(Diagnostico, { foreignKey: 'usuario_id' });
Diagnostico.belongsTo(Usuario, { foreignKey: 'usuario_id' });

Usuario.hasMany(OrdemServico, { foreignKey: 'usuario_id' });
OrdemServico.belongsTo(Usuario, { foreignKey: 'usuario_id' });

Diagnostico.belongsTo(Solucao, { foreignKey: 'solucao_recomendada_id' });
Solucao.hasMany(Diagnostico, { foreignKey: 'solucao_recomendada_id' });

Diagnostico.hasOne(OrdemServico, { foreignKey: 'diagnostico_id' });
OrdemServico.belongsTo(Diagnostico, { foreignKey: 'diagnostico_id' });

module.exports = {
  sequelize,
  Usuario,
  Solucao,
  Diagnostico,
  OrdemServico
};