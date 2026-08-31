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
// UTILISATEUR
// ========================================

const user =
    JSON.parse(
        localStorage.getItem("user")
    );


// ========================================
// VÉRIFIER AUTHENTIFICATION
// ========================================

if (!token || !user || user.role !== "admin") {

    window.location.href =
        "../index.html";
}


// ========================================
// ÉLÉMENTS HTML
// ========================================

const inscriptionForm =
    document.getElementById("inscriptionForm");

const inscriptionId =
    document.getElementById("inscriptionId");

const etudiantSelect =
    document.getElementById("etudiant");

const etudiantSearchInput =
    document.getElementById("etudiantSearch");

const formationSelect =
    document.getElementById("formation");

const formationSearchInput =
    document.getElementById("formationSearch");

const anneeInput =
    document.getElementById("annee");

const tableBody =
    document.getElementById("inscriptionsTable");

const searchInput =
    document.getElementById("searchInput");

const message =
    document.getElementById("message");

const saveBtn =
    document.getElementById("saveBtn");

const cancelBtn =
    document.getElementById("cancelBtn");

const formTitle =
    document.getElementById("formTitle");

const totalInscriptions =
    document.getElementById("totalInscriptions");

const adminEmail =
    document.getElementById("adminEmail");

const logoutBtn =
    document.getElementById("logoutBtn");


// ========================================
// AFFICHER EMAIL ADMIN
// ========================================

if (user && user.email) {

    adminEmail.textContent =
        user.email;

}


// ========================================
// HEADERS AUTHENTIFICATION
// ========================================

