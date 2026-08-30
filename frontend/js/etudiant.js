// ========================================
// VÉRIFICATION AUTHENTIFICATION
// ========================================

const token =
    localStorage.getItem("token");

const userData =
    localStorage.getItem("user");


if (!token || !userData) {

    window.location.href =
        "../pages/connexion.html";

}


// ========================================
// RÉCUPÉRER UTILISATEUR
// ========================================

let user;

try {

    user = JSON.parse(userData);

} catch (error) {

    console.error(
        "Utilisateur invalide",
        error
    );

    localStorage.clear();

    window.location.href =
        "../pages/connexion.html";
}


// ========================================
// VÉRIFIER LE RÔLE
// ========================================

if (
    user &&
    user.role !== "etudiant"
) {

    window.location.href =
        "../admin/dashboard.html";

}


// ========================================
// AFFICHER LE NOM
// ========================================

const studentName =
    document.getElementById("studentName");

const welcomeTitle =
    document.getElementById("welcomeTitle");


if (user) {

    /*
     * Selon la réponse de ton login,
     * nous utiliserons email ou nom/prénom.
     */

    const nom =
        user.nom ||
        user.prenom ||
        user.email ||
        "Étudiant";


    studentName.textContent =
        nom;


    welcomeTitle.textContent =
        `Bienvenue à l'ULT, ${nom}`;
}


// ========================================
// DÉCONNEXION
// ========================================

const logoutButton =
    document.getElementById("logoutButton");


logoutButton.addEventListener(
    "click",
    function () {

        localStorage.removeItem("token");

        localStorage.removeItem("user");

        window.location.href =
            "../pages/connexion.html";

    }
);