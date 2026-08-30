<?php

require_once "../../config/cors.php";
require_once "../../config/auth.php";

/** @var array|null $authUser */
if (!isset($authUser) || !is_array($authUser)) {

    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Utilisateur non authentifié"
    ]);

    exit;
}


// ========================================
// VÉRIFIER LE RÔLE
// ========================================

if ($authUser["role"] !== "etudiant") {

    http_response_code(403);

    echo json_encode([
        "success" => false,
        "message" => "Accès réservé aux étudiants"
    ]);

    exit;
}


// ========================================
// RÉCUPÉRER L'UTILISATEUR CONNECTÉ
// ========================================

$utilisateurId = $authUser["utilisateur_id"];


// ========================================
// RÉCUPÉRER LE PROFIL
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

    WHERE e.utilisateur_id = ?

    LIMIT 1
";

$stmt = $pdo->prepare($sql);

$stmt->execute([$utilisateurId]);

$etudiant = $stmt->fetch(PDO::FETCH_ASSOC);


// ========================================
// PROFIL INTROUVABLE
// ========================================

if (!$etudiant) {

    http_response_code(404);

    echo json_encode([
        "success" => false,
        "message" => "Profil étudiant introuvable"
    ]);

    exit;
}


// ========================================
// RÉPONSE
// ========================================

echo json_encode([

    "success" => true,

    "data" => $etudiant

]);