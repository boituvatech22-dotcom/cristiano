const { app, BrowserWindow, Menu, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const Store = require('electron-store');

// Configuração de armazenamento
const store = new Store();

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        icon: path.join(__dirname, 'assets/icon.ico'),
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
            enableRemoteModule: true
        },
        show: false,
        autoHideMenuBar: true
    });

    // Carregar interface
    mainWindow.loadFile('index.html');

    // Mostrar quando estiver pronto
    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
        
        // Verificar se é primeira execução
        if (!store.get('firstRun')) {
            store.set('firstRun', true);
            mostrarBoasVindas();
        }
    });

    // Criar menu personalizado
    criarMenu();

    // Fechar todas as janelas ao sair
    mainWindow.on('closed', function () {
        mainWindow = null;
    });
}

// Menu da aplicação
function criarMenu() {
    const template = [
        {
            label: 'Arquivo',
            submenu: [
                {
                    label: 'Nova Ordem de Serviço',
                    click: () => mainWindow.webContents.send('nova-os')
                },
                {
                    label: 'Importar Dados',
                    click: importarDados
                },
                {
                    label: 'Exportar Dados',
                    click: exportarDados
                },
                { type: 'separator' },
                {
                    label: 'Sair',
                    accelerator: 'Ctrl+Q',
                    click: () => app.quit()
                }
            ]
        },
        {
            label: 'Ferramentas',
            submenu: [
                {
                    label: 'Diagnóstico Avançado',
                    click: () => mainWindow.webContents.send('abrir-modulo', 'diagnostico')
                },
                {
                    label: 'Banco de Soluções',
                    click: () => mainWindow.webContents.send('abrir-modulo', 'solucoes')
                },
                {
                    label: 'UART Tool',
                    click: () => mainWindow.webContents.send('abrir-modulo', 'uart')
                },
                {
                    label: 'Remoção de Vírus',
                    click: () => mainWindow.webContents.send('abrir-modulo', 'virus')
                }
            ]
        },
        {
            label: 'Ajuda',
            submenu: [
                {
                    label: 'Documentação',
                    click: abrirDocumentacao
                },
                {
                    label: 'Atualizar Banco de Dados',
                    click: atualizarBancoDados
                },
                { type: 'separator' },
                {
                    label: 'Sobre',
                    click: mostrarSobre
                }
            ]
        }
    ];

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
}

// Funções do menu
function mostrarBoasVindas() {
    dialog.showMessageBox(mainWindow, {
        type: 'info',
        title: 'Bem-vindo ao TechUnion Solutions',
        message: 'Sistema Profissional para Técnicos',
        detail: 'Versão 1.3.2 - Modo Offline\n\nO sistema está pronto para uso! Todas as funcionalidades estão disponíveis localmente.',
        buttons: ['OK']
    });
}

function importarDados() {
    dialog.showOpenDialog(mainWindow, {
        properties: ['openFile'],
        filters: [
            { name: 'JSON Files', extensions: ['json'] },
            { name: 'All Files', extensions: ['*'] }
        ]
    }).then(result => {
        if (!result.canceled) {
            const filePath = result.filePaths[0];
            try {
                const data = fs.readFileSync(filePath, 'utf8');
                store.set('dados_importados', JSON.parse(data));
                mainWindow.webContents.send('dados-importados', JSON.parse(data));
                
                dialog.showMessageBox(mainWindow, {
                    type: 'info',
                    message: 'Dados importados com sucesso!',
                    buttons: ['OK']
                });
            } catch (error) {
                dialog.showErrorBox('Erro', 'Não foi possível importar os dados.');
            }
        }
    });
}

function exportarDados() {
    dialog.showSaveDialog(mainWindow, {
        defaultPath: `techunion_backup_${new Date().toISOString().split('T')[0]}.json`,
        filters: [
            { name: 'JSON Files', extensions: ['json'] }
        ]
    }).then(result => {
        if (!result.canceled) {
            const dados = store.get('dados_sistema') || {};
            fs.writeFileSync(result.filePath, JSON.stringify(dados, null, 2));
            
            dialog.showMessageBox(mainWindow, {
                type: 'info',
                message: 'Dados exportados com sucesso!',
                buttons: ['OK']
            });
        }
    });
}

function abrirDocumentacao() {
    const docPath = path.join(__dirname, 'Documentacao', 'Manual_Tecnico.pdf');
    if (fs.existsSync(docPath)) {
        require('child_process').exec(`start "" "${docPath}"`);
    } else {
        dialog.showMessageBox(mainWindow, {
            type: 'warning',
            message: 'Documentação não encontrada',
            buttons: ['OK']
        });
    }
}

function atualizarBancoDados() {
    dialog.showMessageBox(mainWindow, {
        type: 'info',
        message: 'Atualização do Banco de Dados',
        detail: 'Esta funcionalidade requer conexão com a internet para baixar as últimas soluções.',
        buttons: ['Atualizar Agora', 'Cancelar']
    }).then(result => {
        if (result.response === 0) {
            // Lógica para atualizar banco de dados online
            mainWindow.webContents.send('iniciar-atualizacao');
        }
    });
}

function mostrarSobre() {
    dialog.showMessageBox(mainWindow, {
        type: 'info',
        title: 'Sobre o TechUnion Solutions',
        message: 'TechUnion Solutions 1.3.2',
        detail: 'Sistema Profissional Offline para Técnicos\n\n' +
                'Funcionalidades:\n' +
                '• Diagnóstico avançado com UART\n' +
                '• +2000 soluções organizadas\n' +
                '• Sistema completo de OS\n' +
                '• Remoção de vírus e adwares\n' +
                '• Ferramentas específicas por fabricante\n\n' +
                'Compatível com Windows 10/11 64-bit\n' +
                '© 2023 TechUnion Solutions',
        buttons: ['OK']
    });
}

// Inicializar aplicação
app.whenReady().then(createWindow);

app.on('window-all-closed', function () {
    if (process.platform !== 'darwin') app.quit();
});

app.on('activate', function () {
    if (mainWindow === null) createWindow();
});

// IPC Handlers
ipcMain.on('salvar-dados', (event, dados) => {
    store.set('dados_sistema', dados);
});

ipcMain.on('carregar-dados', (event) => {
    const dados = store.get('dados_sistema') || {};
    event.reply('dados-carregados', dados);
});

ipcMain.on('abrir-pasta', (event, pasta) => {
    const fullPath = path.join(app.getPath('documents'), 'TechUnion', pasta);
    require('child_process').exec(`explorer "${fullPath}"`);
});