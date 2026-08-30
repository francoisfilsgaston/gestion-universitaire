// ========================================
// CONFIGURATION
// ========================================

const API_URL =
    "http://localhost:8000/api";


// ========================================
// TOKEN
// ========================================

const token =
    localStorage.getItem("token");


if (!token) {

    window.location.href =
        "../pages/connexion.html";

}


// ========================================
// ÉLÉMENTS
// ========================================

const loading =
    document.getElementById("loading");

const content =
    document.getElementById(
        "reservationContent"
    );

const errorMessage =
    document.getElementById(
        "errorMessage"
    );

const errorText =
    document.getElementById(
        "errorText"
    );


// ========================================
// CHARGER RÉSERVATION
// ========================================

async function chargerReservation() {

    try {

        const response =
            await fetch(
                `${API_URL}/etudiants/ma_reservation.php`,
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
            "Réponse réservation :",
            result
        );


        // =================================
        // ERREUR API
        // =================================

        if (
            !response.ok ||
            !result.success
        ) {

            afficherErreur(
                result.message ||
                "Impossible de récupérer votre réservation."
            );

            return;

        }


        // =================================
        // DONNÉES
        // =================================

        const data =
            result.data;


        const etudiant =
            data.etudiant;


        const reservation =
            data.reservation;


        const inscription =
            data.inscription;


        // =================================
        // ÉTUDIANT
        // =================================

        document.getElementById(
            "studentName"
        ).textContent =
            `${etudiant.prenom} ${etudiant.nom}`;


        document.getElementById(
            "studentLastName"
        ).textContent =
            etudiant.nom || "—";


        document.getElementById(
            "studentFirstName"
        ).textContent =
            etudiant.prenom || "—";


        // =================================
        // RÉSERVATION
        // =================================

        document.getElementById(
            "reservationDate"
        ).textContent =
            formaterDate(
                reservation.date
            );


        document.getElementById(
            "reservationStatus"
        ).textContent =
            reservation.statut || "Réservé";


        // =================================
        // INSCRIPTION
        // =================================

        if (inscription) {

            document.getElementById(
                "formation"
            ).textContent =
                inscription.formation || "—";


            document.getElementById(
                "niveau"
            ).textContent =
                inscription.niveau || "—";


            document.getElementById(
                "annee"
            ).textContent =
                inscription.annee || "—";


            document.getElementById(
                "dateInscription"
            ).textContent =
                formaterDate(
                    inscription.date
                );

        }
        else {

            document.getElementById(
                "formation"
            ).textContent =
                "Pas encore attribuée";


            document.getElementById(
                "niveau"
            ).textContent =
                "—";


            document.getElementById(
                "annee"
            ).textContent =
                "—";


            document.getElementById(
                "dateInscription"
            ).textContent =
                "Pas encore inscrite";

        }


        // =================================
        // AFFICHER CONTENU
        // =================================

        loading.style.display =
            "none";


        content.style.display =
            "block";


    } catch (error) {

        console.error(
            "Erreur réservation :",
            error
        );


        afficherErreur(
            "Impossible de contacter le serveur."
        );

    }

}


// ========================================
// AFFICHER ERREUR
// ========================================

function afficherErreur(
    message
) {

    loading.style.display =
        "none";


    content.style.display =
        "none";


    errorText.textContent =
        message;


    errorMessage.style.display =
        "flex";

}


// ========================================
// FORMATER DATE
// ========================================

function formaterDate(
    date
) {

    if (!date) {

        return "—";

    }


    const dateObject =
        new Date(date);


    if (
        Number.isNaN(
            dateObject.getTime()
        )
    ) {

        return date;

    }


    return dateObject.toLocaleDateString(
        "fr-FR",
        {

            day: "2-digit",

            month: "2-digit",

            year: "numeric"

        }
    );

}


// ========================================
// DÉCONNEXION
// ========================================

document
    .getElementById("logoutButton")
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
                "../pages/connexion.html";

        }
    );


// ========================================
// CHARGEMENT INITIAL
// ========================================

chargerReservation();