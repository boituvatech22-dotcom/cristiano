class DashboardService {
    constructor() {
        this.auth = auth;
    }

    async carregarEstatisticas() {
        try {
            // Carregar dados do dashboard
            const [solucoesRes, diagnosticosRes, osRes] = await Promise.all([
                fetch(`${auth.apiBase}/solucoes?limit=5`),
                fetch(`${auth.apiBase}/diagnosticos/estatisticas`, {
                    headers: auth.getAuthHeader()
                }),
                fetch(`${auth.apiBase}/ordens-servico/estatisticas`, {
                    headers: auth.getAuthHeader()
                })
            ]);

            const solucoesData = await solucoesRes.json();
            const diagnosticosData = await diagnosticosRes.json();
            const osData = await osRes.json();

            return {
                totalSolucoes: solucoesData.total || 0,
                diagnosticosHoje: diagnosticosData.hoje || 0,
                osAtivas: osData.ativas || 0,
                virusRemovidos: diagnosticosData.virus_removidos || 0,
                ultimasSolucoes: solucoesData.solucoes || []
            };
        } catch (error) {
            console.error('Erro ao carregar estatísticas:', error);
            return null;
        }
    }

    async realizarDiagnostico(dados) {
        try {
            const response = await auth.fetchWithAuth('/diagnosticos', {
                method: 'POST',
                body: JSON.stringify(dados)
            });

            return await response.json();
        } catch (error) {
            console.error('Erro ao realizar diagnóstico:', error);
            throw error;
        }
    }

    async criarOrdemServico(dados) {
        try {
            const response = await auth.fetchWithAuth('/ordens-servico', {
                method: 'POST',
                body: JSON.stringify(dados)
            });

            return await response.json();
        } catch (error) {
            console.error('Erro ao criar ordem de serviço:', error);
            throw error;
        }
    }

    async buscarSolucoes(filtros = {}) {
        try {
            const queryString = new URLSearchParams(filtros).toString();
            const response = await fetch(`${auth.apiBase}/solucoes?${queryString}`);
            return await response.json();
        } catch (error) {
            console.error('Erro ao buscar soluções:', error);
            throw error;
        }
    }

    async conectarUART(porta, baudRate) {
        // Simulação de conexão UART via WebSocket
        const socket = io('http://localhost:3000');
        
        socket.emit('uart-connect', { porta, baudRate });
        
        socket.on('uart-data', (data) => {
            this.atualizarTerminalUART(data);
        });

        socket.on('uart-error', (error) => {
            console.error('Erro UART:', error);
        });

        return socket;
    }

    atualizarTerminalUART(data) {
        const terminal = document.getElementById('uart-terminal');
        if (terminal) {
            terminal.innerHTML += `<div>> ${data}</div>`;
            terminal.scrollTop = terminal.scrollHeight;
        }
    }
}

const dashboard = new DashboardService();