function getHeaders() {

    return {

        "Content-Type":
            "application/json",

        "Authorization":
            `Bearer ${token}`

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

    setTimeout(() => {

        message.className =
            "message";

        message.textContent =
            "";

    }, 5000);

}


// ========================================
// STOCKAGE LOCAL DES INSCRIPTIONS
// ========================================

let toutesLesInscriptions = [];


// ========================================
// VÉRIFIER SI UN ÉTUDIANT EST DÉJÀ INSCRIT
// ========================================

function etudiantDejaInscritPourAnnee(
    etudiantId,
    annee,
    inscriptionIdExclue = null
) {

    if (!etudiantId || !annee) {

        return false;

    }

    const anneeNormale =
        String(annee).trim();

    return toutesLesInscriptions.some(
        inscription => {

            const memeEtudiant =
                Number(inscription.etudiant_id) === Number(etudiantId);

            const memeAnnee =
                String(inscription.annee).trim() === anneeNormale;

            const estMemeInscription =
                inscriptionIdExclue !== null &&
                Number(inscription.id) === Number(inscriptionIdExclue);

            return memeEtudiant && memeAnnee && !estMemeInscription;

        }
    );

}


// ========================================
// FILTRER LES OPTIONS D'UN SELECT
// ========================================

function filtrerOptionsSelect(
    selectElement,
    searchInput
) {

    const recherche =
        searchInput.value
            .trim()
            .toLowerCase();

    let premierResultat = null;

    Array.from(
        selectElement.options
    ).forEach(
        option => {

            if (!option.value) {

                option.hidden = false;
                return;

            }

            const texte =
                option.textContent
                    .toLowerCase();

            const correspond =
                !recherche ||
                texte.includes(recherche);

            option.hidden = !correspond;

            if (
                correspond &&
                !premierResultat
            ) {

                premierResultat = option;

            }

        }
    );


    if (recherche && premierResultat) {

        selectElement.value =
            premierResultat.value;

    } else if (!recherche) {

        selectElement.value = "";

    } else {

        selectElement.value = "";

    }

}


// ========================================
// CHARGER LES ÉTUDIANTS
// ========================================

async function chargerEtudiants() {

    try {

        const response =
            await fetch(
                `${API_URL}/etudiants/liste.php`,
                {
                    method: "GET",
                    headers: getHeaders()
                }
            );


        const result =
            await response.json();


        console.log(
            "Étudiants :",
            result
        );


        if (
            !response.ok ||
            !result.success
        ) {

            throw new Error(
                result.message ||
                "Impossible de charger les étudiants"
            );

        }


        etudiantSelect.innerHTML =
            `<option value="">
                -- Sélectionner un étudiant --
            </option>`;


        result.data.forEach(
            etudiant => {

                const option =
                    document.createElement("option");

                option.value =
                    etudiant.id;

                option.textContent =
                    `${etudiant.nom} ${etudiant.prenom} — ${etudiant.email}`;

                etudiantSelect.appendChild(
                    option
                );

            }
        );

        etudiantSearchInput.value = "";
        filtrerOptionsSelect(
            etudiantSelect,
            etudiantSearchInput
        );


    } catch (error) {

        console.error(
            "Erreur étudiants :",
            error
        );

        afficherMessage(
            "Impossible de charger les étudiants.",
            "error"
        );

    }

}


// ========================================
// CHARGER LES FORMATIONS
// ========================================

async function chargerFormations() {

    try {

        const response =
            await fetch(
                `${API_URL}/formations/liste.php`,
                {
                    method: "GET",
                    headers: getHeaders()
                }
            );


        const result =
            await response.json();


        console.log(
            "Formations :",
            result
        );


        if (
            !response.ok ||
            !result.success
        ) {

            throw new Error(
                result.message ||
                "Impossible de charger les formations"
            );

        }


        formationSelect.innerHTML =
            `<option value="">
                -- Sélectionner une formation --
            </option>`;


        result.data.forEach(
            formation => {

                const option =
                    document.createElement("option");

                option.value =
                    formation.id;

                option.textContent =
                    `${formation.nom_formation} — ${formation.niveau}`;

                formationSelect.appendChild(
                    option
                );

            }
        );

        formationSearchInput.value = "";
        filtrerOptionsSelect(
            formationSelect,
            formationSearchInput
        );


    } catch (error) {

        console.error(
            "Erreur formations :",
            error
        );

        afficherMessage(
            "Impossible de charger les formations.",
            "error"
        );

    }

}


// ========================================
// CHARGER LES INSCRIPTIONS
// ========================================

async function chargerInscriptions() {

    tableBody.innerHTML = `

        <tr>

            <td
                colspan="9"
                class="loading"
            >

                <i class="fa-solid fa-spinner fa-spin"></i>

                Chargement des inscriptions...

            </td>

        </tr>

    `;


    try {

        const response =
            await fetch(
                `${API_URL}/inscriptions/liste.php`,
                {
                    method: "GET",
                    headers: getHeaders()
                }
            );


        const result =
            await response.json();


        console.log(
            "Inscriptions :",
            result
        );


        if (
            !response.ok ||
            !result.success
        ) {

            throw new Error(
                result.message ||
                "Impossible de charger les inscriptions"
            );

        }


        toutesLesInscriptions =
            result.data || [];


        afficherInscriptions(
            toutesLesInscriptions
        );


    } catch (error) {

        console.error(
            "Erreur inscriptions :",
            error
        );


        tableBody.innerHTML = `

            <tr>

                <td
                    colspan="9"
                    class="empty"
                >

                    <i class="fa-solid fa-triangle-exclamation"></i>

                    Impossible de charger les inscriptions.

                </td>

            </tr>

        `;

    }

}


// ========================================
// AFFICHER LES INSCRIPTIONS
// ========================================

function afficherInscriptions(
    inscriptions
) {

    tableBody.innerHTML = "";


    totalInscriptions.textContent =
        `${inscriptions.length} inscription(s)`;


    if (inscriptions.length === 0) {

        tableBody.innerHTML = `

            <tr>

                <td
                    colspan="9"
                    class="empty"
                >

                    <i class="fa-solid fa-folder-open"></i>

                    Aucune inscription trouvée.

                </td>

            </tr>

        `;

        return;

    }


    inscriptions.forEach(
        inscription => {

            const tr =
                document.createElement("tr");


            tr.innerHTML = `

                <td>

                    <strong>
                        #${inscription.id}
                    </strong>

                </td>


                <td>

                    <strong>
                        ${escapeHTML(inscription.nom)}
                        ${escapeHTML(inscription.prenom)}
                    </strong>

                </td>


                <td>

                    ${escapeHTML(inscription.email)}

                </td>


                <td>

                    ${escapeHTML(inscription.telephone || "-")}

                </td>


                <td>

                    ${escapeHTML(inscription.nom_formation)}

                </td>


                <td>

                    <span class="badge badge-blue">

                        ${escapeHTML(inscription.niveau)}

                    </span>

                </td>


                <td>

                    ${escapeHTML(inscription.annee)}

                </td>


                <td>

                    ${formatDate(inscription.date_inscription)}

                </td>


                <td>

                    <div class="table-actions">

                        <button
                            class="action-btn edit-btn"
                            title="Modifier"
                            onclick="modifierInscription(${inscription.id})"
                        >

                            <i class="fa-solid fa-pen"></i>

                        </button>


                        <button
                            class="action-btn delete-btn"
                            title="Supprimer"
                            onclick="supprimerInscription(${inscription.id})"
                        >

                            <i class="fa-solid fa-trash"></i>

                        </button>

                    </div>

                </td>

            `;


            tableBody.appendChild(tr);

        }
    );

}


// ========================================
// AJOUTER / MODIFIER
// ========================================

inscriptionForm.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();


        const id =
            inscriptionId.value.trim();

        const etudiantId =
            etudiantSelect.value;

        const formationId =
            formationSelect.value;

        const annee =
            anneeInput.value.trim();


        // ==============================
        // VALIDATION
        // ==============================

        if (
            !etudiantId ||
            !formationId ||
            !annee
        ) {

            afficherMessage(
                "Veuillez remplir tous les champs.",
                "error"
            );

            return;

        }


        if (
            etudiantDejaInscritPourAnnee(
                etudiantId,
                annee,
                id || null
            )
        ) {

            afficherMessage(
                `Cet étudiant est déjà inscrit pour l'année académique ${annee}. Une seule inscription est autorisée par étudiant et par année.`,
                "error"
            );

            return;

        }


        saveBtn.disabled = true;

        saveBtn.innerHTML = `

            <i class="fa-solid fa-spinner fa-spin"></i>

            <span>Enregistrement...</span>

        `;


        try {

            let url;

            let method;


            // ==============================
            // MODIFICATION
            // ==============================

            if (id) {

                url =
                    `${API_URL}/inscriptions/modifier.php?id=${id}`;

                method =
                    "PUT";

            }

            // ==============================
            // AJOUT
            // ==============================

            else {

                url =
                    `${API_URL}/inscriptions/ajouter.php`;

                method =
                    "POST";

            }


            const response =
                await fetch(
                    url,
                    {

                        method: method,

                        headers:
                            getHeaders(),

                        body:
                            JSON.stringify({

                                ...(id
                                    ? {}
                                    : {
                                        etudiant_id:
                                            Number(etudiantId)
                                    }
                                ),

                                formation_id:
                                    Number(formationId),

                                annee:
                                    annee

                            })

                    }
                );


            const result =
                await response.json();


            console.log(
                "Réponse inscription :",
                result
            );


            if (
                !response.ok ||
                !result.success
            ) {

                throw new Error(
                    result.message ||
                    "Une erreur est survenue"
                );

            }


            // ==============================
            // MESSAGE
            // ==============================

            afficherMessage(
                result.message,
                "success"
            );


            // ==============================
            // RESET
            // ==============================

            resetForm();


            // ==============================
            // ACTUALISER LISTE
            // ==============================

            await chargerInscriptions();


        } catch (error) {

            console.error(
                "Erreur enregistrement :",
                error
            );


            afficherMessage(
                error.message ||
                "Erreur lors de l'enregistrement.",
                "error"
            );

        } finally {

            saveBtn.disabled = false;

            saveBtn.innerHTML = `

                <i class="fa-solid fa-floppy-disk"></i>

                <span>Enregistrer</span>

            `;

        }

    }
);


