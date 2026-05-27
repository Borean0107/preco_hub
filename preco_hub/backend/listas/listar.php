<?php

require_once __DIR__ . "/../middleware/auth.php";
require_once __DIR__ . "/../config/db.php";
require_once __DIR__ . "/../helpers/lista.php";
require_once __DIR__ . "/../helpers/response.php";

$usuarioId = (int) $_SESSION["usuario_id"];
$listaId = obterListaUsuario($pdo, $usuarioId);

if (!$listaId) {
    jsonResponse(true, "Lista vazia.", []);
}

$sql = "
    SELECT
        CONCAT(lp.fk_lista_id_lista, '-', lp.fk_produto_id_produto) AS id_lista_produto,
        p.id_produto,
        p.nome_produto,
        f.nome_fabricante,
        lp.quantidade,
        lp.comprado,
        m.nome_mercado,
        mp.preco_produto_mercado,
        mp.disponibilidade_produto
    FROM lista_produto lp
    INNER JOIN produto p
        ON p.id_produto = lp.fk_produto_id_produto
    LEFT JOIN fabricante f
        ON f.id_fabricante = p.fk_fabricante_id_fabricante
    INNER JOIN mercado_produto mp
        ON mp.fk_produto_id_produto = p.id_produto
    INNER JOIN mercado m
        ON m.id_mercado = mp.fk_mercado_id_mercado
    WHERE lp.fk_lista_id_lista = ?
      AND mp.fk_mercado_id_mercado = (
          SELECT mp2.fk_mercado_id_mercado
          FROM mercado_produto mp2
          WHERE mp2.fk_produto_id_produto = p.id_produto
          ORDER BY
              mp2.disponibilidade_produto DESC,
              CASE
                  WHEN mp2.disponibilidade_produto = 1 THEN mp2.preco_produto_mercado
                  ELSE 999999999
              END ASC,
              mp2.preco_produto_mercado ASC,
              mp2.fk_mercado_id_mercado ASC
          LIMIT 1
      )
    ORDER BY p.nome_produto
";

$stmt = $pdo->prepare($sql);
$stmt->execute([$listaId]);
$itens = $stmt->fetchAll();

$data = array_map(function ($item) {
    return [
        "id_lista_produto" => $item["id_lista_produto"],
        "id_produto" => (int) $item["id_produto"],
        "nome" => $item["nome_produto"],
        "marca" => $item["nome_fabricante"],
        "nome_fabricante" => $item["nome_fabricante"],
        "quantidade" => (int) $item["quantidade"],
        "comprado" => (bool) $item["comprado"],
        "mercado" => $item["nome_mercado"],
        "preco" => (float) $item["preco_produto_mercado"],
        "disponibilidade" => (bool) $item["disponibilidade_produto"]
    ];
}, $itens);

jsonResponse(true, "Lista carregada com sucesso.", $data);
