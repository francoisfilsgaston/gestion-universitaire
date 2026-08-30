// ========================================
// CONFIGURATION API
// ========================================

const API_URL =
    "http://localhost:8000/api";


// ========================================
// ÉLÉMENTS HTML
// ========================================

const connexionForm =
    document.getElementById("connexionForm");

const emailInput =
    document.getElementById("email");

const passwordInput =
    document.getElementById("password");

const message =
    document.getElementById("message");

const loginButton =
    document.getElementById("loginButton");

const togglePassword =
    document.getElementById("togglePassword");


// ========================================
// AFFICHER UN MESSAGE
// ========================================

function afficherMessage(texte, type) {

    message.textContent = texte;

    message.className =
        `message ${type}`;

}


// ========================================
// AFFICHER / MASQUER MOT DE PASSE
// ========================================

togglePassword.addEventListener(
    "click",
    function () {

        if (
            passwordInput.type === "password"
        ) {

            passwordInput.type = "text";

            togglePassword.innerHTML =
                '<i class="fa-solid fa-eye-slash"></i>';

            togglePassword.setAttribute(
                "aria-label",
                "Masquer le mot de passe"
            );

        } else {

            passwordInput.type = "password";

            togglePassword.innerHTML =
                '<i class="fa-solid fa-eye"></i>';

            togglePassword.setAttribute(
                "aria-label",
                "Afficher le mot de passe"
            );

        }

    }
);


// ========================================
// CONNEXION
// ========================================

connexionForm.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();


        const email =
            emailInput.value.trim();

        const password =
            passwordInput.value;


        if (!email || !password) {

            afficherMessage(
                "Veuillez remplir tous les champs.",
                "error"
            );

            return;
        }


        // =================================
        // ÉTAT CHARGEMENT
        // =================================

        loginButton.disabled = true;

        loginButton.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i>' +
            '<span>Connexion...</span>';

        message.className = "message";


        try {

            const response = await fetch(
                `${API_URL}/auth/login.php`,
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
            // VÉRIFIER LA RÉPONSE
            // =================================

            if (!response.ok || !result.success) {

                afficherMessage(
                    result.message ||
                    "Email ou mot de passe incorrect.",
                    "error"
                );

                return;
            }


            // =================================
            // STOCKER TOKEN
            // =================================

            localStorage.setItem(
                "token",
                result.token
            );


            // =================================
            // STOCKER UTILISATEUR
            // =================================

            localStorage.setItem(
                "user",
                JSON.stringify(result.user)
            );


            afficherMessage(
                "Connexion réussie !",
                "success"
            );


            // =================================
            // VIDER LE FORMULAIRE
            // =================================

            connexionForm.reset();


            // =================================
            // REDIRECTION
            // =================================

            setTimeout(function () {


                // ADMINISTRATEUR

                if (
                    result.user.role === "admin"
                ) {

                    window.location.href =
                        "../admin/dashboard.html";


                    // ÉTUDIANT

                } else {

                    window.location.href =
                        "../etudiant/accueil.html";

                }

            }, 700);


        } catch (error) {

            console.error(
                "Erreur connexion :",
                error
            );


            afficherMessage(
                "Impossible de contacter le serveur.",
                "error"
            );


        } finally {

            loginButton.disabled = false;

            loginButton.innerHTML =
                '<i class="fa-solid fa-right-to-bracket"></i>' +
                '<span>Se connecter</span>';

        }

    }
);