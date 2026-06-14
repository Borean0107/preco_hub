-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jun 15, 2026 at 12:11 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `preco_hub`
--

-- --------------------------------------------------------

--
-- Table structure for table `categoria`
--

CREATE TABLE `categoria` (
  `id_categoria` int(11) NOT NULL,
  `nome_categoria` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `categoria`
--

INSERT INTO `categoria` (`id_categoria`, `nome_categoria`) VALUES
(15, 'Achocolatado'),
(9, 'Açúcar'),
(1, 'Arroz'),
(18, 'Bebidas'),
(11, 'Biscoito'),
(4, 'Café'),
(7, 'Farinha'),
(2, 'Feijão'),
(20, 'Frios'),
(13, 'Higiene'),
(19, 'Laticínios'),
(5, 'Leite'),
(12, 'Limpeza'),
(3, 'Macarrão'),
(17, 'Maionese'),
(14, 'Margarina'),
(10, 'Molho'),
(6, 'Óleo'),
(16, 'Sal'),
(8, 'Suco');

-- --------------------------------------------------------

--
-- Table structure for table `fabricante`
--

CREATE TABLE `fabricante` (
  `id_fabricante` int(11) NOT NULL,
  `nome_fabricante` varchar(120) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `fabricante`
--

INSERT INTO `fabricante` (`id_fabricante`, `nome_fabricante`) VALUES
(208, 'Aurora'),
(186, 'Camil'),
(204, 'Cisne'),
(207, 'Coca-Cola'),
(199, 'Colgate'),
(191, 'Dona Benta'),
(201, 'Dove'),
(206, 'Heinz'),
(205, 'Hellmann\'s'),
(187, 'Italac'),
(189, 'Liza'),
(203, 'Nescau'),
(209, 'Nestlé'),
(198, 'Neve'),
(196, 'Omo'),
(188, 'Pilão'),
(197, 'Pinho Sol'),
(193, 'Predilecta'),
(202, 'Qualy'),
(190, 'Renata'),
(211, 'Sadia'),
(210, 'Scala'),
(212, 'Scotch-Brite'),
(200, 'Seda'),
(213, 'Sempre Livre'),
(185, 'Tio João'),
(194, 'Trakinas'),
(192, 'União'),
(195, 'Ypê');

-- --------------------------------------------------------

--
-- Table structure for table `lista`
--

CREATE TABLE `lista` (
  `id_lista` int(11) NOT NULL,
  `nome_lista` varchar(120) NOT NULL,
  `data_criacao_lista` datetime NOT NULL DEFAULT current_timestamp(),
  `fk_usuario_id_usuario` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `lista`
--

INSERT INTO `lista` (`id_lista`, `nome_lista`, `data_criacao_lista`, `fk_usuario_id_usuario`) VALUES
(4, 'Minha lista', '2026-06-14 19:08:43', 1);

-- --------------------------------------------------------

--
-- Table structure for table `lista_produto`
--

CREATE TABLE `lista_produto` (
  `fk_lista_id_lista` int(11) NOT NULL,
  `fk_produto_id_produto` int(11) NOT NULL,
  `quantidade` int(11) NOT NULL DEFAULT 1,
  `comprado` tinyint(1) NOT NULL DEFAULT 0,
  `data_adicao` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `lista_produto`
--

INSERT INTO `lista_produto` (`fk_lista_id_lista`, `fk_produto_id_produto`, `quantidade`, `comprado`, `data_adicao`) VALUES
(4, 211, 1, 0, '2026-06-14 19:08:43');

-- --------------------------------------------------------

--
-- Table structure for table `mercado`
--

CREATE TABLE `mercado` (
  `id_mercado` int(11) NOT NULL,
  `nome_mercado` varchar(120) NOT NULL,
  `cnpj_mercado` varchar(18) DEFAULT NULL,
  `endereco_mercado` varchar(180) DEFAULT NULL,
  `bairro_mercado` varchar(100) DEFAULT NULL,
  `cidade_mercado` varchar(100) DEFAULT NULL,
  `estado_mercado` varchar(2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `mercado`
--

INSERT INTO `mercado` (`id_mercado`, `nome_mercado`, `cnpj_mercado`, `endereco_mercado`, `bairro_mercado`, `cidade_mercado`, `estado_mercado`) VALUES
(1, 'Savegnago', '00.000.000/0001-01', 'Rua Exemplo, 100', 'Centro', 'Araras', 'SP'),
(2, 'Favetta', '00.000.000/0001-02', 'Av. Exemplo, 200', 'Jardim', 'Araras', 'SP'),
(3, 'Pague Menos', '00.000.000/0001-03', 'Rua Modelo, 300', 'Vila', 'Araras', 'SP'),
(4, 'Delta', NULL, NULL, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `mercado_produto`
--

CREATE TABLE `mercado_produto` (
  `fk_mercado_id_mercado` int(11) NOT NULL,
  `fk_produto_id_produto` int(11) NOT NULL,
  `preco_produto_mercado` decimal(10,2) NOT NULL,
  `data_atualizacao_preco` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `disponibilidade_produto` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `mercado_produto`
--

INSERT INTO `mercado_produto` (`fk_mercado_id_mercado`, `fk_produto_id_produto`, `preco_produto_mercado`, `data_atualizacao_preco`, `disponibilidade_produto`) VALUES
(1, 192, 24.99, '2026-06-14 18:57:12', 1),
(1, 193, 8.89, '2026-06-14 18:57:01', 1),
(1, 194, 4.89, '2026-06-14 18:56:46', 1),
(1, 195, 18.49, '2026-06-14 18:56:35', 1),
(1, 196, 6.89, '2026-06-14 18:56:22', 1),
(1, 197, 3.89, '2026-06-14 18:56:11', 1),
(1, 198, 4.59, '2026-06-14 18:55:59', 1),
(1, 199, 4.19, '2026-06-14 18:55:47', 1),
(1, 200, 2.59, '2026-06-14 18:55:36', 1),
(1, 201, 2.99, '2026-06-14 18:55:16', 1),
(1, 202, 2.29, '2026-06-14 18:55:06', 1),
(1, 203, 11.69, '2026-06-14 18:54:56', 1),
(1, 204, 8.79, '2026-06-14 18:54:47', 1),
(1, 205, 18.59, '2026-06-14 18:54:37', 1),
(1, 207, 10.79, '2026-06-14 18:54:20', 1),
(1, 208, 11.89, '2026-06-14 18:54:12', 1),
(1, 209, 3.59, '2026-06-14 18:54:03', 1),
(1, 210, 8.09, '2026-06-14 18:53:49', 1),
(1, 211, 8.79, '2026-06-14 18:53:39', 1),
(1, 212, 2.89, '2026-06-14 18:53:32', 1),
(1, 213, 10.29, '2026-06-14 18:53:22', 1),
(1, 214, 13.19, '2026-06-14 18:53:10', 1),
(1, 215, 9.79, '2026-06-14 18:53:01', 1),
(1, 216, 17.29, '2026-06-14 18:52:53', 1),
(1, 217, 3.39, '2026-06-14 18:52:44', 1),
(1, 218, 22.79, '2026-06-14 18:52:36', 1),
(1, 219, 8.69, '2026-06-14 18:52:28', 1),
(1, 220, 6.09, '2026-06-14 18:52:18', 1),
(1, 221, 9.19, '2026-06-14 18:57:23', 1),
(2, 192, 25.49, '2026-06-14 18:57:12', 1),
(2, 193, 9.29, '2026-06-14 18:57:01', 1),
(2, 194, 4.79, '2026-06-14 18:56:46', 1),
(2, 195, 19.29, '2026-06-14 18:56:35', 1),
(2, 196, 7.19, '2026-06-14 18:56:22', 1),
(2, 197, 3.69, '2026-06-14 18:56:11', 1),
(2, 198, 4.49, '2026-06-14 18:55:59', 1),
(2, 199, 4.39, '2026-06-14 18:55:47', 1),
(2, 200, 2.49, '2026-06-14 18:55:36', 1),
(2, 201, 2.89, '2026-06-14 18:55:16', 1),
(2, 202, 2.19, '2026-06-14 18:55:06', 1),
(2, 203, 12.19, '2026-06-14 18:54:56', 1),
(2, 204, 8.49, '2026-06-14 18:54:47', 1),
(2, 205, 19.49, '2026-06-14 18:54:37', 1),
(2, 207, 11.29, '2026-06-14 18:54:20', 1),
(2, 208, 11.49, '2026-06-14 18:54:12', 1),
(2, 209, 3.49, '2026-06-14 18:54:03', 1),
(2, 210, 7.89, '2026-06-14 18:53:49', 1),
(2, 211, 9.09, '2026-06-14 18:53:39', 1),
(2, 212, 2.79, '2026-06-14 18:53:32', 1),
(2, 213, 9.99, '2026-06-14 18:53:22', 1),
(2, 214, 12.79, '2026-06-14 18:53:10', 1),
(2, 215, 9.49, '2026-06-14 18:53:01', 1),
(2, 216, 16.79, '2026-06-14 18:52:53', 1),
(2, 217, 3.29, '2026-06-14 18:52:44', 1),
(2, 218, 23.49, '2026-06-14 18:52:36', 1),
(2, 219, 8.39, '2026-06-14 18:52:28', 1),
(2, 220, 5.89, '2026-06-14 18:52:18', 1),
(2, 221, 8.89, '2026-06-14 18:57:23', 1),
(3, 192, 24.69, '2026-06-14 18:57:12', 1),
(3, 193, 9.05, '2026-06-14 18:57:01', 1),
(3, 194, 4.99, '2026-06-14 18:56:46', 1),
(3, 195, 18.90, '2026-06-14 18:56:35', 1),
(3, 196, 6.99, '2026-06-14 18:56:22', 1),
(3, 197, 3.79, '2026-06-14 18:56:11', 1),
(3, 198, 4.69, '2026-06-14 18:55:59', 1),
(3, 199, 4.29, '2026-06-14 18:55:47', 1),
(3, 200, 2.69, '2026-06-14 18:55:36', 1),
(3, 201, 2.79, '2026-06-14 18:55:16', 1),
(3, 202, 2.39, '2026-06-14 18:55:06', 1),
(3, 203, 11.90, '2026-06-14 18:54:56', 1),
(3, 204, 8.69, '2026-06-14 18:54:47', 1),
(3, 205, 18.99, '2026-06-14 18:54:37', 1),
(3, 207, 10.59, '2026-06-14 18:54:20', 1),
(3, 208, 11.69, '2026-06-14 18:54:12', 1),
(3, 209, 3.39, '2026-06-14 18:54:03', 1),
(3, 210, 8.29, '2026-06-14 18:53:49', 1),
(3, 211, 8.99, '2026-06-14 18:53:39', 1),
(3, 212, 2.99, '2026-06-14 18:53:32', 1),
(3, 213, 10.49, '2026-06-14 18:53:22', 1),
(3, 214, 12.99, '2026-06-14 18:53:10', 1),
(3, 215, 9.29, '2026-06-14 18:53:01', 1),
(3, 216, 17.49, '2026-06-14 18:52:53', 1),
(3, 217, 3.49, '2026-06-14 18:52:44', 1),
(3, 218, 22.49, '2026-06-14 18:52:36', 1),
(3, 219, 8.89, '2026-06-14 18:52:28', 1),
(3, 220, 6.29, '2026-06-14 18:52:18', 1),
(3, 221, 9.49, '2026-06-14 18:57:23', 1),
(4, 192, 23.99, '2026-06-14 18:57:12', 1),
(4, 193, 8.79, '2026-06-14 18:57:01', 1),
(4, 194, 4.69, '2026-06-14 18:56:46', 1),
(4, 195, 18.79, '2026-06-14 18:56:35', 1),
(4, 196, 6.79, '2026-06-14 18:56:22', 1),
(4, 197, 3.99, '2026-06-14 18:56:11', 1),
(4, 198, 4.39, '2026-06-14 18:55:59', 1),
(4, 199, 4.49, '2026-06-14 18:55:47', 1),
(4, 200, 2.39, '2026-06-14 18:55:36', 1),
(4, 201, 3.09, '2026-06-14 18:55:16', 1),
(4, 202, 2.09, '2026-06-14 18:55:06', 1),
(4, 203, 11.49, '2026-06-14 18:54:56', 1),
(4, 204, 8.99, '2026-06-14 18:54:47', 1),
(4, 205, 18.49, '2026-06-14 18:54:37', 1),
(4, 207, 10.99, '2026-06-14 18:54:20', 1),
(4, 208, 11.19, '2026-06-14 18:54:12', 1),
(4, 209, 3.69, '2026-06-14 18:54:03', 1),
(4, 210, 7.79, '2026-06-14 18:53:49', 1),
(4, 211, 8.69, '2026-06-14 18:53:39', 1),
(4, 212, 2.69, '2026-06-14 18:53:32', 1),
(4, 213, 10.19, '2026-06-14 18:53:22', 1),
(4, 214, 12.59, '2026-06-14 18:53:10', 1),
(4, 215, 9.69, '2026-06-14 18:53:01', 1),
(4, 216, 16.59, '2026-06-14 18:52:53', 1),
(4, 217, 3.19, '2026-06-14 18:52:44', 1),
(4, 218, 23.19, '2026-06-14 18:52:36', 1),
(4, 219, 8.29, '2026-06-14 18:52:28', 1),
(4, 220, 5.79, '2026-06-14 18:52:18', 1),
(4, 221, 8.69, '2026-06-14 18:57:23', 1);

-- --------------------------------------------------------

--
-- Table structure for table `produto`
--

CREATE TABLE `produto` (
  `id_produto` int(11) NOT NULL,
  `nome_produto` varchar(150) NOT NULL,
  `descricao_produto` text DEFAULT NULL,
  `imagem_produto` text NOT NULL,
  `codigo_barras_produto` varchar(50) DEFAULT NULL,
  `destaque_produto` tinyint(1) NOT NULL DEFAULT 0,
  `fk_categoria_id_categoria` int(11) NOT NULL,
  `fk_fabricante_id_fabricante` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `produto`
--

INSERT INTO `produto` (`id_produto`, `nome_produto`, `descricao_produto`, `imagem_produto`, `codigo_barras_produto`, `destaque_produto`, `fk_categoria_id_categoria`, `fk_fabricante_id_fabricante`) VALUES
(192, 'Arroz 5kg', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/arroz joão.webp', NULL, 1, 1, 185),
(193, 'Feijão Carioca 1kg', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/feijão.webp', NULL, 0, 2, 186),
(194, 'Leite Integral 1L', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/leite italac.webp', NULL, 0, 5, 187),
(195, 'Café Torrado e Moído 500g', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/cafe.webp', NULL, 0, 4, 188),
(196, 'Óleo de Soja 900ml', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/oleo.webp', NULL, 0, 6, 189),
(197, 'Macarrão Espaguete 500g', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/macarrão.webp', NULL, 0, 3, 190),
(198, 'Farinha de Trigo 1kg', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/farinha d.webp', NULL, 0, 7, 191),
(199, 'Açúcar Refinado 1kg', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/acucar uniao.webp', NULL, 1, 9, 192),
(200, 'Molho de Tomate 300g', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/molho tomate.webp', NULL, 0, 10, 193),
(201, 'Biscoito Recheado 130g', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/biscoito.webp', NULL, 1, 11, 194),
(202, 'Detergente Líquido 500ml', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/ype.webp', NULL, 0, 12, 195),
(203, 'Sabão em Pó 800g', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/omo.webp', NULL, 0, 12, 196),
(204, 'Desinfetante 2L', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/desinfetante pinho sol.webp', NULL, 0, 12, 197),
(205, 'Papel Higiênico 24 Rolos', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/papel higi.webp', NULL, 0, 13, 198),
(207, 'Shampoo 350ml', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/shampoo.webp', NULL, 0, 13, 200),
(208, 'Condicionador 350ml', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/condicionador.webp', NULL, 0, 13, 200),
(209, 'Sabonete 90g', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/sabonete.webp', NULL, 0, 13, 201),
(210, 'Margarina 500g', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/margarina qualy.webp', NULL, 0, 14, 202),
(211, 'Achocolatado em Pó 370g', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/nescau.webp', NULL, 1, 15, 203),
(212, 'Sal Refinado 1kg', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/sal cisne.webp', NULL, 0, 16, 204),
(213, 'Maionese 500g', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/maionese hellmans.webp', NULL, 0, 17, 205),
(214, 'Ketchup 400g', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/ketchup heinz.webp', NULL, 0, 10, 206),
(215, 'Refrigerante Cola 2L', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/coca cola.webp', NULL, 0, 18, 207),
(216, 'Suco Integral Uva 1,5L', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/suco uva aurora.webp', NULL, 0, 18, 208),
(217, 'Iogurte Natural 170g', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/iogurte natural.webp', NULL, 0, 19, 209),
(218, 'Queijo Mussarela 500g', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/mussarela.webp', NULL, 0, 19, 210),
(219, 'Presunto Fatiado 200g', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/presunto fatiado.webp', NULL, 0, 20, 211),
(220, 'Esponja Multiuso 4 Unidades', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/buxa.webp', NULL, 0, 12, 212),
(221, 'Absorvente com Abas 16 Unidades', 'Produto cadastrado pelo sistema.', 'assets/img/produtos/absorvente.webp', NULL, 1, 13, 213);

-- --------------------------------------------------------

--
-- Table structure for table `usuario`
--

CREATE TABLE `usuario` (
  `id_usuario` int(11) NOT NULL,
  `nome_usuario` varchar(120) NOT NULL,
  `email_usuario` varchar(150) NOT NULL,
  `senha_usuario` varchar(255) NOT NULL,
  `data_criacao_usuario` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `usuario`
--

INSERT INTO `usuario` (`id_usuario`, `nome_usuario`, `email_usuario`, `senha_usuario`, `data_criacao_usuario`) VALUES
(1, 'admin', 'admin@gmail.com', '$2y$10$IqcGp03nc2fIbKzVVGqVveokmM8K9Odvr.yDJ10r2MmaT0aRMhubm', '2026-04-29 00:00:00');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `categoria`
--
ALTER TABLE `categoria`
  ADD PRIMARY KEY (`id_categoria`),
  ADD UNIQUE KEY `nome_categoria` (`nome_categoria`);

--
-- Indexes for table `fabricante`
--
ALTER TABLE `fabricante`
  ADD PRIMARY KEY (`id_fabricante`),
  ADD UNIQUE KEY `nome_fabricante` (`nome_fabricante`);

--
-- Indexes for table `lista`
--
ALTER TABLE `lista`
  ADD PRIMARY KEY (`id_lista`),
  ADD UNIQUE KEY `uq_lista_usuario` (`fk_usuario_id_usuario`);

--
-- Indexes for table `lista_produto`
--
ALTER TABLE `lista_produto`
  ADD PRIMARY KEY (`fk_lista_id_lista`,`fk_produto_id_produto`),
  ADD KEY `fk_lista_produto_produto` (`fk_produto_id_produto`);

--
-- Indexes for table `mercado`
--
ALTER TABLE `mercado`
  ADD PRIMARY KEY (`id_mercado`),
  ADD UNIQUE KEY `nome_mercado` (`nome_mercado`);

--
-- Indexes for table `mercado_produto`
--
ALTER TABLE `mercado_produto`
  ADD PRIMARY KEY (`fk_mercado_id_mercado`,`fk_produto_id_produto`),
  ADD KEY `fk_mercado_produto_produto` (`fk_produto_id_produto`),
  ADD KEY `idx_mercado_produto_produto_preco` (`fk_produto_id_produto`,`preco_produto_mercado`);

--
-- Indexes for table `produto`
--
ALTER TABLE `produto`
  ADD PRIMARY KEY (`id_produto`),
  ADD UNIQUE KEY `uq_produto_nome` (`nome_produto`),
  ADD UNIQUE KEY `codigo_barras_produto` (`codigo_barras_produto`),
  ADD KEY `idx_produto_destaque` (`destaque_produto`),
  ADD KEY `fk_produto_categoria` (`fk_categoria_id_categoria`),
  ADD KEY `fk_produto_fabricante` (`fk_fabricante_id_fabricante`);

--
-- Indexes for table `usuario`
--
ALTER TABLE `usuario`
  ADD PRIMARY KEY (`id_usuario`),
  ADD UNIQUE KEY `email_usuario` (`email_usuario`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `categoria`
--
ALTER TABLE `categoria`
  MODIFY `id_categoria` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `fabricante`
--
ALTER TABLE `fabricante`
  MODIFY `id_fabricante` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=214;

--
-- AUTO_INCREMENT for table `lista`
--
ALTER TABLE `lista`
  MODIFY `id_lista` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `mercado`
--
ALTER TABLE `mercado`
  MODIFY `id_mercado` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `produto`
--
ALTER TABLE `produto`
  MODIFY `id_produto` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=222;

--
-- AUTO_INCREMENT for table `usuario`
--
ALTER TABLE `usuario`
  MODIFY `id_usuario` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `lista`
--
ALTER TABLE `lista`
  ADD CONSTRAINT `fk_lista_usuario` FOREIGN KEY (`fk_usuario_id_usuario`) REFERENCES `usuario` (`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `lista_produto`
--
ALTER TABLE `lista_produto`
  ADD CONSTRAINT `fk_lista_produto_lista` FOREIGN KEY (`fk_lista_id_lista`) REFERENCES `lista` (`id_lista`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_lista_produto_produto` FOREIGN KEY (`fk_produto_id_produto`) REFERENCES `produto` (`id_produto`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `mercado_produto`
--
ALTER TABLE `mercado_produto`
  ADD CONSTRAINT `fk_mercado_produto_mercado` FOREIGN KEY (`fk_mercado_id_mercado`) REFERENCES `mercado` (`id_mercado`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_mercado_produto_produto` FOREIGN KEY (`fk_produto_id_produto`) REFERENCES `produto` (`id_produto`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `produto`
--
ALTER TABLE `produto`
  ADD CONSTRAINT `fk_produto_categoria` FOREIGN KEY (`fk_categoria_id_categoria`) REFERENCES `categoria` (`id_categoria`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_produto_fabricante` FOREIGN KEY (`fk_fabricante_id_fabricante`) REFERENCES `fabricante` (`id_fabricante`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
