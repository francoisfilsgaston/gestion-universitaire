// ========================================
// CONFIGURATION API
// ========================================

const API_URL =
    "http://localhost:8000/api";


// ========================================
// ÉLÉMENTS HTML
// ========================================

const formationsBody =
    document.getElementById(
        "formationsBody"
    );

const formationCount =
    document.getElementById(
        "formationCount"
    );

const searchInput =
    document.getElementById(
        "searchInput"
    );

const message =
    document.getElementById(
        "message"
    );

const formationModal =
    document.getElementById(
        "formationModal"
    );

const deleteModal =
    document.getElementById(
        "deleteModal"
    );

const formationForm =
    document.getElementById(
        "formationForm"
    );

const modalTitle =
    document.getElementById(
        "modalTitle"
    );

const formationId =
    document.getElementById(
        "formationId"
    );

const nomFormation =
    document.getElementById(
        "nom_formation"
    );

const niveau =
    document.getElementById(
        "niveau"
    );

const description =
    document.getElementById(
        "description"
    );

const saveButton =
    document.getElementById(
        "saveButton"
    );


// ========================================
// SESSION
// ========================================

const token =
    localStorage.getItem("token");

const userData =
    localStorage.getItem("user");


if (!token || !userData) {

    window.location.href =
        "../auth/connexion.html";

}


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
// VARIABLES
// ========================================

let formations = [];

let formationASupprimer = null;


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

    }, 4000);

}


// ========================================
// CHARGER FORMATIONS
// ========================================

async function chargerFormations() {

    formationsBody.innerHTML = `

        <tr>

            <td colspan="5"
                class="loading">

                <i class="fa-solid fa-spinner fa-spin"></i>

                Chargement des formations...

            </td>

        </tr>

    `;


    try {

        const response =
            await fetch(
                `${API_URL}/formations/liste.php`,
                {

                    method: "GET",

                    headers: {

                        "Authorization":
                            `Bearer ${token}`

                    }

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
                "Erreur lors du chargement."
            );

        }


        formations =
            result.data || [];


        afficherFormations(
            formations
        );


    } catch (error) {

        console.error(
            "Erreur formations :",
            error
        );


        formationsBody.innerHTML = `

            <tr>

                <td colspan="5"
                    class="empty">

                    <i class="fa-solid fa-triangle-exclamation"></i>

                    Impossible de charger les formations.

                </td>

            </tr>

        `;

        afficherMessage(
            "Impossible de contacter le serveur.",
            "error"
        );

    }

}


// ========================================
// AFFICHER FORMATIONS
// ========================================

function afficherFormations(
    liste
) {

    formationCount.textContent =
        `${liste.length} formation${liste.length > 1 ? "s" : ""}`;


    if (!liste.length) {

        formationsBody.innerHTML = `

            <tr>

                <td colspan="5"
                    class="empty">

                    <i class="fa-solid fa-book-open"></i>

                    Aucune formation trouvée.

                </td>

            </tr>

        `;

        return;

    }


    formationsBody.innerHTML =
        liste.map(
            formation => `

        <tr>

            <td>

                <span class="id-badge">

                    ${formation.id}

                </span>

            </td>


            <td>

                <div class="formation-name">

                    ${echapperHTML(
                formation.nom_formation
            )}

                </div>

            </td>


            <td>

                <span class="niveau-badge">

                    ${echapperHTML(
                formation.niveau
            )}

                </span>

            </td>


            <td>

                <div class="description"
                     title="${echapperHTML(
                formation.description || ""
            )}">

                    ${echapperHTML(
                formation.description ||
                "Aucune description"
            )}

                </div>

            </td>


            <td>

                <div class="actions">


                    <button
                        class="action-btn edit-btn"
                        title="Modifier"
                        onclick="ouvrirModification(${formation.id})">

                        <i class="fa-solid fa-pen"></i>

                    </button>


                    <button
                        class="action-btn delete-btn"
                        title="Supprimer"
                        onclick="ouvrirSuppression(${formation.id})">

                        <i class="fa-solid fa-trash"></i>

                    </button>


                </div>

            </td>

        </tr>

    `
        ).join("");

}


// ========================================
// PROTECTION HTML
// ========================================

function echapperHTML(
    valeur
) {

    const div =
        document.createElement(
            "div"
        );

    div.textContent =
        valeur ?? "";

    return div.innerHTML;

}


// ========================================
// OUVRIR AJOUT
// ========================================

document
    .getElementById("openAddButton")
    .addEventListener(
        "click",
        function () {

            formationForm.reset();

            formationId.value = "";

            modalTitle.innerHTML =
                '<i class="fa-solid fa-plus"></i> Ajouter une formation';

            saveButton.innerHTML =
                '<i class="fa-solid fa-floppy-disk"></i> Enregistrer';

            formationModal.classList.add(
                "active"
            );

            nomFormation.focus();

        }
    );


// ========================================
// OUVRIR MODIFICATION
// ========================================

function ouvrirModification(
    id
) {

    const formation =
        formations.find(
            item =>
                Number(item.id) ===
                Number(id)
        );


    if (!formation) {

        afficherMessage(
            "Formation introuvable.",
            "error"
        );

        return;

    }


    formationId.value =
        formation.id;

    nomFormation.value =
        formation.nom_formation;

    niveau.value =
        formation.niveau;

    description.value =
        formation.description || "";


    modalTitle.innerHTML =
        '<i class="fa-solid fa-pen"></i> Modifier la formation';

    saveButton.innerHTML =
        '<i class="fa-solid fa-floppy-disk"></i> Enregistrer les modifications';


    formationModal.classList.add(
        "active"
    );

    nomFormation.focus();

}


