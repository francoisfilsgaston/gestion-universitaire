<?php

require_once "../../config/cors.php";
require_once "../../config/auth.php";
require_once "../../config/db.php";


// ========================================
// VÉRIFIER ADMIN
// ========================================

if ($authUser["role"] !== "admin") {

    http_response_code(403);

    echo json_encode([
        "success" => false,
        "message" => "Accès réservé à l'administrateur"
    ]);

    exit;
}


// ========================================
// RÉCUPÉRER ID
// ========================================

$id = $_GET["id"] ?? null;


if (!$id || !filter_var($id, FILTER_VALIDATE_INT)) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "ID de formation invalide"
    ]);

    exit;
}


// ========================================
// VÉRIFIER SI EXISTE
// ========================================

$sql = "
    SELECT id
    FROM formations
    WHERE id = ?
";

$stmt = $pdo->prepare($sql);

$stmt->execute([$id]);


if (!$stmt->fetch()) {

    http_response_code(404);

    echo json_encode([
        "success" => false,
        "message" => "Formation introuvable"
    ]);

    exit;
}


// ========================================
// SUPPRESSION
// ========================================

$sql = "
    DELETE FROM formations
    WHERE id = ?
";

$stmt = $pdo->prepare($sql);

$stmt->execute([$id]);


echo json_encode([

    "success" => true,

    "message" => "Formation supprimée avec succès"

]);
