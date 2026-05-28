## Estrutura do projeto

| Arquivo ou pasta | Funcao |
| --- | --- |
| `TabelaBASE.xlsx` | Planilha base para popular produtos, marcas, categorias, mercados, precos e imagens. |
| `preco_hub/` | Pasta publica principal do site dentro do XAMPP. |
| `preco_hub/.htaccess` | Protege pastas internas, bloqueia arquivos sensiveis e redireciona paginas protegidas para o guardiao PHP. |
| `preco_hub/preco_hub.sql` | Script SQL com estrutura do banco, categorias, mercados e usuarios iniciais. |
| `preco_hub/index.html` | Tela principal de login. |
| `preco_hub/login.html` | Tela alternativa de login, com o mesmo fluxo do `index.html`. |
| `preco_hub/cadastro.html` | Tela de cadastro de novos usuarios. |
| `preco_hub/home.html` | Home do usuario, com busca, filtros, destaques e cards de produtos. |
| `preco_hub/comparador.html` | Tela de comparacao com tabela, resumo e grafico de precos. |
| `preco_hub/lista.html` | Lista de compras do usuario, com totais, itens, marcacao de comprado e PDF. |
| `preco_hub/adicionar-produto.html` | Area admin para cadastrar, editar, destacar e remover produtos. |
| `preco_hub/importar.html` | Area admin para importar CSV/XLSX. |
| `preco_hub/visualizador.html` | Area admin para visualizar produtos usando a mesma renderizacao da home. |
| `preco_hub/guia.html` | Pagina estatica com guia das funcionalidades. |
| `preco_hub/busca.html` | Pagina antiga de busca; hoje redireciona para o inicio. |
| `preco_hub/fundo.jpg` | Imagem de fundo usada nas telas de acesso. |
| `preco_hub/fundodashboard.png` | Imagem de fundo/apoio visual do dashboard. |

## Frontend

| Arquivo | Funcao |
| --- | --- |
| `assets/css/style.css` | Estilos gerais do site, telas de login, navbar, cards, lista, comparador, modais e responsividade. |
| `assets/js/transicoes.js` | Animacoes e transicoes entre paginas e componentes. |
| `assets/js/csrf.js` | Busca e aplica token CSRF nas requisicoes POST protegidas. |
| `assets/js/perfil.js` | Controla perfil logado, logout, troca de senha, contador da lista e acesso admin no menu. |
| `assets/js/main.js` | Carrega produtos na home/visualizador, renderiza cards, filtros, busca e botao de adicionar a lista. |
| `assets/js/pesquisa-rapida.js` | Cria a busca rapida flutuante usada nas telas do usuario. |
| `assets/js/lista.js` | Gerencia lista de compras, quantidades, totais, estrategia por mercado e geracao de PDF. |
| `assets/js/comparador.js` | Monta comparacao de produtos, tabela responsiva, estatisticas e grafico com Chart.js. |
| `assets/js/adicionar-produto.js` | Fluxo admin de cadastro, edicao, destaque, remocao, preview de imagem e categorias. |
| `assets/js/importar.js` | Envia planilha CSV/XLSX ao backend e mostra o resultado da importacao. |
| `assets/js/busca.js` | Logica da busca detalhada antiga; o HTML atual de busca redireciona. |
| `assets/js/auth/login.js` | Valida login, chama `backend/auth/login.php` e redireciona usuario/admin. |
| `assets/js/auth/cadastro.js` | Valida cadastro e envia dados para `backend/auth/register.php`. |

## Imagens

