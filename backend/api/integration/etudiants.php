<?php

header("Content-Type: application/json; charset=UTF-8");

require_once "../../config/db.php";
require_once "../../config/integration.php";


// ========================================
// VÉRIFIER LA CLÉ API
// ========================================

$headers = getallheaders();

$apiKey =
    $headers["X-API-KEY"]
    ?? $headers["x-api-key"]
    ?? null;


if (!$apiKey) {

    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Clé API manquante"
    ]);

    exit;
}


if (!hash_equals(API_KEY_STAGES, $apiKey)) {

    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Clé API invalide"
    ]);

    exit;
}


// ========================================
// RÉCUPÉRER LES ÉTUDIANTS
// ========================================

try {

    $sql = "
        SELECT
            e.id,
            e.nom,
            e.prenom,
            u.email,
            e.telephone,
            e.date_naissance,
            e.sexe,
            e.adresse,
            e.nationalite,
            e.date_reservation,
            e.statut

        FROM etudiants e

        INNER JOIN utilisateurs u
            ON u.id = e.utilisateur_id

        ORDER BY e.id DESC
    ";

    $stmt = $pdo->query($sql);

    $etudiants = $stmt->fetchAll(PDO::FETCH_ASSOC);


    // ========================================
    // RÉPONSE
    // ========================================

    echo json_encode([
        "success" => true,
        "data" => $etudiants
    ]);
} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Erreur lors de la récupération des étudiants"
    ]);
}
