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
// RÉCUPÉRER LES DONNÉES JSON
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
// VÉRIFIER LES CHAMPS OBLIGATOIRES
// ========================================

$champsObligatoires = [
    "nom",
    "prenom",
    "telephone",
    "date_naissance",
    "sexe",
    "adresse",
    "nationalite"
];


foreach ($champsObligatoires as $champ) {

    if (
        !isset($data[$champ]) ||
        trim($data[$champ]) === ""
    ) {

        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Le champ '$champ' est obligatoire"
        ]);

        exit;
    }
}


// ========================================
// RÉCUPÉRER L'UTILISATEUR CONNECTÉ
// ========================================

$utilisateurId = $authUser["utilisateur_id"];


// ========================================
// VÉRIFIER SI LE PROFIL EXISTE DÉJÀ
// ========================================

$sql = "
    SELECT id
    FROM etudiants
    WHERE utilisateur_id = ?
    LIMIT 1
";

$stmt = $pdo->prepare($sql);

$stmt->execute([$utilisateurId]);

$etudiantExiste = $stmt->fetch(PDO::FETCH_ASSOC);


if ($etudiantExiste) {

    http_response_code(409);

    echo json_encode([
        "success" => false,
        "message" => "Le profil étudiant existe déjà"
    ]);

    exit;
}


// ========================================
// RÉCUPÉRER LES DONNÉES
// ========================================

$nom = trim($data["nom"]);
$prenom = trim($data["prenom"]);
$telephone = trim($data["telephone"]);
$dateNaissance = trim($data["date_naissance"]);
$sexe = trim($data["sexe"]);
$adresse = trim($data["adresse"]);
$nationalite = trim($data["nationalite"]);


// ========================================
// VÉRIFIER L'ÂGE MINIMUM (17 ANS)
// ========================================

if (
    !preg_match('/^\d{4}-\d{2}-\d{2}$/', $dateNaissance) ||
    !strtotime($dateNaissance)
) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "La date de naissance est invalide"
    ]);

    exit;
}


$birthDate = new DateTime($dateNaissance);
$today = new DateTime();
$age = $today->diff($birthDate)->y;

if ($age < 17) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "L'étudiant doit avoir au moins 17 ans. La date de naissance doit être antérieure ou égale à 2009."
    ]);

    exit;
}


// ========================================
// INSÉRER L'ÉTUDIANT
// ========================================

$sql = "
    INSERT INTO etudiants (
        utilisateur_id,
        nom,
        prenom,
        telephone,
        date_naissance,
        sexe,
        adresse,
        nationalite,
        date_reservation,
        statut
    )

    VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURDATE(), 'réservé')
";

$stmt = $pdo->prepare($sql);

$stmt->execute([
    $utilisateurId,
    $nom,
    $prenom,
    $telephone,
    $dateNaissance,
    $sexe,
    $adresse,
    $nationalite
]);


// ========================================
// RÉPONSE
// ========================================

echo json_encode([

    "success" => true,

    "message" => "Place réservée avec succès",

    "etudiant_id" => $pdo->lastInsertId(),

    "instruction" =>
    "Veuillez passer à l'université du 05/12 au 05/03 pour finaliser votre inscription."

]);