| Arquivo ou pasta | Funcao |
| --- | --- |
| `assets/img/logo/logo.png` | Logo principal com fundo. |
| `assets/img/logo/logo sem fundo.png` | Logo com fundo transparente. |
| `assets/img/icons/lupa.png` | Icone de pesquisa. |
| `assets/img/icons/lista.png` | Icone de lista de compras. |
| `assets/img/icons/mercado.png` | Icone de mercado. |
| `assets/img/icons/economia.png` | Icone de economia. |
| `assets/img/icons/grafico.png` | Icone de grafico/comparacao. |
| `assets/img/logo mercados/Logo Savegnago.png` | Logo do mercado Savegnago. |
| `assets/img/logo mercados/Logo Favetta.png` | Logo do mercado Favetta. |
| `assets/img/logo mercados/Logo Pague Menos.png` | Logo do mercado Pague Menos. |
| `assets/img/logo mercados/Logo Delta.png` | Logo do mercado Delta. |
| `assets/img/correct.png` | Imagem/icone de confirmacao. |
| `assets/img/Fundo para o gerador de PDF.png` | Fundo usado no PDF da lista. |
| `assets/img/produtos/` | Pasta criada quando produtos importados/cadastrados salvam imagens. |

## Backend PHP

| Arquivo | Funcao |
| --- | --- |
| `backend/config/db.php` | Conexao PDO com o banco MySQL `preco_hub`. |
| `backend/config/session.php` | Configura sessoes PHP em `storage/sessions`. |
| `backend/helpers/response.php` | Padroniza respostas JSON da API. |
| `backend/helpers/csrf.php` | Gera e valida token CSRF para acoes POST. |
| `backend/helpers/lista.php` | Cria, busca e consolida a lista de compras do usuario. |
| `backend/helpers/produto_schema.php` | Garante colunas usadas por produtos, como destaque e imagem longa. |
| `backend/middleware/auth.php` | Bloqueia APIs para usuarios nao autenticados. |
| `backend/middleware/admin.php` | Bloqueia APIs admin para quem nao usa `admin@gmail.com`. |
| `backend/routes/guarded-page.php` | Serve paginas protegidas e redireciona usuario sem permissao. |
| `backend/auth/login.php` | Autentica usuario e inicia sessao. |
| `backend/auth/logout.php` | Encerra sessao. |
| `backend/auth/me.php` | Retorna dados do usuario logado, total da lista e token CSRF. |
| `backend/auth/register.php` | Cadastra novo usuario. |
| `backend/auth/trocar-senha.php` | Altera senha do usuario logado. |
| `backend/categorias/listar.php` | Lista categorias cadastradas. |
| `backend/produtos/listar.php` | Lista produtos, fabricantes, categorias, mercados, precos e destaque. |
| `backend/produtos/buscar.php` | Busca produtos por termo, categoria, mercado e faixa de preco. |
| `backend/produtos/salvar.php` | Cadastra ou edita produto, imagem, categoria, marca e precos por mercado. |
| `backend/produtos/destaque.php` | Marca ou remove produto dos destaques. |
| `backend/produtos/remover.php` | Remove um produto e sua imagem local. |
| `backend/produtos/remover-todos.php` | Remove todos os produtos, precos, marcas e imagens locais. |
| `backend/importar/importar.php` | Le CSV/XLSX, interpreta produtos/precos/imagens e grava no banco. |
| `backend/listas/adicionar.php` | Adiciona produto a lista do usuario. |
| `backend/listas/listar.php` | Lista itens usando o melhor preco disponivel por produto. |
| `backend/listas/quantidade.php` | Aumenta ou diminui quantidade de um item. |
| `backend/listas/marcar.php` | Marca item como comprado ou pendente. |
| `backend/listas/remover.php` | Remove um item da lista. |
| `backend/listas/limpar.php` | Limpa todos os itens da lista do usuario. |

## Storage

| Arquivo ou pasta | Funcao |
| --- | --- |
| `storage/.htaccess` | Impede acesso publico aos arquivos de sessao. |
| `storage/.gitignore` | Ignora sessoes geradas e preserva a estrutura. |
| `storage/sessions/.gitkeep` | Mantem a pasta de sessoes versionada mesmo vazia. |