// ========================================
// MODIFIER INSCRIPTION
// ========================================

window.modifierInscription =
    function (id) {

        const inscription =
            toutesLesInscriptions.find(
                item =>
                    Number(item.id) === Number(id)
            );


        if (!inscription) {

            afficherMessage(
                "Inscription introuvable.",
                "error"
            );

            return;

        }


        inscriptionId.value =
            inscription.id;


        etudiantSelect.value =
            inscription.etudiant_id;


        formationSelect.value =
            inscription.formation_id;


        anneeInput.value =
            inscription.annee;


        formTitle.innerHTML = `

            <i class="fa-solid fa-pen-to-square"></i>

            Modifier l'inscription

        `;


        saveBtn.innerHTML = `

            <i class="fa-solid fa-check"></i>

            <span>Modifier</span>

        `;


        cancelBtn.classList.remove(
            "hidden"
        );


        window.scrollTo({

            top: 0,

            behavior: "smooth"

        });

    };


// ========================================
// ANNULER MODIFICATION
// ========================================

cancelBtn.addEventListener(
    "click",
    function () {

        resetForm();

    }
);


// ========================================
// RESET FORMULAIRE
// ========================================

function resetForm() {

    inscriptionForm.reset();

    inscriptionId.value = "";
    etudiantSearchInput.value = "";
    formationSearchInput.value = "";

    filtrerOptionsSelect(
        etudiantSelect,
        etudiantSearchInput
    );

    filtrerOptionsSelect(
        formationSelect,
        formationSearchInput
    );


    formTitle.innerHTML = `

        <i class="fa-solid fa-plus-circle"></i>

        Ajouter une inscription

    `;


    saveBtn.innerHTML = `

        <i class="fa-solid fa-floppy-disk"></i>

        <span>Enregistrer</span>

    `;


    cancelBtn.classList.add(
        "hidden"
    );

}


