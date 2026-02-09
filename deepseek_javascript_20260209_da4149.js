class AuthService {
    constructor() {
        this.token = localStorage.getItem('techunion_token');
        this.usuario = JSON.parse(localStorage.getItem('techunion_usuario') || 'null');
        this.apiBase = 'http://localhost:3000/api';
    }

    async login(email, senha) {
        try {
            const response = await fetch(`${this.apiBase}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, senha })
            });

            const data = await response.json();

            if (data.success) {
                this.token = data.token;
                this.usuario = data.usuario;
                
                localStorage.setItem('techunion_token', data.token);
                localStorage.setItem('techunion_usuario', JSON.stringify(data.usuario));
                
                return { success: true, usuario: data.usuario };
            } else {
                return { success: false, error: data.error || 'Erro no login' };
            }
        } catch (error) {
            console.error('Erro no login:', error);
            return { success: false, error: 'Erro de conexão' };
        }
    }

    logout() {
        this.token = null;
        this.usuario = null;
        localStorage.removeItem('techunion_token');
        localStorage.removeItem('techunion_usuario');
        window.location.href = '/login.html';
    }

    isAuthenticated() {
        return !!this.token;
    }

    isAdmin() {
        return this.usuario && this.usuario.tipo === 'admin';
    }

    isTecnico() {
        return this.usuario && ['admin', 'tecnico'].includes(this.usuario.tipo);
    }

    getAuthHeader() {
        return {
            'Authorization': `Bearer ${this.token}`,
            'Content-Type': 'application/json'
        };
    }

    async fetchWithAuth(url, options = {}) {
        const headers = {
            ...this.getAuthHeader(),
            ...options.headers
        };

        const response = await fetch(`${this.apiBase}${url}`, {
            ...options,
            headers
        });

        if (response.status === 401) {
            this.logout();
            throw new Error('Sessão expirada');
        }

        return response;
    }
}

const auth = new AuthService();