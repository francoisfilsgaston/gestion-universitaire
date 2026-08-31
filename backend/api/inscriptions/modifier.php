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


if (
    !$id ||
    !filter_var($id, FILTER_VALIDATE_INT)
) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "ID d'inscription invalide"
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


$formationId = $data["formation_id"] ?? null;
$annee = trim($data["annee"] ?? "");


if (
    !$formationId ||
    $annee === ""
) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Formation et année obligatoires"
    ]);

    exit;
}


if (!filter_var($formationId, FILTER_VALIDATE_INT)) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "ID formation invalide"
    ]);

    exit;
}


// ========================================
// RÉCUPÉRER L'INSCRIPTION
// ========================================

$sql = "
    SELECT etudiant_id
    FROM inscriptions
    WHERE id = ?
    LIMIT 1
";

$stmt = $pdo->prepare($sql);

$stmt->execute([$id]);

$inscription = $stmt->fetch(PDO::FETCH_ASSOC);


if (!$inscription) {

    http_response_code(404);

    echo json_encode([
        "success" => false,
        "message" => "Inscription introuvable"
    ]);

    exit;
}


$etudiantId = $inscription["etudiant_id"];


// ========================================
// VÉRIFIER LA FORMATION
// ========================================

$sql = "
    SELECT id
    FROM formations
    WHERE id = ?
    LIMIT 1
";

$stmt = $pdo->prepare($sql);

$stmt->execute([$formationId]);


if (!$stmt->fetch()) {

    http_response_code(404);

    echo json_encode([
        "success" => false,
        "message" => "Formation introuvable"
    ]);

    exit;
}


// ========================================
// VÉRIFIER DOUBLON
// ========================================

$sql = "
    SELECT id
    FROM inscriptions
    WHERE etudiant_id = ?
    AND annee = ?
    AND id != ?
    LIMIT 1
";

$stmt = $pdo->prepare($sql);

$stmt->execute([
    $etudiantId,
    $annee,
    $id
]);


if ($stmt->fetch()) {

    http_response_code(409);

    echo json_encode([
        "success" => false,
        "message" => "Cet étudiant est déjà inscrit pour l'année académique {$annee}. Une seule inscription est autorisée par étudiant et par année."
    ]);

    exit;
}


$sql = "
    SELECT id
    FROM inscriptions
    WHERE etudiant_id = ?
    AND formation_id = ?
    AND annee = ?
    AND id != ?
    LIMIT 1
";

$stmt = $pdo->prepare($sql);

$stmt->execute([
    $etudiantId,
    $formationId,
    $annee,
    $id
]);


if ($stmt->fetch()) {

    http_response_code(409);

    echo json_encode([
        "success" => false,
        "message" => "Cette inscription existe déjà"
    ]);

    exit;
}


// ========================================
// MODIFICATION
// ========================================

$sql = "
    UPDATE inscriptions

    SET
        formation_id = ?,
        annee = ?

    WHERE id = ?
";

$stmt = $pdo->prepare($sql);

$stmt->execute([
    $formationId,
    $annee,
    $id
]);


// ========================================
// RÉPONSE
// ========================================

echo json_encode([

    "success" => true,

    "message" => "Inscription modifiée avec succès"

]);
