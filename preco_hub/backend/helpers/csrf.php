<?php

require_once __DIR__ . "/../config/session.php";
require_once __DIR__ . "/response.php";

function obterCsrfToken(): string
{
    if (empty($_SESSION["csrf_token"]) || !is_string($_SESSION["csrf_token"])) {
        $_SESSION["csrf_token"] = bin2hex(random_bytes(32));
    }

    return $_SESSION["csrf_token"];
}

function exigirCsrfToken(): void
{
    $tokenSessao = $_SESSION["csrf_token"] ?? "";
    $tokenEnviado = $_SERVER["HTTP_X_CSRF_TOKEN"]
        ?? $_POST["_csrf_token"]
        ?? $_POST["csrf_token"]
        ?? "";

    if (
        !is_string($tokenSessao)
        || $tokenSessao === ""
        || !is_string($tokenEnviado)
        || $tokenEnviado === ""
        || !hash_equals($tokenSessao, $tokenEnviado)
    ) {
        jsonResponse(false, "Sessao expirada. Atualize a pagina e tente novamente.", null, 403);
    }
}
