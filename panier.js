// Initialisation du panier depuis localStorage
let panier = JSON.parse(localStorage.getItem('panier')) || [];

// Sauvegarder le panier
function sauvegarderPanier() {
    localStorage.setItem('panier', JSON.stringify(panier));
    mettreAJourCompteur();
}

// Ajouter un produit
function ajouterAuPanier(nom, image) {
    // Nettoyer le nom de l'image (enlever "images/" si présent)
    let imagePropre = image.replace('images/', '');
    
    const existant = panier.find(p => p.nom === nom);
    if (existant) {
        existant.quantite++;
    } else {
        panier.push({ nom: nom, image: imagePropre, quantite: 1 });
    }
    sauvegarderPanier();
    alert(nom + " ajouté au panier !");
}

// Mettre à jour l'affichage du compteur
function mettreAJourCompteur() {
    const compteur = document.getElementById('panier-count');
    if (compteur) {
        const total = panier.reduce((acc, p) => acc + p.quantite, 0);
        compteur.textContent = total;
    }
}

// Afficher le panier
function afficherPanier() {
    const conteneur = document.getElementById('panier-contenu');
    const actions = document.getElementById('panier-actions');
    if (!conteneur) return;

    if (panier.length === 0) {
        conteneur.innerHTML = '<p>Votre panier est vide.</p>';
        if (actions) actions.style.display = 'none';
        return;
    }

    if (actions) actions.style.display = 'block';

    let html = '';
    for (let i = 0; i < panier.length; i++) {
        const item = panier[i];
        html += `
            <div class="panier-item" data-index="${i}">
                <img src="images/${item.image}" alt="${item.nom}" class="panier-item-image" onerror="this.style.display='none'">
                <div class="panier-item-details">
                    <strong>${item.nom}</strong>
                    <div class="panier-quantite">
                        <button class="btn-moins" data-index="${i}">-</button>
                        <span class="quantite">${item.quantite}</span>
                        <button class="btn-plus" data-index="${i}">+</button>
                        <button class="btn-supprimer-item" data-index="${i}">🗑️ Supprimer</button>
                    </div>
                </div>
            </div>
        `;
    }
    conteneur.innerHTML = html;

    // Ajouter les événements
    document.querySelectorAll('.btn-moins').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(btn.dataset.index);
            modifierQuantite(index, -1);
        });
    });

    document.querySelectorAll('.btn-plus').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(btn.dataset.index);
            modifierQuantite(index, 1);
        });
    });

    document.querySelectorAll('.btn-supprimer-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(btn.dataset.index);
            supprimerItem(index);
        });
    });
}

// Modifier quantité
function modifierQuantite(index, delta) {
    const nouvelleQuantite = panier[index].quantite + delta;
    if (nouvelleQuantite <= 0) {
        panier.splice(index, 1);
    } else {
        panier[index].quantite = nouvelleQuantite;
    }
    sauvegarderPanier();
    afficherPanier();
}

// Supprimer un item
function supprimerItem(index) {
    panier.splice(index, 1);
    sauvegarderPanier();
    afficherPanier();
}

// Vider le panier
function viderPanier() {
    if (confirm("Vider tout le panier ?")) {
        panier = [];
        sauvegarderPanier();
        afficherPanier();
    }
}

// Passer commande via WhatsApp
function passerCommande() {
    if (panier.length === 0) {
        alert("Votre panier est vide.");
        return;
    }

    let message = "🛍️ *NOUVELLE COMMANDE DITA BAMBA* 🛍️%0A%0A";
    message += "*Liste des produits :*%0A";
    
    for (const item of panier) {
        message += `➡️ ${item.nom} : ${item.quantite}%0A`;
    }
    
    message += "%0A📍 *Adresse* : Ndayan après le port%0A";
    message += "📞 *Mon téléphone* : (à vous communiquer)%0A%0A";
    message += "Merci de confirmer ma commande 🙏";

    window.open(`https://wa.me/221777171594?text=${message}`, "_blank");
}

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    mettreAJourCompteur();

    if (document.getElementById('panier-contenu')) {
        afficherPanier();
        const btnVider = document.getElementById('vider-panier');
        const btnCommander = document.getElementById('commander');
        if (btnVider) btnVider.addEventListener('click', viderPanier);
        if (btnCommander) btnCommander.addEventListener('click', passerCommande);
    }

    // Boutons "Ajouter au panier" sur la page produits
    if (document.querySelector('.produit')) {
        document.querySelectorAll('.produit').forEach(produit => {
            const btn = produit.querySelector('.btn-ajouter');
            if (btn) {
                btn.addEventListener('click', () => {
                    const nom = produit.getAttribute('data-nom');
                    const image = produit.getAttribute('data-image');
                    if (nom && image) {
                        ajouterAuPanier(nom, image);
                    }
                });
            }
        });
    }
});