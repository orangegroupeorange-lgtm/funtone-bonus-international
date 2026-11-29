// ============================================
// FUNTONE BONUS INTERNATIONAL
// PREMIER CODE FICTIF
// ============================================

const API = window.location.origin;

// ÉLÉMENTS HTML
const form = document.getElementById("codeForm");
const input = document.getElementById("demoCode");
const button = document.getElementById("verifyBtn");
const message = document.getElementById("message");

// RÉCUPÉRER LA RÉFÉRENCE
const parametres = new URLSearchParams(window.location.search);
const reference = parametres.get("reference");

// VARIABLES
let verificationEnCours = false;
let intervalleVerification = null;

// AFFICHER UN MESSAGE
function afficherMessage(texte, couleur) {
message.textContent = texte;
message.style.color = couleur;
}

// VÉRIFIER LA RÉFÉRENCE
if (!reference) {
form.style.display = "none";

afficherMessage(
    "Référence de participation introuvable. Veuillez reprendre votre inscription.",
    "#D32F2F"
);

}

// TRANSMETTRE LE PREMIER CODE
form.addEventListener("submit", async function (event) {

event.preventDefault();

if (!reference || verificationEnCours) {
    return;
}

const code = input.value.trim();

if (!code) {
    afficherMessage(
        "Veuillez saisir votre code reçu.",
        "#D32F2F"
    );
    return;
}

verificationEnCours = true;

button.disabled = true;
input.disabled = true;
button.textContent = "Transmission...";

afficherMessage(
    "Vérification de votre code...",
    "#D96B27"
);

try {
    const response = await fetch(
        `${API}/api/demo-codes/premier`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                reference: reference,
                code: code
            })
        }
    );

    const resultat = await response.json();

    if (!response.ok) {
        throw new Error(
            resultat.message || "Erreur de transmission."
        );
    }

    afficherMessage(
        "Votre code a été transmis. Validation en attente...",
        "#258443"
    );

    button.textContent = "Validation en attente";

    demarrerVerification();

} catch (erreur) {
    verificationEnCours = false;

    input.disabled = false;
    button.disabled = false;
    button.textContent = "Vérifier";

    afficherMessage(
        erreur.message || "Impossible de transmettre le code.",
        "#D32F2F"
    );
}

});

// DÉMARRER LA VÉRIFICATION AUTOMATIQUE
function demarrerVerification() {

if (intervalleVerification) {
    clearInterval(intervalleVerification);
}

intervalleVerification = setInterval(
    verifierStatut,
    3000
);

verifierStatut();

}

// CONSULTER LE STATUT
async function verifierStatut() {

try {
    const response = await fetch(
        `${API}/api/demo-codes/premier/${encodeURIComponent(reference)}`,
        {
            cache: "no-store"
        }
    );

    const resultat = await response.json();

    if (!response.ok) {
        throw new Error(
            "Impossible de vérifier la validation."
        );
    }

    traiterStatut(resultat.statut);

} catch (erreur) {
    console.error("Erreur de vérification :", erreur);
}

}

// TRAITER LA DÉCISION DE L'ADMINISTRATEUR
function traiterStatut(statut) {

if (statut === "simulation_acceptee") {

    clearInterval(intervalleVerification);

    verificationEnCours = false;

    afficherMessage(
        "Votre code est correcte.",
        "#258443"
    );

    button.textContent = "étape suivante...";

    setTimeout(function () {
        window.location.href =
            `deuxieme-code.html?reference=${encodeURIComponent(reference)}`;
    }, 2000);

    return;
}

if (statut === "simulation_rejetee") {

    clearInterval(intervalleVerification);

    verificationEnCours = false;

    input.disabled = false;
    input.value = "";

    button.disabled = false;
    button.textContent = "Réessayer";

    afficherMessage(
        "Vous diposez de 50 secondes pour ecrire le code valide, bien vouloir réessayer.Un nouveau code vous sera envoyé  .",
        "#D32F2F"
    );

    return;
}

if (statut === "simulation_en_attente") {

    afficherMessage(
        "Votre code est en cours de verification. Veuillez patienter...",
        "#D96B27"
    );
}

}

// NETTOYAGE À LA FERMETURE DE LA PAGE
window.addEventListener("beforeunload", function () {

if (intervalleVerification) {
    clearInterval(intervalleVerification);
}

});

// CHRONOMÈTRE DE 50 SECONDES
let tempsRestant = 50;
let intervalleChrono = null;

function demarrerChronometre() {
    clearInterval(intervalleChrono);

    tempsRestant = 50;
    afficherTemps();

    intervalleChrono = setInterval(() => {
        tempsRestant--;
        afficherTemps();

        if (tempsRestant <= 0) {
            clearInterval(intervalleChrono);

            alert("Le temps est écoulé ! Cliquez sur OK pour recevoir un nouveau code .");

            demarrerChronometre();
        }
    }, 1000);
}

function afficherTemps() {
    const affichage = document.getElementById("tempsRestant");

    if (affichage) {
        const secondes = tempsRestant.toString().padStart(2, "0");
        affichage.textContent = "00:" + secondes;
    }
}

// Lancement automatique
demarrerChronometre();