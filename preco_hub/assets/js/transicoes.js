(function () {
    var DURACAO_TRANSICAO = 260;
    var CHAVE_TRANSICAO = "precohub:transicao-pendente";
    var navegando = false;

    function lerTransicaoPendente() {
        try {
            return sessionStorage.getItem(CHAVE_TRANSICAO) === "1";
        } catch (error) {
            return false;
        }
    }

    function marcarTransicaoPendente() {
        try {
            sessionStorage.setItem(CHAVE_TRANSICAO, "1");
        } catch (error) {}
    }

    function limparTransicaoPendente() {
        try {
            sessionStorage.removeItem(CHAVE_TRANSICAO);
        } catch (error) {}
    }

    if (lerTransicaoPendente()) {
        document.documentElement.classList.add("transicao-pagina-entrando");
    }

    function movimentoReduzido() {
        return window.matchMedia &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }

    function cancelarAnimacaoInterface(elemento) {
        if (elemento && elemento.__precoHubMotion) {
            elemento.__precoHubMotion.cancel();
            elemento.__precoHubMotion = null;
        }
    }

    function normalizarPixels(valor, padrao) {
        if (typeof valor === "number") {
            return valor + "px";
        }

        return valor || (padrao + "px");
    }

    function aguardarAnimacao(animacao) {
        if (animacao.finished && typeof animacao.finished.then === "function") {
            return animacao.finished.catch(function () {});
        }

        return new Promise(function (resolve) {
            animacao.onfinish = resolve;
            animacao.oncancel = resolve;
        });
    }

    function animarInterfaceEntrada(elemento, opcoes) {
        var config = opcoes || {};
        var distancia = normalizarPixels(config.distancia, 8);
        var escala = typeof config.escala === "number" ? config.escala : 0.985;
        var duracao = typeof config.duracao === "number" ? config.duracao : 190;
        var atraso = typeof config.atraso === "number" ? config.atraso : 0;
        var animacao;

        if (!elemento || movimentoReduzido() || typeof elemento.animate !== "function") {
            return Promise.resolve();
        }

        cancelarAnimacaoInterface(elemento);

        animacao = elemento.animate([
            { opacity: 0, transform: "translate3d(0, " + distancia + ", 0) scale(" + escala + ")" },
            { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" }
        ], {
            duration: duracao,
            delay: atraso,
            easing: "cubic-bezier(.2, .8, .2, 1)",
            fill: "both"
        });
        elemento.__precoHubMotion = animacao;

        return aguardarAnimacao(animacao)
            .then(function () {
                if (elemento.__precoHubMotion === animacao) {
                    animacao.cancel();
                    elemento.__precoHubMotion = null;
                }
            });
    }

    function animarInterfaceSaida(elemento, opcoes) {
        var config = opcoes || {};
        var distancia = normalizarPixels(config.distancia, -6);
        var escala = typeof config.escala === "number" ? config.escala : 0.985;
        var duracao = typeof config.duracao === "number" ? config.duracao : 150;
        var animacao;

        if (!elemento || movimentoReduzido() || typeof elemento.animate !== "function") {
            return Promise.resolve();
        }

        cancelarAnimacaoInterface(elemento);

        animacao = elemento.animate([
            { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
            { opacity: 0, transform: "translate3d(0, " + distancia + ", 0) scale(" + escala + ")" }
        ], {
            duration: duracao,
            easing: "cubic-bezier(.4, 0, .2, 1)",
            fill: "both"
        });
        elemento.__precoHubMotion = animacao;

        return aguardarAnimacao(animacao);
    }

    function animarConteudoDetails(details) {
        var alvos;

        if (!details || !details.open) {
            return;
        }

        alvos = Array.from(details.children).filter(function (filho) {
            return filho.tagName !== "SUMMARY";
        });

        if (alvos.length === 0) {
            animarInterfaceEntrada(details, { distancia: 5, escala: 0.995, duracao: 170 });
            return;
        }

        alvos.forEach(function (filho, indice) {
            animarInterfaceEntrada(filho, {
                distancia: 5,
                escala: 0.995,
                duracao: 170,
                atraso: Math.min(indice * 24, 72)
            });
        });
    }

    function animarMenuCollapse(event) {
        var alvo = event.target && event.target.querySelector ?
            event.target.querySelector(".navbar-nav") || event.target :
            event.target;

        animarInterfaceEntrada(alvo, {
            distancia: 6,
            escala: 0.995,
            duracao: 180
        });
    }

    function animarDropdownAberto(event) {
        var dropdown = event.target && event.target.closest ? event.target.closest(".dropdown") : null;
        var menu = dropdown ? dropdown.querySelector(".dropdown-menu") : null;

        if (menu) {
            animarInterfaceEntrada(menu, {
                distancia: 6,
                escala: 0.99,
                duracao: 165
            });
        }
    }

    function animarElementoSeVisivel(elemento) {
        var alvoAnimado;

        if (!elemento || elemento.classList.contains("d-none")) {
            return;
        }

        alvoAnimado = elemento.classList.contains("modal-lista-confirmacao") ?
            elemento.querySelector(".modal-lista-card") || elemento :
            elemento;

        animarInterfaceEntrada(alvoAnimado, {
            distancia: 6,
            escala: 0.99,
            duracao: 170
        });
    }

    function observarAberturaPorClasse() {
        var seletores = [
            ".comparador-produto-sugestoes",
            ".modal-lista-confirmacao"
        ].join(",");

        if (typeof MutationObserver !== "function") {
            return;
        }

        document.querySelectorAll(seletores).forEach(animarElementoSeVisivel);

        new MutationObserver(function (mutacoes) {
            mutacoes.forEach(function (mutacao) {
                var alvo = mutacao.target;

                if (mutacao.type !== "attributes" || mutacao.attributeName !== "class") {
                    return;
                }

                if (alvo.matches && alvo.matches(seletores) && !alvo.classList.contains("d-none")) {
                    animarElementoSeVisivel(alvo);
                }
            });
        }).observe(document.body, {
            attributes: true,
            attributeFilter: ["class"],
            subtree: true
        });
    }

    function registrarAnimacoesInterface() {
        document.addEventListener("shown.bs.collapse", animarMenuCollapse);
        document.addEventListener("shown.bs.dropdown", animarDropdownAberto);
        document.addEventListener("toggle", function (event) {
            if (event.target && event.target.tagName === "DETAILS") {
                animarConteudoDetails(event.target);
            }
        }, true);

        observarAberturaPorClasse();
    }

    function obterUrl(destino) {
        try {
            return new URL(destino, window.location.href);
        } catch (error) {
            return null;
        }
    }

    function aplicarEntrada() {
        if (movimentoReduzido()) {
            limparTransicaoPendente();
            return;
        }

        if (document.documentElement.classList.contains("transicao-pagina-entrando")) {
            window.requestAnimationFrame(function () {
                document.documentElement.classList.remove("transicao-pagina-entrando");
                limparTransicaoPendente();
            });
        }
    }

    function navegar(destino, opcoes) {
        var url = obterUrl(destino);
        var deveSubstituir = Boolean(opcoes && opcoes.replace);

        if (!url) {
            if (deveSubstituir) {
                window.location.replace(destino);
            } else {
                window.location.href = destino;
            }
            return;
        }

        if (navegando || url.href === window.location.href) {
            return;
        }

        navegando = true;

        function concluirNavegacao() {
            marcarTransicaoPendente();

            if (deveSubstituir) {
                window.location.replace(url.href);
            } else {
                window.location.href = url.href;
            }
        }

        if (movimentoReduzido()) {
            concluirNavegacao();
            return;
        }

        document.documentElement.classList.remove("transicao-pagina-entrando");
        document.documentElement.classList.add("transicao-pagina-saindo");

        window.setTimeout(concluirNavegacao, DURACAO_TRANSICAO);
    }

    function linkInternoValido(link, event) {
        var href = link.getAttribute("href");
        var url;

        if (!href || href.charAt(0) === "#" || link.hasAttribute("download")) {
            return null;
        }

        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
            return null;
        }

        if (link.target && link.target !== "_self") {
            return null;
        }

        url = obterUrl(href);

        if (!url || url.origin !== window.location.origin) {
            return null;
        }

        if (url.pathname === window.location.pathname &&
                url.search === window.location.search &&
                url.hash) {
            return null;
        }

        return url;
    }

    document.addEventListener("click", function (event) {
        var alvo = event.target && event.target.nodeType === 3 ? event.target.parentElement : event.target;
        var link = alvo && alvo.closest ? alvo.closest("a") : null;
        var url;

        if (!link) {
            return;
        }

        url = linkInternoValido(link, event);

        if (!url) {
            return;
        }

        event.preventDefault();
        navegar(url.href);
    }, true);

    document.addEventListener("DOMContentLoaded", function () {
        aplicarEntrada();
        registrarAnimacoesInterface();
    });
    window.addEventListener("pageshow", function (event) {
        navegando = false;

        if (event.persisted) {
            document.documentElement.classList.remove("transicao-pagina-saindo");
            aplicarEntrada();
        }
    });

    window.PrecoHubTransitions = {
        go: navegar
    };

    window.PrecoHubUIMotion = {
        enter: animarInterfaceEntrada,
        leave: animarInterfaceSaida,
        reducedMotion: movimentoReduzido
    };
})();