// ========================================
// SUPPRIMER
// ========================================

window.supprimerInscription =
    async function (id) {

        const confirmation =
            confirm(
                "Voulez-vous vraiment supprimer cette inscription ?"
            );


        if (!confirmation) {

            return;

        }


        try {

            const response =
                await fetch(
                    `${API_URL}/inscriptions/supprimer.php?id=${id}`,
                    {

                        method: "DELETE",

                        headers:
                            getHeaders()

                    }
                );


            const result =
                await response.json();


            console.log(
                "Suppression :",
                result
            );


            if (
                !response.ok ||
                !result.success
            ) {

                throw new Error(
                    result.message ||
                    "Impossible de supprimer l'inscription"
                );

            }


            afficherMessage(
                result.message,
                "success"
            );


            await chargerInscriptions();


        } catch (error) {

            console.error(
                "Erreur suppression :",
                error
            );


            afficherMessage(
                error.message ||
                "Erreur lors de la suppression.",
                "error"
            );

        }

    };


// ========================================
// RECHERCHE DANS LES LISTES
// ========================================

etudiantSearchInput.addEventListener(
    "input",
    function () {

        filtrerOptionsSelect(
            etudiantSelect,
            etudiantSearchInput
        );

    }
);

formationSearchInput.addEventListener(
    "input",
    function () {

        filtrerOptionsSelect(
            formationSelect,
            formationSearchInput
        );

    }
);


// ========================================
// RECHERCHE
// ========================================

searchInput.addEventListener(
    "input",
    function () {

        const recherche =
            this.value
                .trim()
                .toLowerCase();


        if (!recherche) {

            afficherInscriptions(
                toutesLesInscriptions
            );

            return;

        }


        const resultats =
            toutesLesInscriptions.filter(
                inscription => {

                    const texte = `

                        ${inscription.nom}

                        ${inscription.prenom}

                        ${inscription.email}

                        ${inscription.telephone}

                        ${inscription.nom_formation}

                        ${inscription.niveau}

                        ${inscription.annee}

                    `.toLowerCase();


                    return texte.includes(
                        recherche
                    );

                }
            );


        afficherInscriptions(
            resultats
        );

    }
);


// ========================================
// ÉCHAPPER HTML
// ========================================

function escapeHTML(value) {

    if (value === null ||
        value === undefined) {

        return "";

    }


    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


// ========================================
// FORMAT DATE
// ========================================

function formatDate(date) {

    if (!date) {

        return "-";

    }


    const d =
        new Date(
            date.replace(" ", "T")
        );


    if (isNaN(d.getTime())) {

        return date;

    }


    return d.toLocaleDateString(
        "fr-FR"
    );

}


// ========================================
// DÉCONNEXION
// ========================================

logoutBtn.addEventListener(
    "click",
    function () {

        const confirmation =
            confirm(
                "Voulez-vous vous déconnecter ?"
            );


        if (!confirmation) {

            return;

        }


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

async function initialiser() {

    await Promise.all([

        chargerEtudiants(),

        chargerFormations(),

        chargerInscriptions()

    ]);

}


// ========================================
// LANCER
// ========================================

initialiser();