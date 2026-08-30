<?php

require_once "../../config/cors.php";
require_once "../../config/auth.php";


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

$utilisateurId =
    $authUser["utilisateur_id"];


// ========================================
// RÉCUPÉRER RÉSERVATION + INSCRIPTION
// ========================================

$sql = "

    SELECT

        e.id AS etudiant_id,

        e.nom,
        e.prenom,

        e.date_reservation,
        e.statut,

        i.id AS inscription_id,
        i.annee,
        i.date_inscription,

        f.id AS formation_id,
        f.nom_formation,
        f.niveau

    FROM etudiants e

    LEFT JOIN inscriptions i
        ON i.etudiant_id = e.id

    LEFT JOIN formations f
        ON f.id = i.formation_id

    WHERE e.utilisateur_id = ?

    ORDER BY i.date_inscription DESC

    LIMIT 1

";


$stmt = $pdo->prepare($sql);

$stmt->execute([
    $utilisateurId
]);


$reservation =
    $stmt->fetch(PDO::FETCH_ASSOC);


// ========================================
// RÉSERVATION INTROUVABLE
// ========================================

if (!$reservation) {

    http_response_code(404);

    echo json_encode([
        "success" => false,
        "message" => "Aucune réservation trouvée"
    ]);

    exit;
}


// ========================================
// RÉPONSE
// ========================================

echo json_encode([

    "success" => true,

    "data" => [

        "etudiant" => [

            "id" =>
            $reservation["etudiant_id"],

            "nom" =>
            $reservation["nom"],

            "prenom" =>
            $reservation["prenom"]

        ],


        "reservation" => [

            "date" =>
            $reservation["date_reservation"],

            "statut" =>
            $reservation["statut"]

        ],


        "inscription" =>

        $reservation["inscription_id"]

            ? [

                "id" =>
                $reservation["inscription_id"],

                "formation_id" =>
                $reservation["formation_id"],

                "formation" =>
                $reservation["nom_formation"],

                "niveau" =>
                $reservation["niveau"],

                "annee" =>
                $reservation["annee"],

                "date" =>
                $reservation["date_inscription"]

            ]

            : null

    ]

]);
