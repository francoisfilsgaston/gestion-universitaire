// ========================================
// CONFIGURATION API
// ========================================

const API_URL =
    "http://localhost:8000/api";


// ========================================
// TOKEN
// ========================================

const token =
    localStorage.getItem("token");


// ========================================
// VÉRIFIER TOKEN
// ========================================

if (!token) {

    window.location.href =
        "../pages/connexion.html";

}


// ========================================
// UTILISATEUR
// ========================================

let user = null;

try {

    user = JSON.parse(
        localStorage.getItem("user")
    );

} catch (error) {

    console.error(
        "Erreur utilisateur :",
        error
    );

}


// ========================================
// VÉRIFIER ADMIN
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
// ÉLÉMENTS HTML
// ========================================

const adminEmail =
    document.getElementById("adminEmail");

const studentsTableBody =
    document.getElementById(
        "studentsTableBody"
    );

const loading =
    document.getElementById("loading");

const emptyState =
    document.getElementById("emptyState");

const searchInput =
    document.getElementById("searchInput");

const studentCount =
    document.getElementById("studentCount");

const message =
    document.getElementById("message");

const logoutButton =
    document.getElementById("logoutButton");

const addStudentButton =
    document.getElementById(
        "addStudentButton"
    );


// ========================================
// AFFICHER EMAIL
// ========================================

if (adminEmail && user) {

    adminEmail.textContent =
        user.email || "Administrateur";

}


// ========================================
// VARIABLES
// ========================================

let etudiants = [];


// ========================================
// OPTIONS AUTH
// ========================================

function optionsAuth() {

    return {

        method: "GET",

        headers: {

            "Authorization":
                `Bearer ${token}`,

            "Accept":
                "application/json"

        }

    };

}


// ========================================
// MESSAGE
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
// CHARGER ÉTUDIANTS
// ========================================

async function chargerEtudiants() {

    loading.hidden = false;

    emptyState.hidden = true;


    try {

        const response =
            await fetch(
                `${API_URL}/etudiants/liste.php`,
                optionsAuth()
            );


        const result =
            await response.json();


        console.log(
            "Étudiants :",
            result
        );


        // ================================
        // TOKEN EXPIRÉ / NON AUTORISÉ
        // ================================

        if (
            response.status === 401 ||
            response.status === 403
        ) {

            localStorage.removeItem(
                "token"
            );

            localStorage.removeItem(
                "user"
            );

            window.location.href =
                "../pages/connexion.html";

            return;

        }


        if (
            !response.ok ||
            !result.success
        ) {

            throw new Error(
                result.message ||
                "Impossible de charger les étudiants"
            );

        }


        etudiants =
            Array.isArray(result.data)
                ? result.data
                : [];


        studentCount.textContent =
            etudiants.length;


        afficherEtudiants(
            etudiants
        );


    } catch (error) {

        console.error(
            "Erreur étudiants :",
            error
        );


        studentsTableBody.innerHTML = "";


        afficherMessage(
            error.message ||
            "Impossible de charger les étudiants.",
            "error"
        );


    } finally {

        loading.hidden = true;

    }

}


// ========================================
// AFFICHER ÉTUDIANTS
// ========================================

function afficherEtudiants(
    liste
) {

    studentsTableBody.innerHTML = "";


    if (!liste.length) {

        emptyState.hidden = false;

        return;

    }


    emptyState.hidden = true;


    liste.forEach(
        function (etudiant, index) {

            const row =
                document.createElement("tr");


            // ============================
            // INITIAL
            // ============================

            const nom =
                etudiant.nom || "";

            const prenom =
                etudiant.prenom || "";


            const initiales =
                (
                    prenom.charAt(0) +
                    nom.charAt(0)
                ).toUpperCase();


            // ============================
            // STATUT
            // ============================

            const statut =
                etudiant.statut || "—";


            const statutClasse =
                statut.toLowerCase()
                    .includes("réserv")
                    ? "reserved"
                    : "other";


            // ============================
            // DATE
            // ============================

            const date =
                formaterDate(
                    etudiant.date_reservation
                );


            row.innerHTML = `

                <td>
                    ${index + 1}
                </td>


                <td>

                    <div class="student-cell">

                        <div class="student-avatar">

                            ${echapperHTML(initiales)}

                        </div>


                        <div class="student-name">

                            <strong>
                                ${echapperHTML(
                prenom + " " + nom
            )}
                            </strong>

                            <span>
                                ID : ${echapperHTML(
                String(etudiant.id ?? "—")
            )}
                            </span>

                        </div>

                    </div>

                </td>


                <td>
                    ${echapperHTML(
                etudiant.email || "—"
            )}
                </td>


                <td>
                    ${echapperHTML(
                etudiant.telephone || "—"
            )}
                </td>


                <td>
                    ${echapperHTML(
                etudiant.sexe || "—"
            )}
                </td>


                <td>
                    ${echapperHTML(
                etudiant.nationalite || "—"
            )}
                </td>


                <td>
                    ${echapperHTML(date)}
                </td>


                <td>

                    <span class="status ${statutClasse}">

                        <span class="status-dot"></span>

                        ${echapperHTML(statut)}

                    </span>

                </td>

            `;


            studentsTableBody.appendChild(
                row
            );

        }
    );

}


// ========================================
// RECHERCHE
// ========================================

searchInput.addEventListener(
    "input",
    function () {

        const recherche =
            searchInput.value
                .trim()
                .toLowerCase();


        if (!recherche) {

            studentCount.textContent =
                etudiants.length;

            afficherEtudiants(
                etudiants
            );

            return;

        }


        const resultat =
            etudiants.filter(
                function (etudiant) {

                    const texte = [

                        etudiant.nom,

                        etudiant.prenom,

                        etudiant.email,

                        etudiant.telephone,

                        etudiant.nationalite

                    ]
                        .filter(Boolean)
                        .join(" ")
                        .toLowerCase();


                    return texte.includes(
                        recherche
                    );

                }
            );


        studentCount.textContent =
            resultat.length;


        afficherEtudiants(
            resultat
        );

    }
);


// ========================================
// FORMATER DATE
// ========================================

function formaterDate(date) {

    if (!date) {

        return "—";

    }


    const valeur =
        new Date(date);


    if (Number.isNaN(
        valeur.getTime()
    )) {

        return date;

    }


    return valeur.toLocaleDateString(
        "fr-FR"
    );

}


// ========================================
// PROTECTION HTML
// ========================================

function echapperHTML(
    valeur
) {

    return String(valeur)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");

}


// ========================================
// BOUTON AJOUTER
// ========================================

addStudentButton.addEventListener(
    "click",
    function () {

        window.location.href =
            "ajouter-etudiant.html";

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
            "../pages/connexion.html";

    }
);


// ========================================
// INITIALISATION
// ========================================

chargerEtudiants();