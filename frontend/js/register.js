// ========================================
// CONFIGURATION API
// ========================================

const API_URL =
    "http://localhost:8000/api";


// ========================================
// ÉLÉMENTS HTML
// ========================================

const inscriptionForm =
    document.getElementById("inscriptionForm");

const emailInput =
    document.getElementById("email");

const passwordInput =
    document.getElementById("password");

const confirmPasswordInput =
    document.getElementById("confirmPassword");

const message =
    document.getElementById("message");

const registerButton =
    document.getElementById("registerButton");


// ========================================
// AFFICHER MESSAGE
// ========================================

function afficherMessage(texte, type) {

    message.textContent = texte;

    message.className =
        `message ${type}`;

}


// ========================================
// AFFICHER / MASQUER MOT DE PASSE
// ========================================

function configurerTogglePassword(
    buttonId,
    input
) {

    const button =
        document.getElementById(buttonId);


    button.addEventListener(
        "click",
        function () {

            if (input.type === "password") {

                input.type = "text";

                button.innerHTML =
                    '<i class="fa-solid fa-eye-slash"></i>';

                button.setAttribute(
                    "aria-label",
                    "Masquer le mot de passe"
                );

            } else {

                input.type = "password";

                button.innerHTML =
                    '<i class="fa-solid fa-eye"></i>';

                button.setAttribute(
                    "aria-label",
                    "Afficher le mot de passe"
                );

            }

        }
    );

}


configurerTogglePassword(
    "togglePassword",
    passwordInput
);


configurerTogglePassword(
    "toggleConfirmPassword",
    confirmPasswordInput
);


// ========================================
// INSCRIPTION
// ========================================

inscriptionForm.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();


        const email =
            emailInput.value.trim();

        const password =
            passwordInput.value;

        const confirmPassword =
            confirmPasswordInput.value;


        // =================================
        // VALIDATION
        // =================================

        if (!email || !password || !confirmPassword) {

            afficherMessage(
                "Veuillez remplir tous les champs.",
                "error"
            );

            return;
        }


        if (password.length < 6) {

            afficherMessage(
                "Le mot de passe doit contenir au moins 6 caractères.",
                "error"
            );

            return;
        }


        if (password !== confirmPassword) {

            afficherMessage(
                "Les mots de passe ne correspondent pas.",
                "error"
            );

            return;
        }


        // =================================
        // CHARGEMENT
        // =================================

        registerButton.disabled = true;

        registerButton.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i>' +
            '<span>Création...</span>';

        message.className = "message";


        try {


            // =================================
            // ENVOYER AU BACKEND
            // =================================

            const response = await fetch(
                `${API_URL}/auth/register.php`,
                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body: JSON.stringify({

                        email: email,

                        password: password

                    })

                }
            );


            const result =
                await response.json();


            console.log(
                "Réponse serveur :",
                result
            );


            // =================================
            // ERREUR
            // =================================

            if (!response.ok || !result.success) {

                afficherMessage(
                    result.message ||
                    "Impossible de créer le compte.",
                    "error"
                );

                return;
            }


            // =================================
            // SUCCÈS
            // =================================

            afficherMessage(
                "Compte créé avec succès !",
                "success"
            );


            inscriptionForm.reset();


            // =================================
            // REDIRECTION
            // =================================

            setTimeout(function () {

                window.location.href =
                    "connexion.html";

            }, 1500);


        } catch (error) {

            console.error(
                "Erreur inscription :",
                error
            );


            afficherMessage(
                "Impossible de contacter le serveur.",
                "error"
            );


        } finally {

            registerButton.disabled = false;

            registerButton.innerHTML =
                '<i class="fa-solid fa-user-plus"></i>' +
                '<span>Créer mon compte</span>';

        }

    }
);