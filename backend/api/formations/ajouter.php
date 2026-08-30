<?php

require_once "../../config/cors.php";
require_once "../../config/auth.php";
require_once "../../config/db.php";


// ========================================
// VÉRIFIER LE RÔLE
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
// RÉCUPÉRER LE JSON
// ========================================

$data = json_decode(
    file_get_contents("php://input"),
    true
);


// ========================================
// VÉRIFIER LE JSON
// ========================================

if (!is_array($data)) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Données JSON invalides"
    ]);

    exit;
}


// ========================================
// VÉRIFIER LES CHAMPS
// ========================================

if (
    empty(trim($data["nom_formation"] ?? "")) ||
    empty(trim($data["niveau"] ?? ""))
) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Le nom de la formation et le niveau sont obligatoires"
    ]);

    exit;
}


$nomFormation = trim($data["nom_formation"]);
$niveau = trim($data["niveau"]);
$description = trim($data["description"] ?? "");


// ========================================
// VÉRIFIER SI LA FORMATION EXISTE
// ========================================

$sql = "
    SELECT id
    FROM formations
    WHERE nom_formation = ?
    AND niveau = ?
    LIMIT 1
";

$stmt = $pdo->prepare($sql);

$stmt->execute([
    $nomFormation,
    $niveau
]);


if ($stmt->fetch()) {

    http_response_code(409);

    echo json_encode([
        "success" => false,
        "message" => "Cette formation existe déjà pour ce niveau"
    ]);

    exit;
}


// ========================================
// INSERTION
// ========================================

$sql = "
    INSERT INTO formations
    (nom_formation, niveau, description)
    VALUES (?, ?, ?)
";

$stmt = $pdo->prepare($sql);

$stmt->execute([
    $nomFormation,
    $niveau,
    $description
]);


// ========================================
// RÉPONSE
// ========================================

http_response_code(201);

echo json_encode([

    "success" => true,

    "message" => "Formation ajoutée avec succès",

    "formation_id" => $pdo->lastInsertId()

]);
