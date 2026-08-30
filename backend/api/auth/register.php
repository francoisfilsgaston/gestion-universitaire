<?php

require_once "../../config/cors.php";
require_once "../../config/db.php";


// Récupération du JSON envoyé

$data = json_decode(
    file_get_contents("php://input"),
    true
);


// Vérification des champs

if (
    empty($data["email"]) ||
    empty($data["password"])
) {

    echo json_encode([
        "success" => false,
        "message" => "Email et mot de passe obligatoires"
    ]);

    exit;
}



$email = $data["email"];

$password = $data["password"];


// Vérifier si email existe déjà


$sql = "SELECT id FROM utilisateurs WHERE email=?";


$stmt = $pdo->prepare($sql);

$stmt->execute([$email]);


if ($stmt->rowCount() > 0) {

    echo json_encode([
        "success" => false,
        "message" => "Cet email existe déjà"
    ]);

    exit;
}


// Hachage mot de passe

$passwordHash = password_hash(
    $password,
    PASSWORD_DEFAULT
);



// Insertion utilisateur


$sql = "
INSERT INTO utilisateurs
(email,password,role)

VALUES
(?,?,?)
";


$stmt = $pdo->prepare($sql);


$result = $stmt->execute([

    $email,

    $passwordHash,

    "etudiant"

]);



if ($result) {


    echo json_encode([

        "success" => true,

        "message" => "Compte étudiant créé avec succès"

    ]);
} else {


    echo json_encode([

        "success" => false,

        "message" => "Erreur lors de l'inscription"

    ]);
}