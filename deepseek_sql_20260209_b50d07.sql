-- Criar banco de dados
CREATE DATABASE IF NOT EXISTS techunion_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE techunion_db;

-- Tabela de usuários
CREATE TABLE usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    tipo ENUM('admin', 'tecnico', 'assistente') DEFAULT 'tecnico',
    especialidade VARCHAR(100),
    avatar_url VARCHAR(255),
    ativo BOOLEAN DEFAULT TRUE,
    ultimo_login DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_tipo (tipo)
);

-- Tabela de soluções
CREATE TABLE solucoes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    titulo VARCHAR(200) NOT NULL,
    marca VARCHAR(50) NOT NULL,
    modelo VARCHAR(100) NOT NULL,
    falha TEXT NOT NULL,
    solucao TEXT NOT NULL,
    nivel_dificuldade ENUM('facil', 'medio', 'dificil') DEFAULT 'medio',
    tempo_estimado INT,
    ferramentas_necessarias TEXT,
    imagens_url JSON,
    videos_url VARCHAR(255),
    acessos INT DEFAULT 0,
    eficacia INT DEFAULT 0,
    tags JSON,
    usuario_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
    INDEX idx_marca_modelo (marca, modelo),
    INDEX idx_tags ((CAST(tags AS CHAR(255)))),
    FULLTEXT idx_fulltext_search (titulo, marca, modelo, falha, solucao)
);

-- Tabela de diagnósticos
CREATE TABLE diagnosticos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    codigo VARCHAR(20) UNIQUE,
    marca VARCHAR(50) NOT NULL,
    modelo VARCHAR(100) NOT NULL,
    imei VARCHAR(20),
    sintomas TEXT NOT NULL,
    logs_uart TEXT,
    resultado_diagnostico TEXT,
    nivel_prioridade ENUM('baixa', 'media', 'alta', 'critica') DEFAULT 'media',
    status ENUM('pendente', 'em_andamento', 'concluido', 'cancelado') DEFAULT 'pendente',
    tipo_problema ENUM('hardware', 'software', 'ambos', 'desconhecido'),
    solucao_recomendada_id INT,
    usuario_id INT,
    data_conclusao DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (solucao_recomendada_id) REFERENCES solucoes(id) ON DELETE SET NULL,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
    INDEX idx_codigo (codigo),
    INDEX idx_status (status),
    INDEX idx_marca_modelo (marca, modelo)
);

-- Tabela de ordens de serviço
CREATE TABLE ordens_servico (
    id INT PRIMARY KEY AUTO_INCREMENT,
    numero_os VARCHAR(20) UNIQUE,
    cliente_nome VARCHAR(100) NOT NULL,
    cliente_telefone VARCHAR(20),
    cliente_email VARCHAR(100),
    aparelho_marca VARCHAR(50) NOT NULL,
    aparelho_modelo VARCHAR(100) NOT NULL,
    problema_descricao TEXT NOT NULL,
    diagnostico_id INT,
    status ENUM(
        'orcamento',
        'aprovado',
        'em_andamento',
        'aguardando_peca',
        'testes',
        'pronto',
        'entregue',
        'cancelado'
    ) DEFAULT 'orcamento',
    valor_orcamento DECIMAL(10,2),
    valor_final DECIMAL(10,2),
    data_entrada DATETIME DEFAULT CURRENT_TIMESTAMP,
    data_previsao DATETIME,
    data_saida DATETIME,
    observacoes TEXT,
    usuario_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (diagnostico_id) REFERENCES diagnosticos(id) ON DELETE SET NULL,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
    INDEX idx_numero_os (numero_os),
    INDEX idx_status (status),
    INDEX idx_cliente (cliente_nome),
    INDEX idx_data_entrada (data_entrada)
);

-- Tabela de logs do sistema
CREATE TABLE logs_sistema (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nivel ENUM('info', 'warn', 'error', 'debug') DEFAULT 'info',
    modulo VARCHAR(50),
    mensagem TEXT NOT NULL,
    usuario_id INT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_nivel (nivel),
    INDEX idx_modulo (modulo),
    INDEX idx_created_at (created_at),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL
);

