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
// RÉCUPÉRER L'ÉTUDIANT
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
// SUPPRIMER
// ========================================

$sql = "
    DELETE FROM inscriptions
    WHERE id = ?
";

$stmt = $pdo->prepare($sql);

$stmt->execute([$id]);


// ========================================
// VÉRIFIER S'IL RESTE UNE INSCRIPTION
// ========================================

$sql = "
    SELECT COUNT(*) AS total
    FROM inscriptions
    WHERE etudiant_id = ?
";

$stmt = $pdo->prepare($sql);

$stmt->execute([$etudiantId]);

$result = $stmt->fetch(PDO::FETCH_ASSOC);


// ========================================
// METTRE À JOUR LE STATUT
// ========================================

if ((int)$result["total"] === 0) {

    $sql = "
        UPDATE etudiants
        SET statut = 'réservé'
        WHERE id = ?
    ";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([$etudiantId]);
}


// ========================================
// RÉPONSE
// ========================================

echo json_encode([

    "success" => true,

    "message" => "Inscription supprimée avec succès"

]);
