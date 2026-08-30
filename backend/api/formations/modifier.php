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
// RÉCUPÉRER JSON
// ========================================

$data = json_decode(
    file_get_contents("php://input"),
    true
);


if (!is_array($data)) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Données JSON invalides"
    ]);

    exit;
}


$nomFormation = trim($data["nom_formation"] ?? "");
$niveau = trim($data["niveau"] ?? "");
$description = trim($data["description"] ?? "");


if ($nomFormation === "" || $niveau === "") {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Nom et niveau obligatoires"
    ]);

    exit;
}


// ========================================
// VÉRIFIER EXISTENCE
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
// MODIFICATION
// ========================================

$sql = "
    UPDATE formations

    SET
        nom_formation = ?,
        niveau = ?,
        description = ?

    WHERE id = ?
";

$stmt = $pdo->prepare($sql);

$stmt->execute([
    $nomFormation,
    $niveau,
    $description,
    $id
]);


echo json_encode([

    "success" => true,

    "message" => "Formation modifiée avec succès"

]);
