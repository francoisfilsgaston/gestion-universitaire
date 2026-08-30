// ========================================
// CONFIGURATION API
// ========================================

const API_URL =
    "http://localhost:8000/api";


// ========================================
// RÉCUPÉRER TOKEN
// ========================================

const token =
    localStorage.getItem("token");


// ========================================
// VÉRIFIER LA CONNEXION
// ========================================

if (!token) {

    window.location.href =
        "../pages/connexion.html";

}


// ========================================
// RÉCUPÉRER UTILISATEUR
// ========================================

let user = null;

try {

    user = JSON.parse(
        localStorage.getItem("user")
    );

} catch (error) {

    console.error(
        "Utilisateur invalide :",
        error
    );

}


// ========================================
// VÉRIFIER LE RÔLE
// ========================================

if (
    !user ||
    user.role !== "admin"
) {

    localStorage.removeItem("token");

    localStorage.removeItem("user");

    window.location.href =
        "../pages/connexion.html";

}


// ========================================
// AFFICHER EMAIL ADMIN
// ========================================

const adminEmail =
    document.getElementById("adminEmail");


if (adminEmail && user) {

    adminEmail.textContent =
        user.email || "Administrateur";

}


// ========================================
// AFFICHER DATE
// ========================================

const currentDate =
    document.getElementById("currentDate");


if (currentDate) {

    currentDate.textContent =
        new Date().toLocaleDateString(
            "fr-FR",
            {
                weekday: "long",
                day: "2-digit",
                month: "long",
                year: "numeric"
            }
        );

}


// ========================================
// OPTIONS FETCH AUTHENTIFIÉ
// ========================================

function optionsAuth() {

    return {

        method: "GET",

        headers: {

            "Authorization":
                `Bearer ${token}`

        }

    };

}


// ========================================
// PARSER UNE RÉPONSE JSON
// ========================================

async function parserReponseJson(response, libelle) {

    const texte = await response.text();

    if (!texte) {

        throw new Error(
            `${libelle}: réponse vide`
        );

    }

    try {

        const result = JSON.parse(texte);

        if (!response.ok || !result.success) {

            throw new Error(
                result.message ||
                `${libelle}: erreur ${response.status}`
            );

        }

        return result;

    } catch (error) {

        console.error(
            `${libelle} - réponse non JSON :`,
            texte.slice(0, 300)
        );

        throw new Error(
            `${libelle}: réponse serveur invalide (${response.status})`
        );

    }

}


// ========================================
// CHARGER LES ÉTUDIANTS
// ========================================

async function chargerEtudiants() {

    const response =
        await fetch(
            `${API_URL}/etudiants/liste.php`,
            optionsAuth()
        );


    const result =
        await parserReponseJson(
            response,
            "Étudiants"
        );


    return result.data;

}


// ========================================
// CHARGER LES FORMATIONS
// ========================================

async function chargerFormations() {

    const response =
        await fetch(
            `${API_URL}/formations/liste.php`,
            optionsAuth()
        );


    const result =
        await parserReponseJson(
            response,
            "Formations"
        );


    return result.data;

}


// ========================================
// CHARGER LES INSCRIPTIONS
// ========================================

async function chargerInscriptions() {

    const response =
        await fetch(
            `${API_URL}/inscriptions/liste.php`,
            optionsAuth()
        );


    const result =
        await parserReponseJson(
            response,
            "Inscriptions"
        );


    return result.data;

}


// ========================================
// CHARGER LES STATISTIQUES
// ========================================

async function chargerStatistiques() {

    const totalEtudiants =
        document.getElementById(
            "totalEtudiants"
        );

    const totalFormations =
        document.getElementById(
            "totalFormations"
        );

    const totalInscriptions =
        document.getElementById(
            "totalInscriptions"
        );


    try {

        // ================================
        // ÉTUDIANTS
        // ================================

        const etudiants =
            await chargerEtudiants();


        totalEtudiants.textContent =
            etudiants.length;


        // ================================
        // FORMATIONS
        // ================================

        const formations =
            await chargerFormations();


        totalFormations.textContent =
            formations.length;


        // ================================
        // INSCRIPTIONS
        // ================================

        const inscriptions =
            await chargerInscriptions();


        totalInscriptions.textContent =
            inscriptions.length;


    } catch (error) {

        console.error(
            "Erreur statistiques :",
            error
        );


        totalEtudiants.textContent =
            "—";

        totalFormations.textContent =
            "—";

        totalInscriptions.textContent =
            "—";

    }

}


// ========================================
// DÉCONNEXION
// ========================================

const logoutButton =
    document.getElementById(
        "logoutButton"
    );


if (logoutButton) {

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
                "../pages/connexion.html";

        }
    );

}


// ========================================
// INITIALISATION
// ========================================

chargerStatistiques();