-- Tabela de ferramentas utilizadas
CREATE TABLE ferramentas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    versao VARCHAR(20),
    tipo ENUM('software', 'hardware', 'utensilio'),
    descricao TEXT,
    compatibilidade JSON,
    download_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabela de vírus/adwares conhecidos
CREATE TABLE malware_database (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    tipo ENUM('virus', 'adware', 'spyware', 'ransomware', 'trojan'),
    sintomas TEXT,
    remocao TEXT,
    risco ENUM('baixo', 'medio', 'alto', 'critico'),
    plataforma ENUM('android', 'ios', 'windows', 'multi'),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_nome (nome),
    INDEX idx_tipo (tipo),
    INDEX idx_plataforma (plataforma)
);

-- Inserir usuário admin inicial
INSERT INTO usuarios (nome, email, senha_hash, tipo, especialidade) VALUES
('Administrador', 'admin@techunion.com', '$2a$10$N9qo8uLOickgx2ZMRZoMy.MrqK.6FzY6Lw7JAYyY6Lq3o5Q2JQ6/W', 'admin', 'Sistemas');

-- Inserir algumas soluções exemplo
INSERT INTO solucoes (titulo, marca, modelo, falha, solucao, nivel_dificuldade, tempo_estimado, tags, usuario_id) VALUES
('Samsung Galaxy A10 não liga', 'Samsung', 'Galaxy A10', 'Aparelho não liga após queda', '1. Verificar bateria com multímetro\n2. Testar carregador original\n3. Substituir conector de carga se necessário\n4. Verificar curto na placa mãe', 'medio', 30, '["bateria", "não-liga", "queda"]', 1),
('Xiaomi Redmi Note 9 touch não funciona', 'Xiaomi', 'Redmi Note 9', 'Tela não responde ao toque após troca de tela', '1. Verificar conexão do flex da tela\n2. Testar touch em modo recovery\n3. Calibrar touch via engineering mode\n4. Substituir tela novamente se necessário', 'facil', 20, '["touch", "tela", "xiaomi"]', 1),
('Motorola Moto G7 sem sinal', 'Motorola', 'Moto G7', 'Aparelho não pega sinal de operadora', '1. Verificar se IMEI está válido\n2. Testar com diferentes chips\n3. Verificar antena interna\n4. Reparar solda do conector da antena', 'dificil', 45, '["sinal", "imei", "antena"]', 1);

-- Inserir ferramentas
INSERT INTO ferramentas (nome, versao, tipo, descricao, compatibilidade) VALUES
('TechUnion UART Tool', '1.3.2', 'software', 'Ferramenta de depuração serial para diagnóstico avançado', '["Windows 10", "Windows 11"]'),
('Mediatek Flash Tool', '2023', 'software', 'Ferramenta para flash de dispositivos MediaTek', '["Windows 10/11 64-bit"]'),
('FRP Samsung Remover', '3.4', 'software', 'Remoção de Factory Reset Protection em Samsung', '["Android 5-13"]'),
('Xiaomi MIUI Toolbox', '2.1', 'software', 'Ferramentas exclusivas para dispositivos Xiaomi', '["MIUI 10-14"]');

-- Inserir malware conhecidos
INSERT INTO malware_database (nome, tipo, sintomas, remocao, risco, plataforma) VALUES
('HiddenAds', 'adware', 'Anúncios invasivos, bateria drena rápido, apps não solicitados', '1. Boot em modo seguro\n2. Remover apps suspeitos\n3. Usar TechUnion Adware Remover\n4. Reset de fábrica', 'medio', 'android'),
('Joker', 'trojan', 'Assinaturas não autorizadas, cobranças na fatura, SMS suspeitos', '1. Revogar permissões de SMS\n2. Remover apps desconhecidos\n3. Verificar assinaturas\n4. Scanner completo', 'alto', 'android'),
('xHelper', 'malware', 'Reinstalação automática, notificações falsas, desempenho lento', '1. Remover via ADB\n2. Format /system\n3. Flash ROM limpa', 'critico', 'android');