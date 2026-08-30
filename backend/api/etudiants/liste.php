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
// RÉCUPÉRER LES ÉTUDIANTS
// ========================================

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
