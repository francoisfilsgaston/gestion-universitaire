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
// RÉCUPÉRER LES FORMATIONS
// ========================================

$sql = "
    SELECT
        id,
        nom_formation,
        niveau,
        description

    FROM formations

    ORDER BY nom_formation ASC
";

$stmt = $pdo->query($sql);

$formations = $stmt->fetchAll(PDO::FETCH_ASSOC);


// ========================================
// RÉPONSE
// ========================================

echo json_encode([

    "success" => true,

    "data" => $formations

]);
