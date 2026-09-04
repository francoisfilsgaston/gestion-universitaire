// ============================================================
// CONFIGURATION
// ============================================================

const API_UNIVERSITE = "http://localhost:8000/api";


// ============================================================
// ELEMENTS
// ============================================================

const tableBody = document.getElementById("evaluationsTableBody");
const searchInput = document.getElementById("searchInput");
const refreshBtn = document.getElementById("refreshBtn");

const totalEvaluations = document.getElementById("totalEvaluations");
const moyenneNote = document.getElementById("moyenneNote");
const meilleureNote = document.getElementById("meilleureNote");
const resultCount = document.getElementById("resultCount");

const adminName = document.getElementById("adminName");

const notification = document.getElementById("notification");
const notificationIcon = document.getElementById("notificationIcon");
const notificationMessage = document.getElementById("notificationMessage");

const logoutBtn = document.getElementById("logoutBtn");


// ============================================================
// VARIABLES
// ============================================================

let evaluations = [];
let etudiants = [];


// ============================================================
// AUTHENTIFICATION
// ============================================================

const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");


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

    adminName.textContent = user.email || "Administrateur";

}


// ============================================================
// NOTIFICATION
// ============================================================

function showNotification(message, type = "success") {

    notificationMessage.textContent = message;

    notification.className = "notification-box show " + type;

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
// CHARGEMENT DES ETUDIANTS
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

            window.location.href = "../auth/connexion.html";

            return;

        }

        throw new Error(
            `Erreur étudiants : HTTP ${response.status}`
        );

    }


    const data = await response.json();


    if (!data.success) {

        throw new Error(
            data.message || "Impossible de récupérer les étudiants"
        );

    }


    etudiants = data.data || [];

}


// ============================================================
// CHARGEMENT DES EVALUATIONS
// ============================================================

async function chargerEvaluations() {

    const response = await fetch(
        `${API_UNIVERSITE}/integration/evaluations.php`,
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

            window.location.href = "../auth/connexion.html";

            return;

        }

        throw new Error(
            `Erreur évaluations : HTTP ${response.status}`
        );

    }


    const data = await response.json();


    if (!data.success) {

        throw new Error(
            data.message || "Impossible de récupérer les évaluations"
        );

    }


    evaluations = data.data || [];

}


// ============================================================
// TROUVER UN ETUDIANT
// ============================================================

function trouverEtudiant(etudiantId) {

    return etudiants.find(
        etudiant => Number(etudiant.id) === Number(etudiantId)
    );

}


// ============================================================
// NOM ET PRENOM ETUDIANT
// ============================================================

function getNomEtudiant(evaluation) {

    const etudiant = trouverEtudiant(
        evaluation.etudiant_id
    );


    if (etudiant) {

        return {
            nom: etudiant.nom || "",
            prenom: etudiant.prenom || ""
        };

    }


    // Sécurité si l'étudiant n'est pas retrouvé

    return {
        nom: "Étudiant",
        prenom: `#${evaluation.etudiant_id}`
    };

}


// ============================================================
// ECHAPPER HTML
// ============================================================

function escapeHTML(value) {

    if (value === null || value === undefined) {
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
// FORMATER LA DATE
// ============================================================

function formaterDate(dateString) {

    if (!dateString) {
        return "-";
    }


    const date = new Date(
        dateString.replace(" ", "T")
    );


    if (isNaN(date.getTime())) {

        return dateString;

    }


    return date.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    });

}


// ============================================================
// CLASSE DE LA NOTE
// ============================================================

function classeNote(note) {

    const n = Number(note);


    if (n >= 16) {
        return "excellent";
    }

    if (n >= 12) {
        return "good";
    }

    if (n >= 10) {
        return "average";
    }

    return "low";

}


// ============================================================
// AFFICHER LES STATISTIQUES
// ============================================================

function afficherStatistiques(liste) {

    const total = liste.length;

    totalEvaluations.textContent = total;


    if (total === 0) {

        moyenneNote.textContent = "0.00 / 20";
        meilleureNote.textContent = "0.00 / 20";

        return;

    }


    const notes = liste
        .map(evaluation => Number(evaluation.note))
        .filter(note => !isNaN(note));


    if (notes.length === 0) {

        moyenneNote.textContent = "0.00 / 20";
        meilleureNote.textContent = "0.00 / 20";

        return;

    }


    const somme = notes.reduce(
        (total, note) => total + note,
        0
    );


    const moyenne = somme / notes.length;

    const meilleure = Math.max(...notes);


    moyenneNote.textContent =
        `${moyenne.toFixed(2)} / 20`;

    meilleureNote.textContent =
        `${meilleure.toFixed(2)} / 20`;

}


