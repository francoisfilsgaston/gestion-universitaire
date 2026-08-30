<?php

require_once "../../config/cors.php";
require_once "../../config/auth.php";
require_once "../../config/db.php";


// ========================================
// VÉRIFIER L'AUTHENTIFICATION
// ========================================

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
// VÉRIFIER LE RÔLE ADMIN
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
// CHAMPS OBLIGATOIRES
// ========================================

$champsObligatoires = [

    "email",
    "password",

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
        trim((string)$data[$champ]) === ""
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
// RÉCUPÉRER LES DONNÉES
// ========================================

$email = trim($data["email"]);

$password = $data["password"];

$nom = trim($data["nom"]);

$prenom = trim($data["prenom"]);

$telephone = trim($data["telephone"]);

$dateNaissance = trim($data["date_naissance"]);

$sexe = trim($data["sexe"]);

$adresse = trim($data["adresse"]);

$nationalite = trim($data["nationalite"]);


// ========================================
// VÉRIFIER LA DATE DE NAISSANCE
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
// VÉRIFIER L'EMAIL
// ========================================

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Adresse email invalide"
    ]);

    exit;
}


// ========================================
// VÉRIFIER LE MOT DE PASSE
// ========================================

if (strlen($password) < 6) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Le mot de passe doit contenir au moins 6 caractères"
    ]);

    exit;
}


// ========================================
// VÉRIFIER SI L'EMAIL EXISTE
// ========================================

$sql = "
    SELECT id
    FROM utilisateurs
    WHERE email = ?
    LIMIT 1
";

$stmt = $pdo->prepare($sql);

$stmt->execute([$email]);

$utilisateurExiste = $stmt->fetch(PDO::FETCH_ASSOC);


if ($utilisateurExiste) {

    http_response_code(409);

    echo json_encode([
        "success" => false,
        "message" => "Cette adresse email est déjà utilisée"
    ]);

    exit;
}


// ========================================
// HASHER LE MOT DE PASSE
// ========================================

$passwordHash = password_hash(
    $password,
    PASSWORD_DEFAULT
);


// ========================================
// TRANSACTION
// ========================================

try {

    $pdo->beginTransaction();


    // ====================================
    // CRÉER LE COMPTE UTILISATEUR
    // ====================================

    $sql = "
        INSERT INTO utilisateurs (
            email,
            password,
            role
        )

        VALUES (?, ?, 'etudiant')
    ";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([

        $email,
        $passwordHash

    ]);


    $utilisateurId =
        $pdo->lastInsertId();


    // ====================================
    // CRÉER LE PROFIL ÉTUDIANT
    // ====================================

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

        VALUES (
            ?, ?, ?, ?, ?, ?, ?, ?, CURDATE(), 'reservé'
        )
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


    $etudiantId =
        $pdo->lastInsertId();


    // ====================================
    // VALIDER
    // ====================================

    $pdo->commit();


    // ====================================
    // RÉPONSE
    // ====================================

    http_response_code(201);

    echo json_encode([

        "success" => true,

        "message" =>
        "Étudiant ajouté avec succès",

        "data" => [

            "etudiant_id" =>
            $etudiantId,

            "utilisateur_id" =>
            $utilisateurId,

            "email" =>
            $email,

            "nom" =>
            $nom,

            "prenom" =>
            $prenom,

            "statut" =>
            "reservé"

        ]

    ]);
} catch (PDOException $e) {


    // ====================================
    // ANNULER LA TRANSACTION
    // ====================================

    if ($pdo->inTransaction()) {

        $pdo->rollBack();
    }


    http_response_code(500);

    echo json_encode([

        "success" => false,

        "message" =>
        "Erreur lors de l'ajout de l'étudiant"

    ]);
}
