const API_LISTAR_PRODUTOS = "backend/produtos/listar.php";
const API_LISTA_LISTAR = "backend/listas/listar.php";
const API_LISTA_ADICIONAR = "backend/listas/adicionar.php";
const API_LISTA_REMOVER = "backend/listas/remover.php";
const API_LISTA_MARCAR = "backend/listas/marcar.php";
const API_LISTA_LIMPAR = "backend/listas/limpar.php";
const API_LISTA_QUANTIDADE = "backend/listas/quantidade.php";

let produtosBackendPromise = null;
let estrategiaRenderId = 0;
let listaAtualPdf = [];
let logosMercadosPdfPromise = null;
let mercadoVantajosoAtual = "";

const ORDEM_MERCADOS = [
    "Savegnago",
    "Favetta",
    "Pague Menos",
    "Delta"
];

const ICONE_MERCADO_VANTAJOSO = "assets/img/correct.png";

const LOGOS_MERCADOS = {
    "delta": "assets/img/logo%20mercados/Logo%20Delta.png",
    "favetta": "assets/img/logo%20mercados/Logo%20Favetta.png",
    "pague menos": "assets/img/logo%20mercados/Logo%20Pague%20Menos.png",
    "savegnago": "assets/img/logo%20mercados/Logo%20Savegnago.png"
};

const TEMA_MERCADO_PDF_PADRAO = {
    principal: "#2563EB",
    texto: "#1E3A8A",
    fundo: "#EFF6FF",
    borda: "#BFDBFE"
};

const TEMAS_MERCADOS_PDF = {
    "delta": {
        principal: "#DC2626",
        texto: "#7F1D1D",
        fundo: "#FEF2F2",
        borda: "#FECACA"
    },
    "favetta": {
        principal: "#0F766E",
        texto: "#134E4A",
        fundo: "#F0FDFA",
        borda: "#99F6E4"
    },
    "pague menos": {
        principal: "#2563EB",
        texto: "#1E3A8A",
        fundo: "#EFF6FF",
        borda: "#BFDBFE"
    },
    "savegnago": {
        principal: "#047857",
        texto: "#064E3B",
        fundo: "#ECFDF5",
        borda: "#A7F3D0"
    }
};