// ============================================================
// AFFICHER LES EVALUATIONS
// ============================================================

function afficherEvaluations(liste) {

    resultCount.textContent =
        `${liste.length} évaluation${liste.length > 1 ? "s" : ""}`;


    afficherStatistiques(liste);


    if (liste.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="empty">
                    <i class="fa-regular fa-star"></i>
                    Aucune évaluation trouvée.
                </td>
            </tr>
        `;

        return;

    }


    tableBody.innerHTML = liste.map(evaluation => {

        const etudiant = getNomEtudiant(evaluation);


        const nomComplet =
            `${etudiant.prenom} ${etudiant.nom}`.trim();


        const initiale =
            nomComplet.charAt(0).toUpperCase() || "E";


        const note = Number(evaluation.note);


        const encadreur =
            `${evaluation.encadreur_prenom || ""} ${evaluation.encadreur_nom || ""}`
                .trim();


        return `
            <tr>

                <!-- SUJET -->
                <td>

                    <div class="subject">

                        ${escapeHTML(
            evaluation.sujet || "Sujet non renseigné"
        )}

                        <span class="stage-number">
                            Stage #${escapeHTML(
            evaluation.stage_id
        )}
                        </span>

                    </div>

                </td>


                <!-- ETUDIANT -->
                <td>

                    <div class="student">

                        <div class="student-avatar">
                            <i class="fa-solid fa-user"></i>
                        </div>

                        <div class="student-name">
                            ${escapeHTML(nomComplet)}
                        </div>

                    </div>

                </td>


                <!-- ENTREPRISE -->
                <td>

                    <div class="company">

                        ${escapeHTML(
            evaluation.entreprise_nom ||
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


                <!-- NOTE -->
                <td>

                    <div class="note ${classeNote(note)}">

                        <i class="fa-solid fa-star"></i>

                        <span>
                            ${note.toFixed(2)} / 20
                        </span>

                    </div>

                </td>


                <!-- APPRECIATION -->
                <td>

                    <div class="appreciation">

                        ${escapeHTML(
            evaluation.appreciation ||
            "Aucune appréciation"
        )}

                    </div>

                </td>


                <!-- DATE -->
                <td>

                    <div class="date">

                        ${formaterDate(
            evaluation.date_evaluation
        )}

                    </div>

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
                <td colspan="7" class="loading">
                    <i class="fa-solid fa-spinner fa-spin"></i>
                    Chargement des évaluations...
                </td>
            </tr>
        `;


        refreshBtn.classList.add("loading");


        /*
         * Les deux appels peuvent être effectués
         * simultanément.
         */

        await Promise.all([
            chargerEtudiants(),
            chargerEvaluations()
        ]);


        afficherEvaluations(evaluations);


    } catch (error) {

        console.error(error);


        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="empty">

                    <i class="fa-solid fa-triangle-exclamation"></i>

                    Impossible de charger les évaluations.

                </td>
            </tr>
        `;


        showNotification(
            error.message || "Erreur lors du chargement",
            "error"
        );


    } finally {

        refreshBtn.classList.remove("loading");

    }

}


// ============================================================
// RECHERCHE
// ============================================================

searchInput.addEventListener("input", () => {

    const recherche =
        searchInput.value
            .trim()
            .toLowerCase();


    if (!recherche) {

        afficherEvaluations(evaluations);

        return;

    }


    const resultat =
        evaluations.filter(evaluation => {

            const etudiant =
                getNomEtudiant(evaluation);


            const nomComplet =
                `${etudiant.prenom} ${etudiant.nom}`;


            const texte = [

                nomComplet,

                evaluation.sujet,

                evaluation.entreprise_nom,

                evaluation.encadreur_nom,

                evaluation.encadreur_prenom,

                evaluation.appreciation,

                evaluation.note

            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();


            return texte.includes(recherche);

        });


    afficherEvaluations(resultat);

});


// ============================================================
// ACTUALISER
// ============================================================

refreshBtn.addEventListener("click", async () => {

    await chargerDonnees();

    showNotification(
        "Les évaluations ont été actualisées.",
        "success"
    );

});


// ============================================================
// DECONNEXION
// ============================================================

logoutBtn.addEventListener("click", () => {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "../auth/connexion.html";

});


// ============================================================
// DEMARRAGE
// ============================================================

chargerDonnees();