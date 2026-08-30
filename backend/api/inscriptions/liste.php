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
// RÉCUPÉRER LES INSCRIPTIONS
// ========================================

$sql = "
    SELECT

        i.id,

        e.id AS etudiant_id,
        e.nom,
        e.prenom,
        u.email,
        e.telephone,

        f.id AS formation_id,
        f.nom_formation,
        f.niveau,

        i.annee,
        i.date_inscription

    FROM inscriptions i

    INNER JOIN etudiants e
        ON e.id = i.etudiant_id

    INNER JOIN utilisateurs u
        ON u.id = e.utilisateur_id

    INNER JOIN formations f
        ON f.id = i.formation_id

    ORDER BY i.date_inscription DESC
";


$stmt = $pdo->query($sql);

$inscriptions = $stmt->fetchAll(PDO::FETCH_ASSOC);


// ========================================
// RÉPONSE
// ========================================

echo json_encode([

    "success" => true,

    "data" => $inscriptions

]);