// ========================================
// FERMER MODAL FORMATION
// ========================================

function fermerModal() {

    formationModal.classList.remove(
        "active"
    );

}


document
    .getElementById(
        "closeModalButton"
    )
    .addEventListener(
        "click",
        fermerModal
    );


document
    .getElementById(
        "cancelButton"
    )
    .addEventListener(
        "click",
        fermerModal
    );


// ========================================
// ENREGISTRER
// ========================================

formationForm.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();


        const id =
            formationId.value;


        const donnees = {

            nom_formation:
                nomFormation.value.trim(),

            niveau:
                niveau.value.trim(),

            description:
                description.value.trim()

        };


        if (
            !donnees.nom_formation ||
            !donnees.niveau
        ) {

            afficherMessage(
                "Le nom de la formation et le niveau sont obligatoires.",
                "error"
            );

            return;

        }


        saveButton.disabled =
            true;

        saveButton.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i> Enregistrement...';


        try {

            let url;

            let method;


            if (id) {

                url =
                    `${API_URL}/formations/modifier.php?id=${id}`;

                method =
                    "PUT";

            } else {

                url =
                    `${API_URL}/formations/ajouter.php`;

                method =
                    "POST";

            }


            const response =
                await fetch(
                    url,
                    {

                        method: method,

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


            const result =
                await response.json();


            console.log(
                "Réponse formation :",
                result
            );


            if (
                !response.ok ||
                !result.success
            ) {

                throw new Error(
                    result.message ||
                    "Opération impossible."
                );

            }


            fermerModal();


            afficherMessage(
                result.message ||
                "Opération effectuée avec succès.",
                "success"
            );


            await chargerFormations();


        } catch (error) {

            console.error(
                "Erreur sauvegarde :",
                error
            );


            afficherMessage(
                error.message ||
                "Impossible de contacter le serveur.",
                "error"
            );


        } finally {

            saveButton.disabled =
                false;

            saveButton.innerHTML =
                '<i class="fa-solid fa-floppy-disk"></i> Enregistrer';

        }

    }
);


// ========================================
// OUVRIR SUPPRESSION
// ========================================

function ouvrirSuppression(
    id
) {

    const formation =
        formations.find(
            item =>
                Number(item.id) ===
                Number(id)
        );


    if (!formation) {

        return;

    }


    formationASupprimer =
        formation.id;


    deleteModal.classList.add(
        "active"
    );

}


// ========================================
// ANNULER SUPPRESSION
// ========================================

document
    .getElementById(
        "cancelDeleteButton"
    )
    .addEventListener(
        "click",
        function () {

            formationASupprimer =
                null;

            deleteModal.classList.remove(
                "active"
            );

        }
    );


// ========================================
// CONFIRMER SUPPRESSION
// ========================================

document
    .getElementById(
        "confirmDeleteButton"
    )
    .addEventListener(
        "click",
        async function () {

            if (!formationASupprimer) {

                return;

            }


            const id =
                formationASupprimer;


            const button =
                document.getElementById(
                    "confirmDeleteButton"
                );


            button.disabled =
                true;

            button.innerHTML =
                '<i class="fa-solid fa-spinner fa-spin"></i> Suppression...';


            try {

                const response =
                    await fetch(
                        `${API_URL}/formations/supprimer.php?id=${id}`,
                        {

                            method: "DELETE",

                            headers: {

                                "Authorization":
                                    `Bearer ${token}`

                            }

                        }
                    );


                const result =
                    await response.json();


                if (
                    !response.ok ||
                    !result.success
                ) {

                    throw new Error(
                        result.message ||
                        "Suppression impossible."
                    );

                }


                deleteModal.classList.remove(
                    "active"
                );


                formationASupprimer =
                    null;


                afficherMessage(
                    result.message ||
                    "Formation supprimée avec succès.",
                    "success"
                );


                await chargerFormations();


            } catch (error) {

                console.error(
                    "Erreur suppression :",
                    error
                );


                afficherMessage(
                    error.message ||
                    "Impossible de contacter le serveur.",
                    "error"
                );


            } finally {

                button.disabled =
                    false;

                button.innerHTML =
                    '<i class="fa-solid fa-trash"></i> Supprimer';

            }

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

            afficherFormations(
                formations
            );

            return;

        }


        const resultat =
            formations.filter(
                formation => {

                    const nom =
                        String(
                            formation.nom_formation ||
                            ""
                        ).toLowerCase();

                    const niveauFormation =
                        String(
                            formation.niveau ||
                            ""
                        ).toLowerCase();

                    const desc =
                        String(
                            formation.description ||
                            ""
                        ).toLowerCase();


                    return (
                        nom.includes(
                            recherche
                        ) ||
                        niveauFormation.includes(
                            recherche
                        ) ||
                        desc.includes(
                            recherche
                        )
                    );

                }
            );


        afficherFormations(
            resultat
        );

    }
);


// ========================================
// DÉCONNEXION
// ========================================

document
    .getElementById(
        "logoutButton"
    )
    .addEventListener(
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
// FERMER AVEC ESC
// ========================================

document.addEventListener(
    "keydown",
    function (event) {

        if (
            event.key ===
            "Escape"
        ) {

            formationModal.classList.remove(
                "active"
            );

            deleteModal.classList.remove(
                "active"
            );

        }

    }
);


// ========================================
// CHARGEMENT INITIAL
// ========================================

chargerFormations();