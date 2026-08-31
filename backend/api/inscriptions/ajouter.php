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
// RÉCUPÉRER LES DONNÉES JSON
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


// ========================================
// RÉCUPÉRER LES CHAMPS
// ========================================

$etudiantId = $data["etudiant_id"] ?? null;
$formationId = $data["formation_id"] ?? null;
$annee = trim($data["annee"] ?? "");


// ========================================
// VALIDATION
// ========================================

if (
    !$etudiantId ||
    !$formationId ||
    $annee === ""
) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Étudiant, formation et année sont obligatoires"
    ]);

    exit;
}


if (!filter_var($etudiantId, FILTER_VALIDATE_INT)) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "ID étudiant invalide"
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
// VÉRIFIER L'ÉTUDIANT
// ========================================

$sql = "
    SELECT id
    FROM etudiants
    WHERE id = ?
    LIMIT 1
";

$stmt = $pdo->prepare($sql);

$stmt->execute([$etudiantId]);


if (!$stmt->fetch()) {

    http_response_code(404);

    echo json_encode([
        "success" => false,
        "message" => "Étudiant introuvable"
    ]);

    exit;
}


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
// VÉRIFIER SI DÉJÀ INSCRIT
// ========================================

$sql = "
    SELECT id
    FROM inscriptions
    WHERE etudiant_id = ?
    AND annee = ?
    LIMIT 1
";

$stmt = $pdo->prepare($sql);

$stmt->execute([
    $etudiantId,
    $annee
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
    LIMIT 1
";

$stmt = $pdo->prepare($sql);

$stmt->execute([
    $etudiantId,
    $formationId,
    $annee
]);


if ($stmt->fetch()) {

    http_response_code(409);

    echo json_encode([
        "success" => false,
        "message" => "Cet étudiant est déjà inscrit dans cette formation pour cette année"
    ]);

    exit;
}


// ========================================
// INSERTION
// ========================================

$sql = "
    INSERT INTO inscriptions
    (
        etudiant_id,
        formation_id,
        annee
    )

    VALUES (?, ?, ?)
";

$stmt = $pdo->prepare($sql);

$stmt->execute([
    $etudiantId,
    $formationId,
    $annee
]);


// ========================================
// METTRE À JOUR LE STATUT
// ========================================

$sql = "
    UPDATE etudiants
    SET statut = 'inscrit'
    WHERE id = ?
";

$stmt = $pdo->prepare($sql);

$stmt->execute([$etudiantId]);


// ========================================
// RÉPONSE
// ========================================

http_response_code(201);

echo json_encode([

    "success" => true,

    "message" => "Inscription enregistrée avec succès",

    "inscription_id" => $pdo->lastInsertId()

]);
