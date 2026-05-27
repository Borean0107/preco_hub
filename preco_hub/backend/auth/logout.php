<?php
require_once __DIR__ . "/../config/session.php";
require_once __DIR__ . "/../helpers/response.php";
require_once __DIR__ . "/../helpers/csrf.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    jsonResponse(false, "Metodo nao permitido.", null, 405);
}

if (isset($_SESSION["usuario_id"])) {
    exigirCsrfToken();
}

session_unset();
session_destroy();

if (ini_get("session.use_cookies")) {
    $params = session_get_cookie_params();

    if (PHP_VERSION_ID >= 70300) {
        setcookie(session_name(), "", [
            "expires" => time() - 42000,
            "path" => $params["path"] ?? "/",
            "domain" => $params["domain"] ?? "",
            "secure" => (bool) ($params["secure"] ?? false),
            "httponly" => (bool) ($params["httponly"] ?? true),
            "samesite" => $params["samesite"] ?? "Lax"
        ]);
    } else {
        setcookie(
            session_name(),
            "",
            time() - 42000,
            $params["path"] ?? "/",
            $params["domain"] ?? "",
            (bool) ($params["secure"] ?? false),
            (bool) ($params["httponly"] ?? true)
        );
    }
}

jsonResponse(true, "Logout realizado com sucesso.");
