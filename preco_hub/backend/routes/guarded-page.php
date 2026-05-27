<?php

require_once __DIR__ . "/../config/session.php";

const PRECO_HUB_ADMIN_EMAIL = "admin@gmail.com";

function precoHubAppRoot()
{
    return realpath(__DIR__ . "/../..");
}

function precoHubBasePath()
{
    static $basePath = null;

    if ($basePath !== null) {
        return $basePath;
    }

    $appRoot = precoHubAppRoot();
    $documentRoot = isset($_SERVER["DOCUMENT_ROOT"]) ? realpath($_SERVER["DOCUMENT_ROOT"]) : false;

    if (!$appRoot || !$documentRoot) {
        $basePath = "";
        return $basePath;
    }

    $appRootNormalizado = str_replace("\\", "/", $appRoot);
    $documentRootNormalizado = rtrim(str_replace("\\", "/", $documentRoot), "/");

    if (stripos($appRootNormalizado, $documentRootNormalizado) !== 0) {
        $basePath = "";
        return $basePath;
    }

    $basePath = substr($appRootNormalizado, strlen($documentRootNormalizado));
    $basePath = "/" . trim($basePath, "/");

    if ($basePath === "/") {
        $basePath = "";
    }

    return $basePath;
}

function precoHubUrl($path)
{
    return rtrim(precoHubBasePath(), "/") . "/" . ltrim($path, "/");
}

function precoHubSecurityHeaders()
{
    header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");
    header("Pragma: no-cache");
    header("Expires: 0");
    header("X-Content-Type-Options: nosniff");
    header("X-Frame-Options: SAMEORIGIN");
    header("Referrer-Policy: strict-origin-when-cross-origin");
}

function precoHubUsuarioAutenticado()
{
    return isset($_SESSION["usuario_id"]) && (int) $_SESSION["usuario_id"] > 0;
}

function precoHubUsuarioAdmin()
{
    $email = strtolower((string) ($_SESSION["usuario_email"] ?? ""));
    return precoHubUsuarioAutenticado() && $email === PRECO_HUB_ADMIN_EMAIL;
}

function precoHubRedirecionar($path, $status = 302)
{
    precoHubSecurityHeaders();
    header("Location: " . precoHubUrl($path), true, $status);
    exit;
}

function precoHubNegar($status)
{
    precoHubSecurityHeaders();
    http_response_code($status);
    header("Content-Type: text/plain; charset=utf-8");
    echo $status === 404 ? "Pagina nao encontrada." : "Acesso negado.";
    exit;
}

function precoHubResolverPagina($access, $page)
{
    $paginasUsuario = [
        "home" => "home.html",
        "comparador" => "comparador.html",
        "lista" => "lista.html",
        "guia" => "guia.html"
    ];

    $paginasAdmin = [
        "adicionar-produto" => "adicionar-produto.html",
        "importar" => "importar.html",
        "visualizador" => "visualizador.html"
    ];

    if ($access === "admin") {
        return $paginasAdmin[$page] ?? null;
    }

    if ($access === "user") {
        return $paginasUsuario[$page] ?? null;
    }

    return null;
}

function precoHubServirPagina($arquivoRelativo)
{
    $appRoot = precoHubAppRoot();
    $arquivo = $appRoot ? realpath($appRoot . DIRECTORY_SEPARATOR . $arquivoRelativo) : false;
    $appRootNormalizado = $appRoot ? rtrim(str_replace("\\", "/", $appRoot), "/") : "";
    $arquivoNormalizado = $arquivo ? str_replace("\\", "/", $arquivo) : "";

    if (!$arquivo || !$appRootNormalizado || strpos($arquivoNormalizado, $appRootNormalizado . "/") !== 0 || !is_file($arquivo)) {
        precoHubNegar(404);
    }

    precoHubSecurityHeaders();
    header("Content-Type: text/html; charset=utf-8");
    readfile($arquivo);
    exit;
}

$access = $_GET["access"] ?? "user";
$page = $_GET["page"] ?? "";
$arquivoRelativo = precoHubResolverPagina($access, $page);

if (!$arquivoRelativo) {
    precoHubNegar(404);
}

if (!precoHubUsuarioAutenticado()) {
    precoHubRedirecionar("index.html");
}

if ($access === "admin" && !precoHubUsuarioAdmin()) {
    precoHubRedirecionar("home.html?acesso=restrito");
}

precoHubServirPagina($arquivoRelativo);
