(function () {
    var STORAGE_USUARIO_LOGADO = "usuarioLogado";
    var ADMIN_EMAIL = "admin@gmail.com";
    var API_TROCAR_SENHA = "backend/auth/trocar-senha.php";
    var DURACAO_ANIMACAO_CAIXA = 180;
    var timeoutFecharCaixa = null;

    function obterElemento(id) {
        return document.getElementById(id);
    }

    function usuarioEhAdmin(usuario) {
        var email = usuario && usuario.email ? usuario.email.toLowerCase() : "";
        return email === ADMIN_EMAIL;
    }

    function paginaAdminAtual() {
        return document.body && document.body.dataset.adminPage === "true";
    }

    function navegarComTransicao(destino, substituir) {
        if (window.PrecoHubTransitions && typeof window.PrecoHubTransitions.go === "function") {
            window.PrecoHubTransitions.go(destino, { replace: Boolean(substituir) });
            return;
        }

        if (substituir) {
            window.location.replace(destino);
        } else {
            window.location.href = destino;
        }
    }

    function animarEntradaInterface(elemento, opcoes) {
        if (window.PrecoHubUIMotion && typeof window.PrecoHubUIMotion.enter === "function") {
            return window.PrecoHubUIMotion.enter(elemento, opcoes);
        }

        return Promise.resolve();
    }

    function animarSaidaInterface(elemento, opcoes) {
        if (window.PrecoHubUIMotion && typeof window.PrecoHubUIMotion.leave === "function") {
            return window.PrecoHubUIMotion.leave(elemento, opcoes);
        }

        return Promise.resolve();
    }

    function obterUsuarioSalvo() {
        var dados = localStorage.getItem(STORAGE_USUARIO_LOGADO);

        if (!dados) {
            return null;
        }

        try {
            return JSON.parse(dados);
        } catch (error) {
            localStorage.removeItem(STORAGE_USUARIO_LOGADO);
            return null;
        }
    }

    function redirecionarSeAcessoAdminInvalido(usuario) {
        if (!paginaAdminAtual()) {
            return false;
        }

        if (!usuario) {
            navegarComTransicao("login.html", true);
            return true;
        }

        if (!usuarioEhAdmin(usuario)) {
            navegarComTransicao("index.html", true);
            return true;
        }

        return false;
    }

    function obterIniciais(usuario) {
        var nome = usuario && usuario.nome ? usuario.nome.trim() : "";
        var email = usuario && usuario.email ? usuario.email.trim() : "";
        var base = nome || email || "Usuario";

        return base
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map(function (parte) {
                return parte.charAt(0).toUpperCase();
            })
            .join("");
    }

    function fecharCaixa() {
        var botaoPerfil = obterElemento("botaoPerfil");
        var caixaPerfil = obterElemento("caixaPerfil");

        if (caixaPerfil && !caixaPerfil.classList.contains("d-none")) {
            window.clearTimeout(timeoutFecharCaixa);
            caixaPerfil.dataset.perfilAberta = "0";

            if (window.PrecoHubUIMotion) {
                animarSaidaInterface(caixaPerfil, {
                    distancia: -6,
                    escala: 0.985,
                    duracao: DURACAO_ANIMACAO_CAIXA
                }).then(function () {
                    if (caixaPerfil.dataset.perfilAberta !== "1") {
                        caixaPerfil.classList.remove("perfil-caixa-aberta");
                        caixaPerfil.classList.add("d-none");
                    }
                });
            } else {
                caixaPerfil.classList.remove("perfil-caixa-aberta");
                timeoutFecharCaixa = window.setTimeout(function () {
                    caixaPerfil.classList.add("d-none");
                }, DURACAO_ANIMACAO_CAIXA);
            }
        }

        if (botaoPerfil) {
            botaoPerfil.setAttribute("aria-expanded", "false");
        }
    }

    function animarFormularioSenha(formTrocarSenha, deveAbrir) {
        if (!formTrocarSenha) {
            return;
        }

        if (deveAbrir) {
            formTrocarSenha.classList.remove("d-none");
            animarEntradaInterface(formTrocarSenha, {
                distancia: 6,
                escala: 0.99,
                duracao: 170
            });
            return;
        }

        animarSaidaInterface(formTrocarSenha, {
            distancia: -4,
            escala: 0.99,
            duracao: 140
        }).then(function () {
            if (formTrocarSenha.dataset.senhaAberta !== "1") {
                formTrocarSenha.classList.add("d-none");
            }
        });
    }

    function alternarFormularioSenha(formTrocarSenha) {
        var deveAbrir;

        if (!formTrocarSenha) {
            return;
        }

        deveAbrir = formTrocarSenha.classList.contains("d-none");
        formTrocarSenha.dataset.senhaAberta = deveAbrir ? "1" : "0";
        animarFormularioSenha(formTrocarSenha, deveAbrir);
    }

    function abrirCaixa() {
        var botaoPerfil = obterElemento("botaoPerfil");
        var caixaPerfil = obterElemento("caixaPerfil");

        if (!botaoPerfil || !caixaPerfil) {
            return;
        }

        window.clearTimeout(timeoutFecharCaixa);
        caixaPerfil.dataset.perfilAberta = "1";
        caixaPerfil.classList.remove("d-none");

        window.requestAnimationFrame(function () {
            caixaPerfil.classList.add("perfil-caixa-aberta");
            animarEntradaInterface(caixaPerfil, {
                distancia: 8,
                escala: 0.985,
                duracao: DURACAO_ANIMACAO_CAIXA
            });
        });

        botaoPerfil.setAttribute("aria-expanded", "true");
    }

    function alternarCaixa() {
        var botaoPerfil = obterElemento("botaoPerfil");
        var caixaPerfil = obterElemento("caixaPerfil");

        if (!botaoPerfil || !caixaPerfil) {
            return;
        }

        var estaAberta = !caixaPerfil.classList.contains("d-none") &&
            caixaPerfil.classList.contains("perfil-caixa-aberta");

        if (estaAberta) {
            fecharCaixa();
        } else {
            abrirCaixa();
        }
    }

    function mostrarEntrar() {
        var botaoEntrar = obterElemento("botaoEntrar");
        var botaoPerfil = obterElemento("botaoPerfil");
        var caixaPerfil = obterElemento("caixaPerfil");
        var botaoAdmin = obterElemento("botaoAdmin");

        localStorage.removeItem(STORAGE_USUARIO_LOGADO);
        
        // Ocultar abas de admin para usuários não-logados
        var navLinks = document.querySelectorAll(".navbar-nav .nav-item");
        navLinks.forEach(function(navItem) {
            var link = navItem.querySelector("a");
            if (link) {
                var href = link.getAttribute("href");
                var isAbaProduto = href && (href.includes("adicionar-produto") || href.includes("importar") || href.includes("visualizador"));
                
                if (isAbaProduto) {
                    navItem.classList.add("d-none");
                }
            }
        });

        if (botaoEntrar) {
            botaoEntrar.classList.remove("d-none");
        }

        if (botaoPerfil) {
            botaoPerfil.classList.add("d-none");
            botaoPerfil.setAttribute("aria-expanded", "false");
        }

        if (caixaPerfil) {
            window.clearTimeout(timeoutFecharCaixa);
            caixaPerfil.classList.remove("perfil-caixa-aberta");
            caixaPerfil.classList.add("d-none");
        }

        if (botaoAdmin) {
            botaoAdmin.remove();
        }
    }

    function preencherPerfil(usuario) {
        garantirPerfilCompleto();
        atualizarContadorLista(usuario.total_itens_lista || 0);

        var nome = usuario.nome || "Usuario";
        var email = usuario.email || "Email nao informado";
        var primeiroNome = nome.split(" ")[0] || "Perfil";
        var iniciais = obterIniciais(usuario);
        var campos = {
            perfilAvatar: iniciais,
            perfilAvatarGrande: iniciais,
            perfilNomeCurto: primeiroNome,
            perfilNomeTopo: nome,
            perfilNome: nome,
            perfilEmail: email
        };

        Object.keys(campos).forEach(function (id) {
            var elemento = obterElemento(id);

            if (elemento) {
                elemento.textContent = campos[id];
            }
        });
    }

    function atualizarContadorLista(total) {
        var linkLista = Array.from(document.querySelectorAll(".navbar-nav a")).find(function (link) {
            return (link.getAttribute("href") || "").includes("lista.html");
        });

        if (!linkLista) {
            return;
        }

        var badge = linkLista.querySelector(".contador-lista-nav");

        if (!badge) {
            badge = document.createElement("span");
            badge.className = "contador-lista-nav badge bg-caramelo text-dark ms-2";
            linkLista.appendChild(badge);
        }

        badge.textContent = String(total);
        badge.classList.toggle("d-none", Number(total) <= 0);
    }

    function garantirPerfilCompleto() {
        var caixaPerfil = obterElemento("caixaPerfil");
        var botaoSair = obterElemento("botaoSair");

        if (!caixaPerfil || !botaoSair || obterElemento("botaoTrocarSenha")) {
            return;
        }

        var complemento = document.createElement("div");
        complemento.innerHTML = `
            <button class="btn btn-outline-secondary w-100 mt-3" id="botaoTrocarSenha" type="button">
                Trocar senha
            </button>

            <form id="formTrocarSenha" class="perfil-senha-form d-none mt-3">
                <input type="password" class="form-control mb-2" id="senhaAtualPerfil" placeholder="Senha atual" required>
                <input type="password" class="form-control mb-2" id="novaSenhaPerfil" placeholder="Nova senha" minlength="4" required>
                <button class="btn btn-laranja w-100" type="submit">Salvar senha</button>
                <small class="d-block mt-2 text-muted" id="mensagemSenhaPerfil"></small>
            </form>
        `;

        caixaPerfil.insertBefore(complemento, botaoSair);
    }

    function controlarAbasAdmin(usuario) {
        var isAdmin = usuarioEhAdmin(usuario);
        var navLinks = document.querySelectorAll(".navbar-nav .nav-item");
        
        navLinks.forEach(function(navItem) {
            var link = navItem.querySelector("a");
            if (link) {
                var href = link.getAttribute("href");
                var isAbaProduto = href && (href.includes("adicionar-produto") || href.includes("importar") || href.includes("visualizador"));
                
                if (isAbaProduto) {
                    if (isAdmin) {
                        navItem.classList.remove("d-none");
                    } else {
                        navItem.classList.add("d-none");
                    }
                }
            }
        });
    }

    function controlarAtalhoAdmin(usuario) {
        var caixaPerfil = obterElemento("caixaPerfil");
        var botaoSair = obterElemento("botaoSair");
        var botaoAdmin = obterElemento("botaoAdmin");
        var deveMostrarAtalho = usuarioEhAdmin(usuario) && !paginaAdminAtual();

        if (!caixaPerfil || !botaoSair) {
            return;
        }

        if (!deveMostrarAtalho) {
            if (botaoAdmin) {
                botaoAdmin.remove();
            }
            return;
        }

        if (!botaoAdmin) {
            botaoAdmin = document.createElement("a");
            botaoAdmin.id = "botaoAdmin";
            botaoAdmin.className = "btn btn-outline-primary w-100 mt-3";
            botaoAdmin.href = "adicionar-produto.html";
            botaoAdmin.textContent = "Voltar para o admin";
            caixaPerfil.insertBefore(botaoAdmin, botaoSair);
        }
    }

    function mostrarPerfil(usuario) {
        var botaoEntrar = obterElemento("botaoEntrar");
        var botaoPerfil = obterElemento("botaoPerfil");

        preencherPerfil(usuario);
        controlarAbasAdmin(usuario);
        controlarAtalhoAdmin(usuario);
        localStorage.setItem(STORAGE_USUARIO_LOGADO, JSON.stringify(usuario));
        registrarEventos();

        if (botaoEntrar) {
            botaoEntrar.classList.add("d-none");
        }

        if (botaoPerfil) {
            botaoPerfil.classList.remove("d-none");
        }
    }

    async function buscarUsuarioDaSessao() {
        var response = await fetch("backend/auth/me.php", {
            credentials: "include",
            headers: {
                "Accept": "application/json"
            }
        });
        var data = await response.json();

        if (!response.ok || !data.success) {
            return null;
        }

        return data.data;
    }

    async function atualizarPerfilDaSessao() {
        try {
            var usuario = await buscarUsuarioDaSessao();

            if (usuario) {
                mostrarPerfil(usuario);
            }
        } catch (error) {
            console.error(error);
        }
    }

    async function enviarTrocaSenha(event) {
        event.preventDefault();

        var senhaAtual = obterElemento("senhaAtualPerfil");
        var novaSenha = obterElemento("novaSenhaPerfil");
        var mensagem = obterElemento("mensagemSenhaPerfil");

        if (!senhaAtual || !novaSenha || !mensagem) {
            return;
        }

        mensagem.textContent = "Salvando...";

        try {
            var headers = window.PrecoHubSecurity
                ? await window.PrecoHubSecurity.criarHeaders()
                : {
                    "Accept": "application/json"
                };

            var response = await fetch(API_TROCAR_SENHA, {
                method: "POST",
                credentials: "include",
                headers: headers,
                body: new URLSearchParams({
                    senha_atual: senhaAtual.value,
                    nova_senha: novaSenha.value
                })
            });
            var data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Nao foi possivel trocar a senha.");
            }

            senhaAtual.value = "";
            novaSenha.value = "";
            mensagem.textContent = data.message || "Senha alterada com sucesso.";
        } catch (error) {
            mensagem.textContent = error.message;
        }
    }

    async function sairDaConta() {
        try {
            var headers = window.PrecoHubSecurity
                ? await window.PrecoHubSecurity.criarHeaders()
                : {
                    "Accept": "application/json"
                };

            await fetch("backend/auth/logout.php", {
                method: "POST",
                credentials: "include",
                headers: headers
            });
        } catch (error) {
            console.error(error);
        }

        fecharCaixa();
        mostrarEntrar();

        if (window.location.pathname.endsWith("/index.html") || window.location.pathname.endsWith("/")) {
            window.location.reload();
            return;
        }

        navegarComTransicao("index.html");
    }

    function registrarEventos() {
        var botaoPerfil = obterElemento("botaoPerfil");
        var caixaPerfil = obterElemento("caixaPerfil");
        var botaoSair = obterElemento("botaoSair");
        var botaoTrocarSenha = obterElemento("botaoTrocarSenha");
        var formTrocarSenha = obterElemento("formTrocarSenha");

        if (botaoPerfil && !botaoPerfil.dataset.perfilEvento) {
            botaoPerfil.dataset.perfilEvento = "true";
            botaoPerfil.addEventListener("click", function (event) {
                event.stopPropagation();
                alternarCaixa();
            });
        }

        if (caixaPerfil && !caixaPerfil.dataset.perfilEvento) {
            caixaPerfil.dataset.perfilEvento = "true";
            caixaPerfil.addEventListener("click", function (event) {
                event.stopPropagation();
            });
        }

        if (botaoSair && !botaoSair.dataset.perfilEvento) {
            botaoSair.dataset.perfilEvento = "true";
            botaoSair.addEventListener("click", sairDaConta);
        }

        if (botaoTrocarSenha && !botaoTrocarSenha.dataset.perfilEvento) {
            botaoTrocarSenha.dataset.perfilEvento = "true";
            botaoTrocarSenha.addEventListener("click", function () {
                alternarFormularioSenha(formTrocarSenha);
            });
        }

        if (formTrocarSenha && !formTrocarSenha.dataset.perfilEvento) {
            formTrocarSenha.dataset.perfilEvento = "true";
            formTrocarSenha.addEventListener("submit", enviarTrocaSenha);
        }

        if (!document.body.dataset.perfilEventosGlobais) {
            document.body.dataset.perfilEventosGlobais = "true";
            document.addEventListener("click", fecharCaixa);
            document.addEventListener("keydown", function (event) {
                if (event.key === "Escape") {
                    fecharCaixa();
                }
            });
        }
    }

    async function ativarPerfil() {
        if (!obterElemento("botaoEntrar") || !obterElemento("botaoPerfil")) {
            return;
        }

        registrarEventos();

        var usuarioSalvo = obterUsuarioSalvo();

        if (usuarioSalvo) {
            mostrarPerfil(usuarioSalvo);
        } else {
            mostrarEntrar();
        }

        try {
            var usuario = await buscarUsuarioDaSessao();

            if (redirecionarSeAcessoAdminInvalido(usuario)) {
                return;
            }

            if (usuario) {
                mostrarPerfil(usuario);
            } else {
                mostrarEntrar();
            }
        } catch (error) {
            console.error(error);

            if (redirecionarSeAcessoAdminInvalido(null)) {
                return;
            }

            mostrarEntrar();
        }
    }

    window.PrecoHubPerfil = {
        ativar: ativarPerfil
    };

    document.addEventListener("DOMContentLoaded", ativarPerfil);
    window.addEventListener("precohub:lista-atualizada", atualizarPerfilDaSessao);
})();
