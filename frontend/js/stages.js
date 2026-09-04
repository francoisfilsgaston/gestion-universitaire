// ============================================================
// CONFIGURATION
// ============================================================

const API_UNIVERSITE = "http://localhost:8000/api";


// ============================================================
// ELEMENTS
// ============================================================

const tableBody =
    document.getElementById("stagesTableBody");

const searchInput =
    document.getElementById("searchInput");

const refreshBtn =
    document.getElementById("refreshBtn");

const totalStages =
    document.getElementById("totalStages");

const stagesEnCours =
    document.getElementById("stagesEnCours");

const stagesTermines =
    document.getElementById("stagesTermines");

const resultCount =
    document.getElementById("resultCount");

const adminName =
    document.getElementById("adminName");

const logoutBtn =
    document.getElementById("logoutBtn");

const notification =
    document.getElementById("notification");

const notificationIcon =
    document.getElementById("notificationIcon");

const notificationMessage =
    document.getElementById("notificationMessage");


// ============================================================
// VARIABLES
// ============================================================

let stages = [];
let etudiants = [];


// ============================================================
// AUTHENTIFICATION
// ============================================================

const token =
    localStorage.getItem("token");

const user =
    JSON.parse(
        localStorage.getItem("user") || "null"
    );


if (!token || !user) {

    window.location.href = "../auth/connexion.html";

}


if (user && user.role !== "admin") {

    alert("Accès réservé à l'administrateur.");

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "../auth/connexion.html";

}


if (user) {

    adminName.textContent =
        user.email || "Administrateur";

}


// ============================================================
// NOTIFICATION
// ============================================================

function showNotification(message, type = "success") {

    notificationMessage.textContent = message;

    notification.className =
        `notification-box show ${type}`;


    if (type === "success") {

        notificationIcon.className =
            "fa-solid fa-circle-check";

    } else {

        notificationIcon.className =
            "fa-solid fa-circle-exclamation";

    }


    setTimeout(() => {

        notification.classList.remove("show");

    }, 3000);

}


// ============================================================
// CHARGER LES ETUDIANTS
// ============================================================

async function chargerEtudiants() {

    const response = await fetch(
        `${API_UNIVERSITE}/etudiants/liste.php`,
        {
            method: "GET",

            headers: {
                "Authorization": `Bearer ${token}`,
                "Accept": "application/json"
            }
        }
    );


    if (!response.ok) {

        if (response.status === 401) {

            localStorage.removeItem("token");
            localStorage.removeItem("user");

            window.location.href =
                "../auth/connexion.html";

            return;
        }


        throw new Error(
            `Erreur étudiants : HTTP ${response.status}`
        );

    }


    const data =
        await response.json();


    if (!data.success) {

        throw new Error(
            data.message ||
            "Impossible de récupérer les étudiants"
        );

    }


    etudiants =
        data.data || [];

}


// ============================================================
// CHARGER LES STAGES
// ============================================================

async function chargerStages() {

    const response = await fetch(
        `${API_UNIVERSITE}/integration/stages.php`,
        {
            method: "GET",

            headers: {
                "Authorization": `Bearer ${token}`,
                "Accept": "application/json"
            }
        }
    );


    if (!response.ok) {

        if (response.status === 401) {

            localStorage.removeItem("token");
            localStorage.removeItem("user");

            window.location.href =
                "../auth/connexion.html";

            return;
        }


        throw new Error(
            `Erreur stages : HTTP ${response.status}`
        );

    }


    const data =
        await response.json();


    if (!data.success) {

        throw new Error(
            data.message ||
            "Impossible de récupérer les stages"
        );

    }


    stages =
        data.data || [];

}


// ============================================================
// TROUVER ETUDIANT
// ============================================================

function trouverEtudiant(etudiantId) {

    return etudiants.find(
        etudiant =>
            Number(etudiant.id) ===
            Number(etudiantId)
    );

}


// ============================================================
// NOM ETUDIANT
// ============================================================