function formatarPreco(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function escaparHtml(valor) {
    return String(valor)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function normalizarTexto(texto) {
    return String(texto || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

function obterLogoMercado(nomeMercado) {
    return LOGOS_MERCADOS[normalizarTexto(nomeMercado)] || "";
}

function obterTemaMercadoPdf(nomeMercado) {
    return TEMAS_MERCADOS_PDF[normalizarTexto(nomeMercado)] || TEMA_MERCADO_PDF_PADRAO;
}

function converterHexParaRgb(cor) {
    const valor = String(cor || "")
        .replace("#", "")
        .trim();
    const hex = valor.length === 3
        ? valor.split("").map(function (item) {
            return item + item;
        }).join("")
        : valor;

    if (!/^[0-9a-fA-F]{6}$/.test(hex)) {
        return {
            r: 30,
            g: 41,
            b: 59
        };
    }

    const numero = parseInt(hex, 16);

    return {
        r: (numero >> 16) & 255,
        g: (numero >> 8) & 255,
        b: numero & 255
    };
}

function aplicarCorPreenchimentoPdf(pdf, cor) {
    const rgb = converterHexParaRgb(cor);
    pdf.setFillColor(rgb.r, rgb.g, rgb.b);
}

function aplicarCorBordaPdf(pdf, cor) {
    const rgb = converterHexParaRgb(cor);
    pdf.setDrawColor(rgb.r, rgb.g, rgb.b);
}

function aplicarCorTextoPdf(pdf, cor) {
    const rgb = converterHexParaRgb(cor);
    pdf.setTextColor(rgb.r, rgb.g, rgb.b);
}

function carregarImagemPdf(caminho) {
    return new Promise(function (resolve) {
        if (!caminho) {
            resolve(null);
            return;
        }

        const imagem = new Image();

        imagem.onload = function () {
            const largura = imagem.naturalWidth || imagem.width;
            const altura = imagem.naturalHeight || imagem.height;

            if (!largura || !altura) {
                resolve(null);
                return;
            }

            try {
                const canvas = document.createElement("canvas");
                const contexto = canvas.getContext("2d");

                if (!contexto) {
                    resolve(null);
                    return;
                }

                canvas.width = largura;
                canvas.height = altura;
                contexto.drawImage(imagem, 0, 0);

                resolve({
                    src: canvas.toDataURL("image/png"),
                    largura: largura,
                    altura: altura
                });
            } catch (erro) {
                console.warn("Nao foi possivel preparar a imagem para o PDF:", caminho, erro);
                resolve(null);
            }
        };

        imagem.onerror = function () {
            resolve(null);
        };

        imagem.src = caminho;
    });
}

function carregarLogosMercadosPdf() {
    if (!logosMercadosPdfPromise) {
        const entradas = Object.entries(LOGOS_MERCADOS);

        logosMercadosPdfPromise = Promise.all(entradas.map(function (entrada) {
            const chave = entrada[0];
            const caminho = entrada[1];

            return carregarImagemPdf(caminho).then(function (imagem) {
                return {
                    chave: chave,
                    imagem: imagem
                };
            });
        })).then(function (resultados) {
            return resultados.reduce(function (logos, item) {
                if (item.imagem) {
                    logos[item.chave] = item.imagem;
                }

                return logos;
            }, {});
        });
    }

    return logosMercadosPdfPromise;
}

function obterLogoMercadoPdf(logosMercadosPdf, nomeMercado) {
    return (logosMercadosPdf || {})[normalizarTexto(nomeMercado)] || null;
}

function obterIniciaisMercado(nomeMercado) {
    const partes = String(nomeMercado || "Mercado")
        .trim()
        .split(/\s+/)
        .filter(Boolean);

    return (partes.length ? partes : ["Mercado"])
        .slice(0, 2)
        .map(function (parte) {
            return parte.charAt(0);
        })
        .join("")
        .toUpperCase();
}

function adicionarImagemAjustadaPdf(pdf, imagem, x, y, larguraMaxima, alturaMaxima) {
    if (!imagem || !imagem.src || !imagem.largura || !imagem.altura) {
        return false;
    }

    const escala = Math.min(larguraMaxima / imagem.largura, alturaMaxima / imagem.altura);
    const largura = imagem.largura * escala;
    const altura = imagem.altura * escala;
    const imagemX = x + ((larguraMaxima - largura) / 2);
    const imagemY = y + ((alturaMaxima - altura) / 2);

    try {
        pdf.addImage(imagem.src, "PNG", imagemX, imagemY, largura, altura);
        return true;
    } catch (erro) {
        console.warn("Nao foi possivel adicionar imagem ao PDF:", erro);
        return false;
    }
}

function criarSeloMercadoVantajosoHtml() {
    return `
        <span class="mercado-vantajoso-selo" title="Mercado mais vantajoso">
            <img src="${ICONE_MERCADO_VANTAJOSO}" class="mercado-vantajoso-icone" alt="" loading="lazy" decoding="async" aria-hidden="true">
            <span>Mais vantajoso</span>
        </span>
    `;
}

function renderizarTituloMercadoComLogo(nomeMercado, destacado) {
    const mercadoSeguro = escaparHtml(nomeMercado || "Mercado");
    const logoMercado = obterLogoMercado(nomeMercado);

    return `
        <span class="mercado-titulo-com-logo">
            ${logoMercado ? `<img src="${logoMercado}" class="mercado-logo-checklist" alt="" loading="lazy" decoding="async" aria-hidden="true">` : ""}
            <span>${mercadoSeguro}</span>
            ${destacado ? criarSeloMercadoVantajosoHtml() : ""}
        </span>
    `;
}

async function lerJsonSeguro(response) {
    const texto = await response.text();
    const inicioJson = texto.indexOf("{");

    if (inicioJson === -1) {
        throw new Error("Resposta invalida do servidor.");
    }

    return JSON.parse(texto.slice(inicioJson));
}

function obterValorPreco(item) {
    const valor = typeof item === "object" && item !== null ? item.preco : item;
    const numero = Number(valor);

    return Number.isFinite(numero) ? numero : null;
}

function precoEstaDisponivel(preco) {
    return !(preco && preco.disponibilidade === false);
}

function normalizarPrecos(precos, opcoes) {
    const configuracao = opcoes || {};
    const somenteDisponiveis = configuracao.somenteDisponiveis !== false;

    if (!Array.isArray(precos)) {
        return [];
    }

    return precos
        .map(function (preco) {
            return {
                mercado: preco && preco.mercado ? preco.mercado : "",
                preco: obterValorPreco(preco),
                disponibilidade: precoEstaDisponivel(preco)
            };
        })
        .filter(function (preco) {
            return preco.mercado
                && preco.preco !== null
                && (!somenteDisponiveis || preco.disponibilidade);
        });
}

function obterPrecoNumericoItem(item) {
    const preco = obterValorPreco(item && item.preco);
    return preco !== null ? preco : null;
}

function formatarPrecoOpcional(valor) {
    const preco = obterValorPreco(valor);
    return preco !== null ? formatarPreco(preco) : "Sem preco cadastrado";
}

async function buscarProdutosBackend() {
    if (!produtosBackendPromise) {
        produtosBackendPromise = fetch(API_LISTAR_PRODUTOS, {
            headers: {
                "Accept": "application/json"
            }
        })
            .then(function (response) {
                if (!response.ok) {
                    throw new Error("Falha ao carregar produtos.");
                }

                return response.json();
            })
            .then(function (dados) {
                if (!dados.success || !Array.isArray(dados.data)) {
                    throw new Error("Resposta invalida do servidor.");
                }

                return dados.data;
            })
            .catch(function (erro) {
                produtosBackendPromise = null;
                throw erro;
            });
    }

    return produtosBackendPromise;
}

async function buscarLista() {
    const response = await fetch(API_LISTA_LISTAR, {
        credentials: "include",
        headers: {
            "Accept": "application/json"
        }
    });
    const dados = await lerJsonSeguro(response);

    if (response.status === 401) {
        throw new Error("Entre na sua conta para ver a sua lista.");
    }

    if (!response.ok || !dados.success || !Array.isArray(dados.data)) {
        throw new Error(dados.message || "Nao foi possivel carregar a lista.");
    }

    let lista = dados.data.map(function (item) {
        return {
            id: item.id_lista_produto,
            id_produto: item.id_produto,
            nome: item.nome,
            marca: item.marca || item.nome_fabricante || "",
            quantidade: Math.max(Number(item.quantidade) || 1, 1),
            preco: Number(item.preco) || 0,
            mercado: item.mercado || "Mercado",
            disponibilidade: item.disponibilidade !== false,
            comprado: Boolean(item.comprado)
        };
    });

    if (lista.length === 0) {
        const migrou = await migrarListaLocalParaBanco();

        if (migrou) {
            return buscarLista();
        }
    }

    return lista;
}

function obterUsuarioLocal() {
    try {
        const dados = localStorage.getItem("usuarioLogado");
        return dados ? JSON.parse(dados) : null;
    } catch (erro) {
        return null;
    }
}

function lerListaLocalLegada() {
    const usuario = obterUsuarioLocal();
    const chaves = ["listaProdutos"];

    if (usuario && usuario.id) {
        chaves.unshift("listaProdutos:usuario:" + usuario.id);
    }

    for (const chave of chaves) {
        try {
            const dados = localStorage.getItem(chave);
            const lista = dados ? JSON.parse(dados) : [];

            if (Array.isArray(lista) && lista.length > 0) {
                return { chave: chave, lista: lista };
            }
        } catch (erro) {
            localStorage.removeItem(chave);
        }
    }

    return null;
}

async function migrarListaLocalParaBanco() {
    const usuario = obterUsuarioLocal();
    const chaveMigracao = usuario && usuario.id ? "listaMigradaBanco:usuario:" + usuario.id : "";

    if (!chaveMigracao || localStorage.getItem(chaveMigracao)) {
        return false;
    }

    const legado = lerListaLocalLegada();

    if (!legado) {
        localStorage.setItem(chaveMigracao, "1");
        return false;
    }

    const produtos = await buscarProdutosBackend();
    const produtosPorNome = new Map();

    produtos.forEach(function (produto) {
        produtosPorNome.set(normalizarTexto(produto.nome_produto), produto);
    });

    let itensMigrados = 0;
    let itensIgnorados = 0;

    for (const item of legado.lista) {
        const produto = produtosPorNome.get(normalizarTexto(item.nome));
        const quantidade = Math.max(Number(item.quantidade) || 1, 1);

        if (!produto || !produto.id_produto) {
            itensIgnorados++;
            continue;
        }

        for (let i = 0; i < quantidade; i++) {
            await executarAcaoLista(API_LISTA_ADICIONAR, {
                id_produto: produto.id_produto
            });
        }

        itensMigrados++;
    }

    if (itensMigrados === 0) {
        return false;
    }

    if (itensIgnorados === 0) {
        localStorage.setItem(chaveMigracao, "1");
        localStorage.removeItem(legado.chave);
    }

    return true;
}

function indexarProdutosPorId(produtos) {
    const indice = new Map();

    produtos.forEach(function (produto) {
        indice.set(Number(produto.id_produto), produto);
    });

    return indice;
}

function obterAnaliseItem(item, produtosPorId) {
    const produto = produtosPorId.get(Number(item.id_produto));
    const precoAtual = Number(item.preco) || 0;

    if (!produto) {
        return {
            mercado: item.disponibilidade !== false ? item.mercado : "",
            preco: item.disponibilidade !== false ? precoAtual : null,
            economia: 0,
            quantidade: item.quantidade
        };
    }

    const precos = normalizarPrecos(produto.precos);

    if (precos.length === 0) {
        return {
            mercado: item.disponibilidade !== false ? item.mercado : "",
            preco: item.disponibilidade !== false ? precoAtual : null,
            economia: 0,
            quantidade: item.quantidade
        };
    }

    const melhorPreco = precos.reduce(function (melhor, atual) {
        return atual.preco < melhor.preco ? atual : melhor;
    });

    const maiorPreco = precos.reduce(function (maior, atual) {
        return atual.preco > maior.preco ? atual : maior;
    });

    return {
        mercado: melhorPreco.mercado,
        preco: melhorPreco.preco,
        economia: Math.max(maiorPreco.preco - melhorPreco.preco, 0),
        quantidade: item.quantidade
    };
}

function obterPrecoProdutoNoMercado(produto, nomeMercado) {
    const mercadoNormalizado = normalizarTexto(nomeMercado);

    if (!produto || !mercadoNormalizado) {
        return null;
    }

    const precoMercado = normalizarPrecos(produto.precos).find(function (preco) {
        return normalizarTexto(preco.mercado) === mercadoNormalizado;
    });

    return precoMercado ? precoMercado.preco : null;
}

function obterPrecoItemNoMercado(item, produto, nomeMercado) {
    const precoMercado = obterPrecoProdutoNoMercado(produto, nomeMercado);

    if (precoMercado !== null) {
        return precoMercado;
    }

    if (normalizarTexto(item && item.mercado) === normalizarTexto(nomeMercado) && item.disponibilidade !== false) {
        return obterValorPreco(item && item.preco);
    }

    return null;
}

function criarAnalisesLista(lista, produtosPorId) {
    return lista.map(function (item) {
        const analise = obterAnaliseItem(item, produtosPorId);

        return {
            id: item.id,
            id_produto: item.id_produto,
            nome: item.nome,
            marca: item.marca || "",
            comprado: Boolean(item.comprado),
            mercadoOriginal: item.mercado,
            precoOriginal: Number(item.preco) || 0,
            mercado: analise.mercado,
            preco: obterValorPreco(analise.preco),
            economia: Number(analise.economia) || 0,
            quantidade: Math.max(Number(item.quantidade) || 1, 1)
        };
    });
}

function agruparAnalisesPorMercado(analises) {
    const mercados = [...new Set(
        analises.map(function (item) {
            return item.mercado;
        }).filter(Boolean)
    )];

    return mercados.map(function (mercado) {
        const itensDoMercado = analises.filter(function (item) {
            return item.mercado === mercado;
        });

        const subtotal = itensDoMercado.reduce(function (soma, item) {
            const preco = obterValorPreco(item.preco);
            return preco === null ? soma : soma + preco * item.quantidade;
        }, 0);

        const quantidade = itensDoMercado.reduce(function (soma, item) {
            return soma + item.quantidade;
        }, 0);

        return {
            mercado: mercado,
            quantidade: quantidade,
            subtotal: subtotal
        };
    });
}

function compararGruposVantajosos(a, b) {
    if (a.quantidade !== b.quantidade) {
        return b.quantidade - a.quantidade;
    }

    if (a.subtotal !== b.subtotal) {
        return a.subtotal - b.subtotal;
    }

    const ordemA = obterOrdemMercado(a.mercado);
    const ordemB = obterOrdemMercado(b.mercado);

    if (ordemA !== ordemB) {
        return ordemA - ordemB;
    }

    return String(a.mercado).localeCompare(String(b.mercado), "pt-BR");
}

function escolherMercadoVantajoso(grupos) {
    if (!Array.isArray(grupos) || grupos.length === 0) {
        return null;
    }

    return grupos.slice().sort(compararGruposVantajosos)[0];
}

function calcularResumoMercadoUnico(lista, mercado, produtosPorId) {
    const resumo = {
        mercado: mercado || "Mercado",
        totalMercado: 0,
        totalMenoresPrecos: 0,
        itensComPreco: 0,
        itensSemPreco: 0,
        quantidadeComPreco: 0,
        quantidadeSemPreco: 0,
        diferencaTotal: null
    };

    lista.forEach(function (item) {
        const quantidade = Math.max(Number(item.quantidade) || 1, 1);
        const produto = produtosPorId.get(Number(item.id_produto));
        const precoMercado = obterPrecoItemNoMercado(item, produto, mercado);
        const melhorAnalise = obterAnaliseItem(item, produtosPorId);
        const melhorPreco = obterValorPreco(melhorAnalise.preco);

        if (precoMercado !== null) {
            resumo.totalMercado += precoMercado * quantidade;
            resumo.itensComPreco++;
            resumo.quantidadeComPreco += quantidade;
        } else {
            resumo.itensSemPreco++;
            resumo.quantidadeSemPreco += quantidade;
        }

        if (melhorPreco !== null) {
            resumo.totalMenoresPrecos += melhorPreco * quantidade;
        }
    });

    if (resumo.itensSemPreco === 0) {
        resumo.diferencaTotal = resumo.totalMercado - resumo.totalMenoresPrecos;
    }

    return resumo;
}

function obterGrupoVantajosoPelaLista(lista) {
    const analises = lista
        .filter(function (item) {
            return !item.comprado && item.disponibilidade !== false;
        })
        .map(function (item) {
            return {
                mercado: item.mercado,
                preco: Number(item.preco) || 0,
                quantidade: Math.max(Number(item.quantidade) || 1, 1)
            };
        });

    return escolherMercadoVantajoso(agruparAnalisesPorMercado(analises));
}

function atualizarMarcadorMercadoVantajoso(mercado) {
    const mercadoNormalizado = normalizarTexto(mercado);

    document.querySelectorAll(".mercado-bloco[data-mercado]").forEach(function (bloco) {
        const ativo = mercadoNormalizado
            && normalizarTexto(bloco.dataset.mercado) === mercadoNormalizado;
        const titulo = bloco.querySelector(".mercado-titulo-com-logo");
        const seloAtual = titulo ? titulo.querySelector(".mercado-vantajoso-selo") : null;

        bloco.classList.toggle("mercado-bloco-vantajoso", Boolean(ativo));

        if (!titulo) {
            return;
        }

        if (ativo && !seloAtual) {
            titulo.insertAdjacentHTML("beforeend", criarSeloMercadoVantajosoHtml());
        }

        if (!ativo && seloAtual) {
            seloAtual.remove();
        }
    });
}

function prepararItensPdfMercadoVantajoso(lista, mercado, produtosPorId) {
    return lista.map(function (item) {
        const produto = produtosPorId.get(Number(item.id_produto));
        const precoMercado = obterPrecoItemNoMercado(item, produto, mercado);

        return Object.assign({}, item, {
            mercado: mercado || item.mercado,
            preco: precoMercado,
            precoDisponivelMercadoVantajoso: precoMercado !== null
        });
    });
}

async function executarAcaoLista(url, body) {
    const headers = window.PrecoHubSecurity
        ? await window.PrecoHubSecurity.criarHeaders()
        : {
            "Accept": "application/json"
        };

    const response = await fetch(url, {
        method: "POST",
        credentials: "include",
        headers: headers,
        body: new URLSearchParams(body || {})
    });
    const dados = await lerJsonSeguro(response);

    if (!response.ok || !dados.success) {
        throw new Error(dados.message || "Nao foi possivel atualizar a lista.");
    }

    window.dispatchEvent(new CustomEvent("precohub:lista-atualizada"));
    return dados;
}

async function limparLista() {
    await executarAcaoLista(API_LISTA_LIMPAR);
    renderizarLista();
}

async function removerItem(id, elementoOrigem) {
    const itemAnimado = iniciarAnimacaoItemLista(elementoOrigem, "lista-item-removendo", "lista-controle-pulso");
    const animacaoMinima = aguardarAnimacaoLista(240);

    try {
        await executarAcaoLista(API_LISTA_REMOVER, {
            id_lista_produto: id
        });
        await animacaoMinima;
        renderizarLista({
            mostrarCarregando: false,
            preservarRolagem: true
        });
    } catch (erro) {
        limparAnimacaoItemLista(itemAnimado, elementoOrigem, "lista-controle-pulso");
        throw erro;
    }
}

async function alterarQuantidade(id, acao, elementoOrigem) {
    const itemAnimado = iniciarAnimacaoItemLista(elementoOrigem, "lista-item-quantidade", "lista-controle-pulso");
    const animacaoMinima = aguardarAnimacaoLista(260);

    try {
        const resposta = await executarAcaoLista(API_LISTA_QUANTIDADE, {
            id_lista_produto: id,
            acao: acao
        });
        await animacaoMinima;

        const novaQuantidade = resposta.data && Number.isFinite(Number(resposta.data.quantidade))
            ? Number(resposta.data.quantidade)
            : obterNovaQuantidadeLocal(id, acao);

        if (novaQuantidade <= 0) {
            renderizarLista({
                mostrarCarregando: false,
                preservarRolagem: true
            });
            return;
        }

        atualizarQuantidadeLocal(id, novaQuantidade);
        atualizarItemQuantidadeNaTela(id);
        atualizarResumoListaNaTela();
        atualizarEstrategiaListaNaTela();
        limparAnimacaoItemLista(itemAnimado, elementoOrigem, "lista-controle-pulso");
    } catch (erro) {
        limparAnimacaoItemLista(itemAnimado, elementoOrigem, "lista-controle-pulso");
        throw erro;
    }
}

async function marcarComprado(id, checked, elementoOrigem) {
    try {
        await executarAcaoLista(API_LISTA_MARCAR, {
            id_lista_produto: id,
            comprado: checked ? 1 : 0
        });
        atualizarCompradoLocal(id, checked);
        atualizarItemCompradoNaTela(id, checked);
        atualizarResumoListaNaTela();
        atualizarEstrategiaListaNaTela();
    } catch (erro) {
        if (elementoOrigem) {
            elementoOrigem.checked = !checked;
        }

        throw erro;
    }
}

function aguardarAnimacaoLista(tempo) {
    return new Promise(function (resolve) {
        window.setTimeout(resolve, tempo);
    });
}

function obterItemLista(elementoOrigem) {
    if (!elementoOrigem || typeof elementoOrigem.closest !== "function") {
        return null;
    }

    return elementoOrigem.closest(".item-lista");
}

function iniciarAnimacaoItemLista(elementoOrigem, classeItem, classeControle) {
    const item = obterItemLista(elementoOrigem);
    const classesItem = [
        "lista-item-marcando",
        "lista-item-desmarcando",
        "lista-item-quantidade",
        "lista-item-removendo",
        "lista-item-processando"
    ];

    if (item) {
        classesItem.forEach(function (classe) {
            item.classList.remove(classe);
        });
        void item.offsetWidth;
        item.classList.add(classeItem, "lista-item-processando");
    }

    if (elementoOrigem && classeControle) {
        elementoOrigem.classList.remove(classeControle);
        void elementoOrigem.offsetWidth;
        elementoOrigem.classList.add(classeControle);
    }

    return item;
}

function limparAnimacaoItemLista(item, elementoOrigem, classeControle) {
    if (item) {
        item.classList.remove(
            "lista-item-marcando",
            "lista-item-desmarcando",
            "lista-item-quantidade",
            "lista-item-removendo",
            "lista-item-processando"
        );
    }

    if (elementoOrigem && classeControle) {
        elementoOrigem.classList.remove(classeControle);
    }
}

function obterItemAtualLista(id) {
    return listaAtualPdf.find(function (item) {
        return String(item.id) === String(id);
    }) || null;
}

function obterNovaQuantidadeLocal(id, acao) {
    const item = obterItemAtualLista(id);

    if (!item) {
        return 1;
    }

    return acao === "aumentar"
        ? item.quantidade + 1
        : Math.max(item.quantidade - 1, 0);
}

function atualizarQuantidadeLocal(id, quantidade) {
    const item = obterItemAtualLista(id);

    if (item) {
        item.quantidade = Math.max(Number(quantidade) || 1, 1);
    }
}

function atualizarCompradoLocal(id, comprado) {
    const item = obterItemAtualLista(id);

    if (item) {
        item.comprado = Boolean(comprado);
    }
}

function obterElementoItemListaPorId(id) {
    const itens = document.querySelectorAll(".item-lista[data-id]");

    return Array.from(itens).find(function (item) {
        return item.dataset.id === String(id);
    }) || null;
}

function atualizarItemQuantidadeNaTela(id) {
    const item = obterItemAtualLista(id);
    const elemento = obterElementoItemListaPorId(id);

    if (!item || !elemento) {
        return;
    }

    const precoTotal = elemento.querySelector(".lista-item-total");
    const quantidade = elemento.querySelector(".lista-item-quantidade");

    if (precoTotal) {
        precoTotal.textContent = formatarPreco(item.preco * item.quantidade);
    }

    if (quantidade) {
        quantidade.textContent = "x" + item.quantidade;
    }

    const botaoDiminuir = elemento.querySelector('.quantidade-item[data-acao="diminuir"]');
    if (botaoDiminuir) {
        botaoDiminuir.disabled = item.quantidade <= 1;
    }
}

function atualizarItemCompradoNaTela(id, comprado) {
    const elemento = obterElementoItemListaPorId(id);

    if (!elemento) {
        return;
    }

    const checkbox = elemento.querySelector(".checkbox-item");
    const label = elemento.querySelector(".form-check-label");

    if (checkbox) {
        checkbox.checked = Boolean(comprado);
    }

    if (label) {
        label.classList.toggle("text-decoration-line-through", Boolean(comprado));
        label.classList.toggle("text-muted", Boolean(comprado));
    }
}

function atualizarResumoListaNaTela() {
    const totalItens = document.getElementById("totalItens");
    const totalPendentes = document.getElementById("totalPendentes");
    const totalPreco = document.getElementById("totalPreco");
    const btnBaixarPdf = document.getElementById("baixarPdfLista");
    const totalQuantidade = listaAtualPdf.reduce(function (soma, item) {
        return soma + item.quantidade;
    }, 0);
    const pendentes = listaAtualPdf.reduce(function (soma, item) {
        return item.comprado ? soma : soma + item.quantidade;
    }, 0);
    const total = listaAtualPdf.reduce(function (soma, item) {
        return item.comprado ? soma : soma + (Number(item.preco) * item.quantidade);
    }, 0);

    if (totalItens) {
        totalItens.textContent = String(totalQuantidade);
    }

    if (totalPendentes) {
        totalPendentes.textContent = String(pendentes);
    }

    if (totalPreco) {
        totalPreco.textContent = formatarPreco(total);
    }

    document.querySelectorAll(".badge-subtotal[data-mercado]").forEach(function (badge) {
        badge.textContent = "Subtotal: " + formatarPreco(calcularSubtotalMercado(listaAtualPdf, badge.dataset.mercado));
    });

    if (btnBaixarPdf) {
        btnBaixarPdf.disabled = listaAtualPdf.length === 0;
    }
}

function calcularAlturaMinimaEstrategia(lista) {
    const mercadosPendentes = new Set(
        lista
            .filter(function (item) {
                return !item.comprado;
            })
            .map(function (item) {
                return item.mercado;
            })
            .filter(Boolean)
    );

    if (mercadosPendentes.size === 0) {
        return 120;
    }

    return 96 + (mercadosPendentes.size * 42);
}

function estabilizarAlturaEstrategia(lista) {
    const estrategiaContainer = document.getElementById("estrategiaCompra");

    if (!estrategiaContainer) {
        return;
    }

    const alturaAtual = estrategiaContainer.offsetHeight;
    const alturaMinima = calcularAlturaMinimaEstrategia(lista);
    estrategiaContainer.style.minHeight = Math.ceil(Math.max(alturaAtual, alturaMinima)) + "px";
}

function atualizarEstrategiaListaNaTela() {
    estabilizarAlturaEstrategia(listaAtualPdf);

    estrategiaRenderId++;
    const renderId = estrategiaRenderId;
    const atualizacao = calcularEstrategia(listaAtualPdf, renderId, {
        mostrarCarregando: false
    });

    Promise.resolve(atualizacao).then(function () {
        if (renderId === estrategiaRenderId) {
            estabilizarAlturaEstrategia(listaAtualPdf);
        }
    }).catch(function (erro) {
        console.error(erro);
    });
}

function restaurarRolagem(posicao) {
    if (!posicao) {
        return;
    }

    window.scrollTo(posicao.x, posicao.y);
    requestAnimationFrame(function () {
        window.scrollTo(posicao.x, posicao.y);
    });
}

function obterOrdemMercado(nomeMercado) {
    const indice = ORDEM_MERCADOS.indexOf(nomeMercado);
    return indice === -1 ? 999 : indice;
}

function ordenarPorMercado(lista) {
    return lista.slice().sort(function (a, b) {
        const ordemA = obterOrdemMercado(a.mercado);
        const ordemB = obterOrdemMercado(b.mercado);

        if (ordemA !== ordemB) {
            return ordemA - ordemB;
        }

        return a.nome.localeCompare(b.nome, "pt-BR");
    });
}

function calcularSubtotalMercado(lista, mercado) {
    return lista
        .filter(function (item) {
            return item.mercado === mercado && !item.comprado && obterPrecoNumericoItem(item) !== null;
        })
        .reduce(function (total, item) {
            return total + obterPrecoNumericoItem(item) * item.quantidade;
        }, 0);
}

async function calcularEstrategia(lista, renderId, opcoes) {
    const configuracao = opcoes || {};
    const estrategiaContainer = document.getElementById("estrategiaCompra");
    if (!estrategiaContainer) return;

    const pendentes = lista.filter(function (item) {
        return !item.comprado;
    });

    if (pendentes.length === 0) {
        mercadoVantajosoAtual = "";
        atualizarMarcadorMercadoVantajoso(mercadoVantajosoAtual);
        estrategiaContainer.innerHTML = `
            <p class="mb-0 text-muted">Todos os itens ja foram marcados como comprados.</p>
        `;
        // atualizar total para zero quando tudo estiver comprado
        try {
            const totalPrecoEl = document.getElementById("totalPreco");
            if (totalPrecoEl) totalPrecoEl.textContent = formatarPreco(0);
        } catch (e) {}
        return;
    }

    if (configuracao.mostrarCarregando !== false) {
        estrategiaContainer.innerHTML = `
            <p class="mb-0 text-muted">Calculando a melhor estrategia...</p>
        `;
    }

    let analises;
    let produtosPorId = new Map();

    try {
        const produtos = await buscarProdutosBackend();

        if (renderId !== estrategiaRenderId) {
            return;
        }

        produtosPorId = indexarProdutosPorId(produtos);
        analises = criarAnalisesLista(pendentes, produtosPorId);
    } catch (erro) {
        console.error(erro);
        analises = pendentes.map(function (item) {
            return {
                id: item.id,
                id_produto: item.id_produto,
                nome: item.nome,
                marca: item.marca || "",
                comprado: Boolean(item.comprado),
                mercadoOriginal: item.mercado,
                precoOriginal: Number(item.preco) || 0,
                mercado: item.disponibilidade !== false ? item.mercado : "",
                preco: item.disponibilidade !== false ? Number(item.preco) || 0 : null,
                economia: 0,
                quantidade: Math.max(Number(item.quantidade) || 1, 1)
            };
        });
    }

    if (renderId !== estrategiaRenderId) {
        return;
    }

    const grupos = agruparAnalisesPorMercado(analises).sort(compararGruposVantajosos);
    const mercadoVantajoso = escolherMercadoVantajoso(grupos);

    if (!mercadoVantajoso) {
        mercadoVantajosoAtual = "";
        atualizarMarcadorMercadoVantajoso(mercadoVantajosoAtual);
        estrategiaContainer.innerHTML = `
            <p class="mb-0 text-muted">Nao ha precos disponiveis para calcular a estrategia.</p>
        `;
        // quando não há mercado vantajoso, exibir total padrão baseado nos preços já presentes na lista
        try {
            const total = lista.reduce(function (soma, item) {
                const preco = obterPrecoNumericoItem(item);
                return item.comprado || preco === null ? soma : soma + preco * item.quantidade;
            }, 0);
            const totalPrecoEl = document.getElementById("totalPreco");
            if (totalPrecoEl) totalPrecoEl.textContent = formatarPreco(total);
        } catch (e) {}
        return;
    }

    const resumoMercado = mercadoVantajoso
        ? calcularResumoMercadoUnico(pendentes, mercadoVantajoso.mercado, produtosPorId)
        : null;

    mercadoVantajosoAtual = mercadoVantajoso ? mercadoVantajoso.mercado : "";
    atualizarMarcadorMercadoVantajoso(mercadoVantajosoAtual);

    // atualizar o total exibido para o total do mercado indicado (resumoMercado.totalMercado)
    try {
        const totalPrecoEl = document.getElementById("totalPreco");
        if (totalPrecoEl) {
            if (resumoMercado && typeof resumoMercado.totalMercado === 'number') {
                totalPrecoEl.textContent = formatarPreco(resumoMercado.totalMercado);
            } else {
                const totalPadrao = lista.reduce(function (soma, item) {
                    const preco = obterPrecoNumericoItem(item);
                    return item.comprado || preco === null ? soma : soma + preco * item.quantidade;
                }, 0);
                totalPrecoEl.textContent = formatarPreco(totalPadrao);
            }
        }
    } catch (e) {}

    estrategiaContainer.innerHTML = `
        <div class="estrategia-box">
            ${mercadoVantajoso ? `
                <div class="estrategia-destaque">
                    <img src="${ICONE_MERCADO_VANTAJOSO}" class="estrategia-destaque-icone" alt="" loading="lazy" decoding="async" aria-hidden="true">
                    <div>
                        <span>Melhor estrategia</span>
                        <strong>O melhor mercado para comprar &eacute; ${escaparHtml(mercadoVantajoso.mercado)}</strong>
                        <small>Ele concentra ${mercadoVantajoso.quantidade} item(ns) com menor pre&ccedil;o na sua lista.</small>
                    </div>
                </div>
            ` : ""}

            ${resumoMercado ? `
                <div class="estrategia-comparativo">
                    <div>
                        <span>${resumoMercado.itensSemPreco > 0 ? "Total conhecido no mercado indicado" : "Compra no mercado indicado"}</span>
                        <strong>${formatarPreco(resumoMercado.totalMercado)}</strong>
                        ${resumoMercado.itensSemPreco > 0 ? `<small>${resumoMercado.itensSemPreco} produto(s) sem pre&ccedil;o cadastrado nesse mercado.</small>` : ""}
                    </div>
                    <div>
                        <span>Menores pre&ccedil;os dispon&iacute;veis</span>
                        <strong>${formatarPreco(resumoMercado.totalMenoresPrecos)}</strong>
                    </div>
                    <div>
                        <span>Diferen&ccedil;a pela praticidade</span>
                        <strong class="${resumoMercado.diferencaTotal !== null && resumoMercado.diferencaTotal <= 0 ? "texto-economia" : "texto-atencao"}">
                            ${resumoMercado.diferencaTotal === null
                                ? "Nao calculada"
                                : (resumoMercado.diferencaTotal > 0 ? "+" : "") + formatarPreco(resumoMercado.diferencaTotal)}
                        </strong>
                    </div>
                </div>
            ` : ""}

            <p class="estrategia-lista-titulo">Distribuicao dos menores precos disponiveis</p>
            <div class="d-flex flex-column gap-2">
                ${grupos.map(function (grupo) {
                    const destaque = mercadoVantajoso
                        && normalizarTexto(grupo.mercado) === normalizarTexto(mercadoVantajoso.mercado);

                    return `
                        <div class="estrategia-item ${destaque ? "estrategia-item-vantajoso" : ""}">
                            <strong>${escaparHtml(grupo.mercado)}</strong> - ${grupo.quantidade} item(ns) - ${formatarPreco(grupo.subtotal)}
                        </div>
                    `;
                }).join("")}
            </div>
        </div>
    `;
}

function mostrarErroLista(mensagem) {
    const listaContainer = document.getElementById("listaCompras");
    const listaVazia = document.getElementById("listaVazia");
    const btnLimparLista = document.getElementById("limparLista");

    if (listaContainer) {
        listaContainer.innerHTML = "";
    }

    if (listaVazia) {
        listaVazia.textContent = mensagem;
        listaVazia.className = "alert alert-warning";
    }

    if (btnLimparLista) {
        btnLimparLista.disabled = true;
    }
}

function obterModalConfirmacaoLista() {
    let modal = document.getElementById("modalConfirmacaoLista");

    if (modal) {
        return modal;
    }

    modal = document.createElement("div");
    modal.id = "modalConfirmacaoLista";
    modal.className = "modal-lista-confirmacao d-none";
    modal.innerHTML = `
        <div class="modal-lista-backdrop" data-modal-fechar="true"></div>
        <div class="modal-lista-card" role="dialog" aria-modal="true" aria-labelledby="modalListaTitulo">
            <div class="modal-lista-icone" aria-hidden="true">!</div>
            <h2 id="modalListaTitulo">Confirmar ação</h2>
            <p id="modalListaTexto">Tem certeza?</p>
            <div class="modal-lista-acoes">
                <button type="button" class="btn btn-outline-secondary" id="modalListaCancelar">Cancelar</button>
                <button type="button" class="btn btn-danger" id="modalListaConfirmar">Confirmar</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    return modal;
}

function confirmarAcaoLista(opcoes) {
    const modal = obterModalConfirmacaoLista();
    const titulo = document.getElementById("modalListaTitulo");
    const texto = document.getElementById("modalListaTexto");
    const botaoCancelar = document.getElementById("modalListaCancelar");
    const botaoConfirmar = document.getElementById("modalListaConfirmar");

    titulo.textContent = opcoes.titulo || "Confirmar acao";
    texto.textContent = opcoes.texto || "Tem certeza que deseja continuar?";
    botaoConfirmar.textContent = opcoes.confirmar || "Confirmar";

    modal.classList.remove("d-none");
    document.body.classList.add("modal-lista-aberto");

    return new Promise(function (resolve) {
        function fechar(confirmado) {
            modal.classList.add("d-none");
            document.body.classList.remove("modal-lista-aberto");
            botaoCancelar.removeEventListener("click", cancelar);
            botaoConfirmar.removeEventListener("click", confirmar);
            modal.removeEventListener("click", clicarFora);
            document.removeEventListener("keydown", teclar);
            resolve(confirmado);
        }

        function cancelar() {
            fechar(false);
        }

        function confirmar() {
            fechar(true);
        }

        function clicarFora(event) {
            if (event.target && event.target.dataset.modalFechar === "true") {
                fechar(false);
            }
        }

        function teclar(event) {
            if (event.key === "Escape") {
                fechar(false);
            }
        }

        botaoCancelar.addEventListener("click", cancelar);
        botaoConfirmar.addEventListener("click", confirmar);
        modal.addEventListener("click", clicarFora);
        document.addEventListener("keydown", teclar);
        botaoCancelar.focus();
    });
}

function ativarEventos() {
    document.querySelectorAll(".remover-item").forEach(function (botao) {
        botao.addEventListener("click", async function () {
            const confirmado = await confirmarAcaoLista({
                titulo: "Remover item",
                texto: "Este produto sera removido da sua lista de compras.",
                confirmar: "Remover"
            });

            if (confirmado) {
                try {
                    await removerItem(botao.dataset.id, botao);
                } catch (erro) {
                    console.error(erro);
                }
            }
        });
    });

    document.querySelectorAll(".quantidade-item").forEach(function (botao) {
        botao.addEventListener("click", async function () {
            try {
                await alterarQuantidade(botao.dataset.id, botao.dataset.acao, botao);
            } catch (erro) {
                console.error(erro);
            }
        });
    });

    document.querySelectorAll(".checkbox-item").forEach(function (checkbox) {
        checkbox.addEventListener("change", async function () {
            try {
                await marcarComprado(checkbox.dataset.id, checkbox.checked, checkbox);
            } catch (erro) {
                console.error(erro);
            }
        });
    });
}

function bibliotecasPdfDisponiveis() {
    return window.jspdf
        && typeof window.jspdf.jsPDF === "function";
}

function prepararCloneChecklistPdf() {
    const cardChecklist = document.getElementById("cardChecklistCompras");

    if (!cardChecklist) {
        return null;
    }

    const areaCaptura = document.createElement("div");
    const documento = document.createElement("div");
    const clone = cardChecklist.cloneNode(true);

    areaCaptura.className = "checklist-pdf-captura";
    documento.className = "checklist-pdf-documento";
    clone.id = "cardChecklistComprasPdf";
    clone.classList.add("checklist-pdf-export");

    const botaoPdf = clone.querySelector("#baixarPdfLista");
    if (botaoPdf) {
        botaoPdf.remove();
    }

    clone.querySelectorAll(".remover-item, .quantidade-item").forEach(function (elemento) {
        elemento.remove();
    });

    clone.querySelectorAll(".lista-item-acoes .btn-group").forEach(function (grupoQuantidade) {
        const quantidade = grupoQuantidade.querySelector(".disabled");
        const textoQuantidade = quantidade ? quantidade.textContent.trim() : "";
        const badgeQuantidade = document.createElement("span");

        badgeQuantidade.className = "pdf-quantidade-estatica";
        badgeQuantidade.textContent = textoQuantidade || "x1";
        grupoQuantidade.replaceWith(badgeQuantidade);
    });

    documento.appendChild(clone);
    areaCaptura.appendChild(documento);
    document.body.appendChild(areaCaptura);

    return areaCaptura;
}

function nomeArquivoChecklistPdf() {
    const data = new Date();
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");

    return "checklist-preco-hub-" + ano + "-" + mes + "-" + dia + ".pdf";
}

function adicionarCanvasAoPdf(pdf, canvas) {
    const larguraPagina = pdf.internal.pageSize.getWidth();
    const alturaPagina = pdf.internal.pageSize.getHeight();
    const margem = 8;
    const larguraImagem = larguraPagina - (margem * 2);
    const alturaUtilPagina = alturaPagina - (margem * 2);
    const alturaCanvasPorPagina = Math.floor(alturaUtilPagina * canvas.width / larguraImagem);
    let origemY = 0;
    let primeiraPagina = true;

    while (origemY < canvas.height) {
        const alturaFatia = Math.min(alturaCanvasPorPagina, canvas.height - origemY);
        const canvasPagina = document.createElement("canvas");
        const contextoPagina = canvasPagina.getContext("2d");
        const alturaImagem = alturaFatia * larguraImagem / canvas.width;

        canvasPagina.width = canvas.width;
        canvasPagina.height = alturaFatia;
        contextoPagina.drawImage(
            canvas,
            0,
            origemY,
            canvas.width,
            alturaFatia,
            0,
            0,
            canvas.width,
            alturaFatia
        );

        if (!primeiraPagina) {
            pdf.addPage();
        }

        pdf.addImage(canvasPagina.toDataURL("image/png"), "PNG", margem, margem, larguraImagem, alturaImagem);

        primeiraPagina = false;
        origemY += alturaFatia;
    }
}

function adicionarPaginaSeNecessario(pdf, estado, alturaNecessaria) {
    const alturaPagina = pdf.internal.pageSize.getHeight();

    if (estado.y + alturaNecessaria <= alturaPagina - estado.margem) {
        return;
    }

    pdf.addPage();
    estado.y = estado.margem;
}

function escreverTextoPdf(pdf, estado, texto, x, largura, opcoes) {
    const configuracao = opcoes || {};
    const tamanhoFonte = configuracao.tamanho || 10;
    const alturaLinha = configuracao.alturaLinha || 5;
    const linhas = pdf.splitTextToSize(String(texto || ""), largura);

    adicionarPaginaSeNecessario(pdf, estado, Math.max(linhas.length * alturaLinha, alturaLinha));

    pdf.setFont("helvetica", configuracao.estilo || "normal");
    pdf.setFontSize(tamanhoFonte);
    pdf.setTextColor(configuracao.cor || "#1E293B");
    pdf.text(linhas, x, estado.y);

    estado.y += Math.max(linhas.length * alturaLinha, alturaLinha);
}

function adicionarResumoPdf(pdf, estado, lista) {
    const totalItens = lista.reduce(function (soma, item) {
        return soma + item.quantidade;
    }, 0);
    const pendentes = lista.reduce(function (soma, item) {
        return item.comprado ? soma : soma + item.quantidade;
    }, 0);
    const semPreco = lista.reduce(function (soma, item) {
        return !item.comprado && obterPrecoNumericoItem(item) === null ? soma + item.quantidade : soma;
    }, 0);
    const total = lista.reduce(function (soma, item) {
        const preco = obterPrecoNumericoItem(item);
        return item.comprado || preco === null ? soma : soma + (preco * item.quantidade);
    }, 0);
    const larguraUtil = estado.larguraPagina - (estado.margem * 2);

    adicionarPaginaSeNecessario(pdf, estado, 24);
    pdf.setFillColor(239, 246, 255);
    pdf.setDrawColor(226, 232, 240);
    pdf.roundedRect(estado.margem, estado.y - 5, larguraUtil, 22, 3, 3, "FD");

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10);
    pdf.setTextColor("#2563EB");
    pdf.text("Itens", estado.margem + 6, estado.y + 2);
    pdf.text("Pendentes", estado.margem + 58, estado.y + 2);
    pdf.text(semPreco > 0 ? "Total conhecido" : "Total estimado", estado.margem + 120, estado.y + 2);

    pdf.setFont("helvetica", "normal");
    pdf.setTextColor("#1E293B");
    pdf.text(String(totalItens), estado.margem + 6, estado.y + 10);
    pdf.text(String(pendentes), estado.margem + 58, estado.y + 10);
    pdf.text(formatarPreco(total), estado.margem + 120, estado.y + 10);

    estado.y += 28;

    if (semPreco > 0) {
        escreverTextoPdf(pdf, estado, String(semPreco) + " item(ns) sem preco cadastrado neste mercado.", estado.margem, larguraUtil, {
            tamanho: 8.5,
            cor: "#B45309",
            alturaLinha: 4
        });
        estado.y += 2;
    }
}

function adicionarCabecalhoMercadoPdf(pdf, estado, mercado, logosMercadosPdf, listaSubtotal) {
    const larguraUtil = estado.larguraPagina - (estado.margem * 2);
    const tema = obterTemaMercadoPdf(mercado);
    const alturaCabecalho = 18;
    const tamanhoLogo = 12;
    const listaCalculo = Array.isArray(listaSubtotal) ? listaSubtotal : listaAtualPdf;
    const temItemSemPreco = listaCalculo.some(function (item) {
        return item.mercado === mercado && !item.comprado && obterPrecoNumericoItem(item) === null;
    });
    const subtotal = (temItemSemPreco ? "Subtotal conhecido: " : "Subtotal: ")
        + formatarPreco(calcularSubtotalMercado(listaCalculo, mercado));

    adicionarPaginaSeNecessario(pdf, estado, alturaCabecalho + 7);

    const topo = estado.y - 4;
    const xLogo = estado.margem + 5;
    const yLogo = topo + 3;

    aplicarCorPreenchimentoPdf(pdf, tema.fundo);
    aplicarCorBordaPdf(pdf, tema.borda);
    pdf.roundedRect(estado.margem, topo, larguraUtil, alturaCabecalho, 3, 3, "FD");

    pdf.setFillColor(255, 255, 255);
    pdf.roundedRect(xLogo, yLogo, tamanhoLogo, tamanhoLogo, 2, 2, "F");

    const logoMercado = obterLogoMercadoPdf(logosMercadosPdf, mercado);
    const adicionouLogo = adicionarImagemAjustadaPdf(
        pdf,
        logoMercado,
        xLogo + 1.5,
        yLogo + 1.5,
        tamanhoLogo - 3,
        tamanhoLogo - 3
    );

    if (!adicionouLogo) {
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(8);
        aplicarCorTextoPdf(pdf, tema.principal);
        pdf.text(obterIniciaisMercado(mercado), xLogo + (tamanhoLogo / 2), yLogo + 7.7, {
            align: "center"
        });
    }

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    const larguraSubtotal = Math.min(82, pdf.getTextWidth(subtotal) + 9);
    const xSubtotal = estado.larguraPagina - estado.margem - 5 - larguraSubtotal;
    const ySubtotal = topo + 4.7;

    pdf.setFillColor(255, 255, 255);
    pdf.roundedRect(xSubtotal, ySubtotal, larguraSubtotal, 8.8, 2, 2, "F");
    aplicarCorTextoPdf(pdf, tema.texto);
    pdf.text(subtotal, xSubtotal + larguraSubtotal - 4.5, ySubtotal + 5.9, {
        align: "right"
    });

    const xNome = xLogo + tamanhoLogo + 5;
    const larguraNome = Math.max(40, xSubtotal - xNome - 4);
    const nomeMercado = String(mercado || "Mercado");
    let tamanhoFonteNome = 12;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(tamanhoFonteNome);
    while (pdf.getTextWidth(nomeMercado) > larguraNome && tamanhoFonteNome > 9) {
        tamanhoFonteNome -= 0.5;
        pdf.setFontSize(tamanhoFonteNome);
    }

    aplicarCorTextoPdf(pdf, tema.principal);
    pdf.text(nomeMercado, xNome, topo + 10.9);

    estado.y = topo + alturaCabecalho + 8;

    return tema;
}

function adicionarItemPdf(pdf, estado, item, tema) {
    const larguraUtil = estado.larguraPagina - (estado.margem * 2);
    const status = item.comprado ? "[x]" : "[ ]";
    const nome = status + " " + item.nome + (item.marca ? " - " + item.marca : "");
    const preco = obterPrecoNumericoItem(item);
    const detalhe = preco === null
        ? "Qtd: x" + item.quantidade + " | Preco nao cadastrado neste mercado"
        : "Qtd: x" + item.quantidade
            + " | Unit.: " + formatarPreco(preco)
            + " | Total: " + formatarPreco(preco * item.quantidade);

    adicionarPaginaSeNecessario(pdf, estado, 18);
    escreverTextoPdf(pdf, estado, nome, estado.margem, larguraUtil, {
        tamanho: 10.5,
        estilo: "bold",
        alturaLinha: 5
    });
    escreverTextoPdf(pdf, estado, detalhe, estado.margem, larguraUtil, {
        tamanho: 9,
        cor: preco === null ? "#B45309" : "#64748B",
        alturaLinha: 4.5
    });

    if (tema) {
        aplicarCorBordaPdf(pdf, tema.borda);
    } else {
        pdf.setDrawColor(226, 232, 240);
    }

    pdf.line(estado.margem, estado.y, estado.larguraPagina - estado.margem, estado.y);
    estado.y += 5;
}

async function prepararDadosPdfMercadoVantajoso() {
    let produtosPorId = new Map();

    try {
        const produtos = await buscarProdutosBackend();
        produtosPorId = indexarProdutosPorId(produtos);
    } catch (erro) {
        console.error(erro);
    }

    const itensPendentes = listaAtualPdf.filter(function (item) {
        return !item.comprado;
    });
    const listaReferencia = itensPendentes.length ? itensPendentes : listaAtualPdf;
    const analises = criarAnalisesLista(listaReferencia, produtosPorId);
    const grupoVantajoso = escolherMercadoVantajoso(agruparAnalisesPorMercado(analises));
    const mercado = grupoVantajoso
        ? grupoVantajoso.mercado
        : (listaAtualPdf[0] && listaAtualPdf[0].mercado ? listaAtualPdf[0].mercado : "Mercado");
    const itensPdf = prepararItensPdfMercadoVantajoso(listaAtualPdf, mercado, produtosPorId);

    return {
        mercado: mercado,
        grupo: grupoVantajoso,
        resumo: calcularResumoMercadoUnico(listaReferencia, mercado, produtosPorId),
        itens: itensPdf
    };
}

function gerarPdfChecklistDireto(logosMercadosPdf, dadosMercadoVantajoso) {
    const pdf = new window.jspdf.jsPDF("p", "mm", "a4");
    const data = new Date().toLocaleDateString("pt-BR");
    const estado = {
        margem: 14,
        larguraPagina: pdf.internal.pageSize.getWidth(),
        y: 18
    };
    const dadosPdf = dadosMercadoVantajoso || {};
    const itensPdf = Array.isArray(dadosPdf.itens) && dadosPdf.itens.length
        ? dadosPdf.itens
        : listaAtualPdf;
    const mercadoEscolhido = dadosPdf.mercado
        || (itensPdf[0] && itensPdf[0].mercado)
        || "Mercado";
    const listaOrdenada = itensPdf.slice().sort(function (a, b) {
        return a.nome.localeCompare(b.nome, "pt-BR");
    });

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(18);
    pdf.setTextColor("#2563EB");
    pdf.text("Preco-Hub", estado.margem, estado.y);

    estado.y += 8;
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor("#64748B");
    pdf.text("Checklist de compras - gerado em " + data, estado.margem, estado.y);

    estado.y += 6;
    pdf.setFont("helvetica", "bold");
    pdf.setTextColor("#1E293B");
    pdf.text("Mercado indicado: " + mercadoEscolhido, estado.margem, estado.y);

    estado.y += 12;
    adicionarResumoPdf(pdf, estado, itensPdf);

    const tema = adicionarCabecalhoMercadoPdf(pdf, estado, mercadoEscolhido, logosMercadosPdf, itensPdf);

    listaOrdenada.forEach(function (item) {
        adicionarItemPdf(pdf, estado, item, tema);
    });

    return pdf;
}

async function baixarPdfChecklist() {
    const botaoPdf = document.getElementById("baixarPdfLista");

    if (!bibliotecasPdfDisponiveis()) {
        alert("Nao foi possivel carregar a biblioteca para gerar o PDF.");
        return;
    }

    if (!listaAtualPdf.length) {
        alert("Adicione itens na lista antes de gerar o PDF.");
        return;
    }

    if (botaoPdf) {
        botaoPdf.disabled = true;
        botaoPdf.textContent = "Gerando PDF...";
    }

    try {
        const resultado = await Promise.all([
            carregarLogosMercadosPdf(),
            prepararDadosPdfMercadoVantajoso()
        ]);
        const logosMercadosPdf = resultado[0];
        const dadosMercadoVantajoso = resultado[1];
        const pdf = gerarPdfChecklistDireto(logosMercadosPdf, dadosMercadoVantajoso);
        pdf.save(nomeArquivoChecklistPdf());
    } catch (erro) {
        console.error(erro);
        alert("Nao foi possivel gerar o PDF da lista.");
    } finally {
        if (botaoPdf) {
            botaoPdf.disabled = listaAtualPdf.length === 0;
            botaoPdf.textContent = "Baixar PDF";
        }
    }
}

async function renderizarLista(opcoes) {
    const configuracao = opcoes || {};
    const posicaoRolagem = configuracao.preservarRolagem
        ? {
            x: window.scrollX || window.pageXOffset,
            y: window.scrollY || window.pageYOffset
        }
        : null;
    const listaContainer = document.getElementById("listaCompras");
    const totalItens = document.getElementById("totalItens");
    const totalPendentes = document.getElementById("totalPendentes");
    const totalPreco = document.getElementById("totalPreco");
    const listaVazia = document.getElementById("listaVazia");
    const btnLimparLista = document.getElementById("limparLista");
    const btnBaixarPdf = document.getElementById("baixarPdfLista");

    if (!listaContainer || !totalItens || !totalPendentes || !totalPreco || !listaVazia) {
        return;
    }

    if (configuracao.mostrarCarregando !== false) {
        listaContainer.innerHTML = '<p class="mb-0 text-muted">Carregando sua lista...</p>';
    }

    let listaOriginal = [];

    try {
        listaOriginal = await buscarLista();
    } catch (erro) {
        console.error(erro);
        estrategiaRenderId++;
        listaAtualPdf = [];
        totalItens.textContent = "0";
        totalPendentes.textContent = "0";
        totalPreco.textContent = "R$ 0,00";
        if (btnBaixarPdf) {
            btnBaixarPdf.disabled = true;
        }
        mostrarErroLista(erro.message);
        restaurarRolagem(posicaoRolagem);
        return;
    }

    const listaOrdenada = ordenarPorMercado(listaOriginal);
    listaAtualPdf = listaOriginal;
    const grupoVantajosoInicial = obterGrupoVantajosoPelaLista(listaOriginal);
    mercadoVantajosoAtual = grupoVantajosoInicial ? grupoVantajosoInicial.mercado : "";
    const totalQuantidade = listaOriginal.reduce(function (soma, item) {
        return soma + item.quantidade;
    }, 0);

    totalItens.textContent = String(totalQuantidade);

    if (listaOriginal.length === 0) {
        estrategiaRenderId++;
        listaAtualPdf = [];
        listaContainer.innerHTML = "";
        listaVazia.classList.remove("d-none");
        mercadoVantajosoAtual = "";
        totalPendentes.textContent = "0";
        totalPreco.textContent = "R$ 0,00";
        if (btnBaixarPdf) {
            btnBaixarPdf.disabled = true;
        }

        const estrategiaContainer = document.getElementById("estrategiaCompra");
        if (estrategiaContainer) {
            estrategiaContainer.style.minHeight = "";
            estrategiaContainer.innerHTML = "Ainda nao ha dados suficientes para calcular a estrategia.";
        }

        if (btnLimparLista) {
            btnLimparLista.disabled = true;
        }

        restaurarRolagem(posicaoRolagem);
        return;
    }

    listaVazia.classList.add("d-none");

    if (btnLimparLista) {
        btnLimparLista.disabled = false;
    }

    if (btnBaixarPdf) {
        btnBaixarPdf.disabled = false;
    }

    let total = 0;
    let pendentes = 0;
    let mercadoAtual = "";

    listaContainer.innerHTML = listaOrdenada.map(function (item) {
        const mostrarTituloMercado = item.mercado !== mercadoAtual;
        let blocoMercado = "";

        if (mostrarTituloMercado) {
            const subtotalMercado = calcularSubtotalMercado(listaOriginal, item.mercado);
            const mercadoDestacado = normalizarTexto(item.mercado) === normalizarTexto(mercadoVantajosoAtual);

            blocoMercado = `
                <div class="mercado-bloco ${mercadoDestacado ? "mercado-bloco-vantajoso" : ""} mt-4 mb-2" data-mercado="${escaparHtml(item.mercado)}">
                    <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
                        <h5 class="text-marrom fw-bold mb-0">${renderizarTituloMercadoComLogo(item.mercado, mercadoDestacado)}</h5>
                        <span class="badge-subtotal" data-mercado="${escaparHtml(item.mercado)}">
                            Subtotal: ${formatarPreco(subtotalMercado)}
                        </span>
                    </div>
                </div>
            `;
        }

        mercadoAtual = item.mercado;

        if (!item.comprado) {
            total += Number(item.preco) * item.quantidade;
            pendentes += item.quantidade;
        }

        return `
            ${blocoMercado}

            <div class="item-lista d-flex justify-content-between align-items-center flex-wrap gap-3" data-id="${escaparHtml(item.id)}">
                <div class="form-check">
                    <input
                        class="form-check-input checkbox-item"
                        type="checkbox"
                        data-id="${escaparHtml(item.id)}"
                        ${item.comprado ? "checked" : ""}
                    >

                    <label class="form-check-label ${item.comprado ? "text-decoration-line-through text-muted" : ""}">
                        <span class="lista-produto-nome">${escaparHtml(item.nome)}</span>
                        ${item.marca ? `<small class="lista-produto-marca">${escaparHtml(item.marca)}</small>` : ""}
                    </label>
                </div>

                <div class="d-flex align-items-center gap-2 flex-wrap lista-item-acoes">
                    <span class="fw-semibold lista-item-total">${formatarPreco(item.preco * item.quantidade)}</span>
                    <small class="text-muted">(${formatarPreco(item.preco)} un.)</small>

                    <div class="btn-group btn-group-sm" role="group" aria-label="Quantidade">
                        <button type="button" class="btn btn-outline-secondary quantidade-item" data-id="${escaparHtml(item.id)}" data-acao="diminuir" ${item.quantidade <= 1 ? "disabled" : ""}>-</button>
                        <span class="btn btn-outline-secondary disabled lista-item-quantidade">x${item.quantidade}</span>
                        <button type="button" class="btn btn-outline-secondary quantidade-item" data-id="${escaparHtml(item.id)}" data-acao="aumentar">+</button>
                    </div>

                    <button
                        class="btn btn-sm btn-outline-danger remover-item"
                        data-id="${escaparHtml(item.id)}"
                    >
                        Remover
                    </button>
                </div>
            </div>
        `;
    }).join("");

    totalPendentes.textContent = String(pendentes);
    totalPreco.textContent = formatarPreco(total);

    estrategiaRenderId++;
    calcularEstrategia(listaOriginal, estrategiaRenderId);
    ativarEventos();
    restaurarRolagem(posicaoRolagem);
}

document.addEventListener("DOMContentLoaded", function () {
    const btnLimparLista = document.getElementById("limparLista");
    const btnBaixarPdf = document.getElementById("baixarPdfLista");

    if (btnLimparLista) {
        btnLimparLista.addEventListener("click", async function () {
            const confirmado = await confirmarAcaoLista({
                titulo: "Limpar lista",
                texto: "Todos os itens serao removidos da sua lista.",
                confirmar: "Limpar lista"
            });

            if (confirmado) {
                await limparLista();
            }
        });
    }

    if (btnBaixarPdf) {
        btnBaixarPdf.disabled = true;
        btnBaixarPdf.addEventListener("click", baixarPdfChecklist);
    }

    renderizarLista();
});
