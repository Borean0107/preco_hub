<?php

$sessionDir = __DIR__ . "/../../storage/sessions";

if (!is_dir($sessionDir)) {
    mkdir($sessionDir, 0775, true);
}

if (is_dir($sessionDir) && is_writable($sessionDir)) {
    session_save_path($sessionDir);
}

if (session_status() === PHP_SESSION_NONE) {
    $secureCookie = (
        (!empty($_SERVER["HTTPS"]) && $_SERVER["HTTPS"] !== "off")
        || (isset($_SERVER["SERVER_PORT"]) && (int) $_SERVER["SERVER_PORT"] === 443)
    );

    ini_set("session.use_strict_mode", "1");
    ini_set("session.use_only_cookies", "1");

    if (PHP_VERSION_ID >= 70300) {
        session_set_cookie_params([
            "lifetime" => 0,
            "path" => "/",
            "secure" => $secureCookie,
            "httponly" => true,
            "samesite" => "Lax"
        ]);
    } else {
        session_set_cookie_params(0, "/; samesite=Lax", "", $secureCookie, true);
    }

    session_start();
}
