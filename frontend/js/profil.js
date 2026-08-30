// ========================================
// CONFIGURATION API
// ========================================

const API_URL =
    "http://localhost:8000/api";


// ========================================
// VÉRIFIER AUTHENTIFICATION
// ========================================

const token =
    localStorage.getItem("token");


if (!token) {

    window.location.href =
        "../pages/connexion.html";

}


// ========================================
// ÉLÉMENTS HTML
// ========================================

const form =
    document.getElementById("profilForm");

const message =
    document.getElementById("message");

const saveButton =
    document.getElementById("saveButton");


// ========================================
// AFFICHER MESSAGE
// ========================================

function afficherMessage(
    texte,
    type
) {

    message.textContent = texte;

    message.className =
        `message ${type}`;

}


async function parseJsonResponse(response) {

    const text = await response.text();

    if (!text) {
        return {};
    }

    try {

        return JSON.parse(text);

    } catch (error) {

        console.error(
            "Réponse serveur non JSON :",
            text.slice(0, 300)
        );

        throw new Error(
            "Réponse serveur invalide"
        );

    }

}


// ========================================
// CHARGER LE PROFIL
// ========================================

async function chargerProfil() {

    try {

        const response =
            await fetch(
                `${API_URL}/etudiants/mon_profil.php`,
                {

                    method: "GET",

                    headers: {

                        "Authorization":
                            `Bearer ${token}`

                    }

                }
            );


        const result =
            await parseJsonResponse(response);


        console.log(
            "Réponse mon profil :",
            result
        );


        // =================================
        // PROFIL EXISTANT
        // =================================

        if (
            response.ok &&
            result.success
        ) {

            const etudiant =
                result.data;


            document.getElementById("nom").value =
                etudiant.nom || "";


            document.getElementById("prenom").value =
                etudiant.prenom || "";


            document.getElementById("telephone").value =
                etudiant.telephone || "";


            document.getElementById("date_naissance").value =
                etudiant.date_naissance || "";


            document.getElementById("sexe").value =
                etudiant.sexe || "";


            document.getElementById("adresse").value =
                etudiant.adresse || "";


            document.getElementById("nationalite").value =
                etudiant.nationalite || "";


            afficherMessage(
                "Votre profil est déjà enregistré.",
                "success"
            );


            saveButton.disabled = true;


            saveButton.innerHTML =
                '<i class="fa-solid fa-circle-check"></i>' +
                '<span>Profil déjà enregistré</span>';

        }


        // =================================
        // PROFIL NON EXISTANT
        // =================================

        else if (response.status === 404) {

            console.log(
                "Aucun profil étudiant pour le moment."
            );

        }


        // =================================
        // AUTRE ERREUR
        // =================================

        else {

            console.error(
                "Erreur profil :",
                result.message
            );

        }


    } catch (error) {

        console.error(
            "Erreur chargement profil :",
            error
        );

    }

}


// ========================================
// ENREGISTRER + RÉSERVER
// ========================================

form.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();


        // =================================
        // RÉCUPÉRER LES DONNÉES
        // =================================

        const donnees = {

            nom:
                document
                    .getElementById("nom")
                    .value
                    .trim(),

            prenom:
                document
                    .getElementById("prenom")
                    .value
                    .trim(),

            telephone:
                document
                    .getElementById("telephone")
                    .value
                    .trim(),

            date_naissance:
                document
                    .getElementById("date_naissance")
                    .value,

            sexe:
                document
                    .getElementById("sexe")
                    .value,

            adresse:
                document
                    .getElementById("adresse")
                    .value
                    .trim(),

            nationalite:
                document
                    .getElementById("nationalite")
                    .value
                    .trim()

        };


        console.log(
            "Données envoyées :",
            donnees
        );


        // =================================
        // VALIDATION
        // =================================

        for (
            const champ in donnees
        ) {

            if (!donnees[champ]) {

                afficherMessage(
                    "Veuillez remplir tous les champs obligatoires.",
                    "error"
                );

                return;

            }

        }


        // =================================
        // DÉSACTIVER BOUTON
        // =================================

        saveButton.disabled = true;


        saveButton.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i>' +
            '<span>Enregistrement...</span>';


        try {


            // =================================
            // ENVOYER À L'API
            // =================================

            const response =
                await fetch(
                    `${API_URL}/etudiants/ajouter.php`,
                    {

                        method: "POST",

                        headers: {

                            "Content-Type":
                                "application/json",

                            "Authorization":
                                `Bearer ${token}`

                        },

                        body:
                            JSON.stringify(donnees)

                    }
                );


            const result =
                await parseJsonResponse(response);


            console.log(
                "Réponse ajouter.php :",
                result
            );


            // =================================
            // ERREUR
            // =================================

            if (
                !response.ok ||
                !result.success
            ) {

                afficherMessage(
                    result.message ||
                    "Impossible d'enregistrer le profil.",
                    "error"
                );

                saveButton.disabled = false;

                saveButton.innerHTML =
                    '<i class="fa-solid fa-calendar-check"></i>' +
                    '<span>Enregistrer et réserver ma place</span>';

                return;

            }


            // =================================
            // SUCCÈS
            // =================================

            afficherMessage(
                result.message ||
                "Place réservée avec succès.",
                "success"
            );


            // =================================
            // BOUTON
            // =================================

            saveButton.innerHTML =
                '<i class="fa-solid fa-circle-check"></i>' +
                '<span>Place réservée avec succès</span>';


            // =================================
            // REDIRECTION
            // =================================

            setTimeout(
                function () {

                    window.location.href =
                        "reservation.html";

                },
                1800
            );


        } catch (error) {

            console.error(
                "Erreur réservation :",
                error
            );


            afficherMessage(
                "Impossible de contacter le serveur.",
                "error"
            );


            saveButton.disabled = false;


            saveButton.innerHTML =
                '<i class="fa-solid fa-calendar-check"></i>' +
                '<span>Enregistrer et réserver ma place</span>';

        }

    }
);


// ========================================
// DÉCONNEXION
// ========================================

document
    .getElementById("logoutButton")
    .addEventListener(
        "click",
        function () {

            localStorage.removeItem("token");

            localStorage.removeItem("user");

            window.location.href =
                "../pages/connexion.html";

        }
    );


// ========================================
// CHARGEMENT INITIAL
// ========================================

chargerProfil();