function obtenirEtudiant(stage) {

    const etudiant =
        trouverEtudiant(stage.etudiant_id);


    if (etudiant) {

        return etudiant;

    }


    return {
        id: stage.etudiant_id,
        nom: "Étudiant",
        prenom: `#${stage.etudiant_id}`
    };

}


// ============================================================
// ECHAPPER HTML
// ============================================================

function escapeHTML(value) {

    if (
        value === null ||
        value === undefined
    ) {
        return "";
    }


    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


// ============================================================
// FORMATER DATE
// ============================================================

function formaterDate(dateString) {

    if (!dateString) {

        return "-";

    }


    const date =
        new Date(
            dateString + "T00:00:00"
        );


    if (isNaN(date.getTime())) {

        return dateString;

    }


    return date.toLocaleDateString(
        "fr-FR",
        {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        }
    );

}


// ============================================================
// NORMALISER STATUT
// ============================================================

function normaliserStatut(statut) {

    return String(statut || "")
        .trim()
        .toLowerCase();

}


// ============================================================
// AFFICHER STATUT
// ============================================================

function afficherStatut(statut) {

    const valeur =
        normaliserStatut(statut);


    if (
        valeur === "en cours" ||
        valeur === "encours"
    ) {

        return `
            <span class="status en-cours">

                <i class="fa-solid fa-spinner"></i>

                en cours

            </span>
        `;

    }


    if (
        valeur === "terminé" ||
        valeur === "termine"
    ) {

        return `
            <span class="status termine">

                <i class="fa-solid fa-circle-check"></i>

                terminé

            </span>
        `;

    }


    return `
        <span class="status autre">

            <i class="fa-solid fa-circle"></i>

            ${escapeHTML(statut || "inconnu")}

        </span>
    `;

}


// ============================================================
// AFFICHER STATISTIQUES
// ============================================================

function afficherStatistiques(liste) {

    totalStages.textContent =
        liste.length;


    const enCours =
        liste.filter(stage => {

            const statut =
                normaliserStatut(stage.statut);

            return (
                statut === "en cours" ||
                statut === "encours"
            );

        }).length;


    const termines =
        liste.filter(stage => {

            const statut =
                normaliserStatut(stage.statut);

            return (
                statut === "terminé" ||
                statut === "termine"
            );

        }).length;


    stagesEnCours.textContent =
        enCours;

    stagesTermines.textContent =
        termines;

}


// ============================================================
// AFFICHER LES STAGES
// ============================================================

function afficherStages(liste) {

    resultCount.textContent =
        `${liste.length} stage${liste.length > 1 ? "s" : ""}`;


    afficherStatistiques(liste);


    if (liste.length === 0) {

        tableBody.innerHTML = `

            <tr>

                <td
                    colspan="6"
                    class="empty"
                >

                    <i class="fa-solid fa-briefcase"></i>

                    Aucun stage trouvé.

                </td>

            </tr>

        `;

        return;

    }


    tableBody.innerHTML =
        liste.map(stage => {

            const etudiant =
                obtenirEtudiant(stage);


            const nomComplet =
                `${etudiant.nom || ""} ${etudiant.prenom || ""}`
                    .trim();


            const encadreur =
                `${stage.encadreur_prenom || ""} ${stage.encadreur_nom || ""}`
                    .trim();


            return `

                <tr>


                    <!-- ETUDIANT -->

                    <td>

                        <div class="student">

                            <div class="student-avatar">

                                <i class="fa-solid fa-user"></i>

                            </div>


                            <div class="student-info">

                                <div class="student-name">

                                    ${escapeHTML(
                nomComplet ||
                `Étudiant #${stage.etudiant_id}`
            )}

                                </div>


                                <div class="student-id">

                                    ID #${escapeHTML(
                stage.etudiant_id
            )}

                                </div>


                                ${etudiant.email
                    ? `
                                            <div class="student-email">
                                                ${escapeHTML(
                        etudiant.email
                    )}
                                            </div>
                                        `
                    : ""
                }

                            </div>

                        </div>

                    </td>


                    <!-- ENTREPRISE -->

                    <td>

                        <div class="company">

                            ${escapeHTML(
                    stage.entreprise_nom ||
                    "Entreprise non renseignée"
                )}

                        </div>

                    </td>


                    <!-- ENCADREUR -->

                    <td>

                        <div class="supervisor">

                            ${escapeHTML(
                    encadreur ||
                    "Non renseigné"
                )}

                        </div>

                    </td>


                    <!-- SUJET -->

                    <td>

                        <div class="subject">

                            ${escapeHTML(
                    stage.sujet ||
                    "Sujet non renseigné"
                )}

                            <span class="stage-id">

                                Stage #${escapeHTML(
                    stage.id
                )}

                            </span>

                        </div>

                    </td>


                    <!-- PERIODE -->

                    <td>

                        <div class="period">

                            <span>

                                ${formaterDate(
                    stage.date_debut
                )}

                            </span>


                            <span class="separator">

                                au

                            </span>


                            <span>

                                ${formaterDate(
                    stage.date_fin
                )}

                            </span>

                        </div>

                    </td>


                    <!-- STATUT -->

                    <td>

                        ${afficherStatut(
                    stage.statut
                )}

                    </td>


                </tr>

            `;

        }).join("");

}


// ============================================================
// CHARGEMENT COMPLET
// ============================================================

async function chargerDonnees() {

    try {

        tableBody.innerHTML = `

            <tr>

                <td
                    colspan="6"
                    class="loading"
                >

                    <i class="fa-solid fa-spinner fa-spin"></i>

                    Chargement des stages...

                </td>

            </tr>

        `;


        refreshBtn.classList.add("loading");


        /*
         * On récupère simultanément :
         *
         * 1. les stages depuis Application 2
         * 2. les étudiants depuis Application 1
         */

        await Promise.all([
            chargerEtudiants(),
            chargerStages()
        ]);


        afficherStages(stages);


    } catch (error) {

        console.error(
            "❌ Erreur stages :",
            error
        );


        tableBody.innerHTML = `

            <tr>

                <td
                    colspan="6"
                    class="empty"
                >

                    <i class="fa-solid fa-triangle-exclamation"></i>

                    Impossible de charger les stages.

                </td>

            </tr>

        `;


        showNotification(
            error.message ||
            "Erreur lors du chargement des stages",
            "error"
        );


    } finally {

        refreshBtn.classList.remove("loading");

    }

}


// ============================================================
// RECHERCHE
// ============================================================

searchInput.addEventListener(
    "input",
    () => {

        const recherche =
            searchInput.value
                .trim()
                .toLowerCase();


        if (!recherche) {

            afficherStages(stages);

            return;

        }


        const resultat =
            stages.filter(stage => {

                const etudiant =
                    obtenirEtudiant(stage);


                const nomComplet =
                    `${etudiant.nom || ""} ${etudiant.prenom || ""}`;


                const encadreur =
                    `${stage.encadreur_prenom || ""} ${stage.encadreur_nom || ""}`;


                const texte = [

                    nomComplet,

                    etudiant.email,

                    stage.entreprise_nom,

                    encadreur,

                    stage.sujet,

                    stage.statut,

                    stage.id

                ]
                    .filter(Boolean)
                    .join(" ")
                    .toLowerCase();


                return texte.includes(recherche);

            });


        afficherStages(resultat);

    }
);


// ============================================================
// ACTUALISER
// ============================================================

refreshBtn.addEventListener(
    "click",
    async () => {

        await chargerDonnees();


        showNotification(
            "Les stages ont été actualisés.",
            "success"
        );

    }
);


// ============================================================
// DECONNEXION
// ============================================================

logoutBtn.addEventListener(
    "click",
    () => {

        localStorage.removeItem("token");

        localStorage.removeItem("user");

        window.location.href =
            "../auth/connexion.html";

    }
);


// ============================================================
// DEMARRAGE
// ============================================================

chargerDonnees();