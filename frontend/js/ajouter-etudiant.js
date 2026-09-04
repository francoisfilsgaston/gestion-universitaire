// ========================================
// CONFIGURATION API
// ========================================

const API_URL =
    "http://localhost:8000/api";


// ========================================
// ÉLÉMENTS HTML
// ========================================

const form =
    document.getElementById(
        "ajouterEtudiantForm"
    );

const email =
    document.getElementById("email");

const password =
    document.getElementById("password");

const togglePassword =
    document.getElementById(
        "togglePassword"
    );

const message =
    document.getElementById("message");

const submitButton =
    document.getElementById(
        "submitButton"
    );

const cancelButton =
    document.getElementById(
        "cancelButton"
    );

const logoutButton =
    document.getElementById(
        "logoutButton"
    );


// ========================================
// VÉRIFIER LA SESSION
// ========================================

const token =
    localStorage.getItem("token");

const userData =
    localStorage.getItem("user");


if (!token || !userData) {

    window.location.href =
        "../auth/connexion.html";

}


// ========================================
// VÉRIFIER LE RÔLE
// ========================================

let user;

try {

    user =
        JSON.parse(userData);

} catch (error) {

    localStorage.removeItem("token");

    localStorage.removeItem("user");

    window.location.href =
        "../auth/connexion.html";

}


if (user.role !== "admin") {

    alert(
        "Accès réservé à l'administrateur."
    );

    window.location.href =
        "../etudiant/accueil.html";

}


// ========================================
// AFFICHER MESSAGE
// ========================================

function afficherMessage(
    texte,
    type
) {

    message.textContent =
        texte;

    message.className =
        `message ${type}`;

}


// ========================================
// AFFICHER / MASQUER PASSWORD
// ========================================

togglePassword.addEventListener(
    "click",
    function () {

        if (
            password.type ===
            "password"
        ) {

            password.type =
                "text";

            togglePassword.innerHTML =
                '<i class="fa-solid fa-eye-slash"></i>';

        } else {

            password.type =
                "password";

            togglePassword.innerHTML =
                '<i class="fa-solid fa-eye"></i>';

        }

    }
);


// ========================================
// ANNULER
// ========================================

cancelButton.addEventListener(
    "click",
    function () {

        window.location.href =
            "dashboard.html";

    }
);


// ========================================
// DÉCONNEXION
// ========================================

logoutButton.addEventListener(
    "click",
    function () {

        localStorage.removeItem(
            "token"
        );

        localStorage.removeItem(
            "user"
        );

        window.location.href =
            "../auth/connexion.html";

    }
);


// ========================================
// AJOUTER ÉTUDIANT
// ========================================

form.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();


        // ================================
        // RÉCUPÉRER LES VALEURS
        // ================================

        const donnees = {

            email:
                email.value.trim(),

            password:
                password.value,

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
                    .getElementById(
                        "date_naissance"
                    )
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
                    .getElementById(
                        "nationalite"
                    )
                    .value
                    .trim()

        };


        // ================================
        // VALIDATION
        // ================================

        if (
            !donnees.email ||
            !donnees.password ||
            !donnees.nom ||
            !donnees.prenom ||
            !donnees.telephone ||
            !donnees.date_naissance ||
            !donnees.sexe ||
            !donnees.adresse ||
            !donnees.nationalite
        ) {

            afficherMessage(
                "Veuillez remplir tous les champs.",
                "error"
            );

            return;

        }


        if (
            donnees.password.length < 6
        ) {

            afficherMessage(
                "Le mot de passe doit contenir au moins 6 caractères.",
                "error"
            );

            return;

        }


        const dateNaissance =
            new Date(donnees.date_naissance);

        const age =
            new Date().getFullYear() -
            dateNaissance.getFullYear();

        const aUnAnPasse =
            new Date(
                new Date().getFullYear(),
                new Date().getMonth(),
                new Date().getDate()
            ) >=
            new Date(
                dateNaissance.getFullYear() + age,
                dateNaissance.getMonth(),
                dateNaissance.getDate()
            );

        if (
            Number.isNaN(dateNaissance.getTime()) ||
            age < 17 ||
            (age === 17 && !aUnAnPasse)
        ) {

            afficherMessage(
                "L'étudiant doit avoir au moins 17 ans. La date de naissance doit être antérieure ou égale à 2009.",
                "error"
            );

            return;

        }


        // ================================
        // CHARGEMENT
        // ================================

        submitButton.disabled =
            true;

        submitButton.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i>' +
            '<span>Ajout en cours...</span>';

        message.className =
            "message";


        try {

            // ============================
            // REQUÊTE API
            // ============================

            const response =
                await fetch(
                    `${API_URL}/etudiants/ajouter_admin.php`,
                    {

                        method: "POST",

                        headers: {

                            "Content-Type":
                                "application/json",

                            "Authorization":
                                `Bearer ${token}`

                        },

                        body:
                            JSON.stringify(
                                donnees
                            )

                    }
                );


            // ============================
            // RÉPONSE
            // ============================

            const result =
                await response.json();


            console.log(
                "Réponse serveur :",
                result
            );


            // ============================
            // ERREUR
            // ============================

            if (
                !response.ok ||
                !result.success
            ) {

                afficherMessage(
                    result.message ||
                    "Impossible d'ajouter l'étudiant.",
                    "error"
                );

                return;

            }


            // ============================
            // SUCCÈS
            // ============================

            afficherMessage(
                "Étudiant ajouté avec succès !",
                "success"
            );


            form.reset();


            // ============================
            // REDIRECTION
            // ============================

            setTimeout(
                function () {

                    window.location.href =
                        "etudiants.html";

                },
                1200
            );


        } catch (error) {

            console.error(
                "Erreur ajout étudiant :",
                error
            );


            afficherMessage(
                "Impossible de contacter le serveur.",
                "error"
            );


        } finally {

            submitButton.disabled =
                false;

            submitButton.innerHTML =
                '<i class="fa-solid fa-user-plus"></i>' +
                '<span>Ajouter l’étudiant</span>';

        }

    }
);