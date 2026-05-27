(function () {
    const STORAGE_USUARIO_LOGADO = "usuarioLogado";

    function lerUsuarioSalvo() {
        try {
            const dados = localStorage.getItem(STORAGE_USUARIO_LOGADO);
            return dados ? JSON.parse(dados) : null;
        } catch (error) {
            localStorage.removeItem(STORAGE_USUARIO_LOGADO);
            return null;
        }
    }

    function salvarUsuario(usuario) {
        if (usuario && typeof usuario === "object") {
            localStorage.setItem(STORAGE_USUARIO_LOGADO, JSON.stringify(usuario));
        }
    }

    async function obterCsrfToken() {
        const usuario = lerUsuarioSalvo();

        if (usuario && usuario.csrf_token) {
            return usuario.csrf_token;
        }

        try {
            const response = await fetch("backend/auth/me.php", {
                credentials: "include",
                headers: {
                    "Accept": "application/json"
                }
            });
            const dados = await response.json();

            if (response.ok && dados.success && dados.data) {
                salvarUsuario(dados.data);
                return dados.data.csrf_token || "";
            }
        } catch (error) {}

        return "";
    }

    async function criarHeaders(headers) {
        const token = await obterCsrfToken();
        const headersFinais = Object.assign({
            "Accept": "application/json"
        }, headers || {});

        if (token) {
            headersFinais["X-CSRF-Token"] = token;
        }

        return headersFinais;
    }

    window.PrecoHubSecurity = {
        criarHeaders: criarHeaders,
        obterCsrfToken: obterCsrfToken,
        salvarUsuario: salvarUsuario
    };
})();
