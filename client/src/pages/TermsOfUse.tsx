import { LegalLayout } from "@/components/LegalLayout";
import { legalProfile } from "@/lib/legal-profile";

export default function TermsOfUse() {
  return (
    <LegalLayout
      title="Conditions d'utilisation et de vente"
      subtitle="Ces conditions expliquent simplement le fonctionnement du site, des commandes, du paiement, de la livraison et du service client."
      updatedAt="29 mars 2026"
    >
      <h2>1. Identite du vendeur</h2>
      <p>
        Le site {legalProfile.brandName} est exploite par un <strong>{legalProfile.sellerTypeLabel.toLowerCase()}</strong>. Les informations d'identite et de contact du vendeur sont presentees dans les mentions legales afin que le client sache clairement a qui il achete.
      </p>

      <h2>2. Objet du service</h2>
      <p>
        Le site permet au client de consulter le catalogue, creer un compte, renseigner son adresse de livraison, ajouter des produits au panier et regler sa commande via Stripe. La creation d'un compte est obligatoire avant le paiement afin d'assurer le suivi des commandes, la securite des transactions et la gestion du service apres-vente.
      </p>

      <h2>3. Produits, disponibilite et presentation</h2>
      <p>
        Chaque fiche produit decrit les caracteristiques essentielles de l'article, son prix, sa categorie et les visuels disponibles. Les photographies sont presentees avec le plus grand soin mais peuvent varier legerement selon l'ecran du client, la lumiere ou les finitions d'un lot. Un produit affiche comme disponible peut devenir indisponible entre l'ajout au panier et la validation finale en cas de forte demande ou d'erreur d'inventaire.
      </p>
      <p>
        Le modele economique annonce est le suivant: <strong>{legalProfile.businessModelLabel}</strong>. Dans ce cadre, le site reste l'interlocuteur du client pour la commande, le prix, le support, le suivi et le traitement des reclamations.
      </p>

      <h2>4. Prix, promotions et devise</h2>
      <p>
        Les prix affiches sur le site sont exprimes en euros. Lorsqu'une promotion est annoncee, le prix barre correspond au prix de reference interne et le prix remisé correspond au montant effectivement facture si la commande est validee pendant la periode d'application de l'offre. Les frais de livraison, taxes applicables et ajustements eventuels sont precises avant le paiement Stripe.
      </p>

      <h2>5. Compte client et exactitude des informations</h2>
      <p>
        Le client s'engage a fournir des informations exactes, a jour et completes lors de l'inscription, de la connexion, de la reinitialisation de mot de passe et de la preparation de la livraison. Le numero de telephone, l'adresse postale, la ville, le code postal et le pays sont obligatoires avant de lancer la session Stripe. En cas d'information erronee ou incomplete, la preparation, l'expedition ou la remise de la commande peut etre retardee ou impossible.
      </p>

      <h2>6. Paiement et traitement par Stripe</h2>
      <p>
        Les paiements sont traites par Stripe Checkout. Les donnees bancaires du client ne sont pas stockees par la boutique sur le site. Au moment du paiement, le client est redirige vers une page securisee Stripe. La commande est consideree comme valablement initiee lorsque le client confirme sa session Stripe et comme payee uniquement apres confirmation effective de Stripe. En cas d'echec, d'annulation ou de refus par l'etablissement bancaire, la commande n'est pas consideree comme reglee.
      </p>

      <h2>7. Confirmation de commande</h2>
      <p>
        Une fois la session de paiement lancee, un enregistrement de commande est cree pour assurer le suivi. La confirmation definitive depend de la validation du paiement, de la disponibilite du produit et de l'absence d'anomalie manifeste. La boutique peut contacter le client pour verifier certaines informations en cas d'adresse incoherente ou de difficultes logistiques.
      </p>

      <h2>8. Livraison</h2>
      <p>
        La commande est expediee a l'adresse fournie par le client au moment du paiement. Le delai d'expedition depend de la disponibilite de l'article et du transporteur retenu. Les delais annonces sont indicatifs sauf engagement explicite contraire. Le client est responsable de l'exactitude de ses coordonnees et doit etre joignable pour toute demande du transporteur ou du service client.
      </p>
      <p>
        Si certains articles sont expedies directement depuis un fournisseur partenaire ou un entrepot tiers, cela doit rester transparent. Des delais plus longs, des expeditions separees ou des contraintes logistiques specifiques peuvent s'appliquer. Le vendeur doit alors l'annoncer clairement avant paiement et demeure responsable vis-a-vis du client du bon traitement de la commande.
      </p>

      <h2>9. Droit de retractation, retours et remboursements</h2>
      <p>
        Les regles de retour et de remboursement sont detaillees dans la politique de remboursement. Sauf exception legale ou produit exclu par sa nature, le client dispose d'un delai de retractation de 14 jours a compter de la reception pour notifier sa decision. Le remboursement reste conditionne a la reception de l'article dans son etat d'origine, avec ses accessoires, housses, etiquettes et emballages lorsque ceux-ci sont fournis.
      </p>

      <h2>10. Utilisation interdite</h2>
      <p>
        Le client s'interdit toute utilisation frauduleuse du site, toute tentative d'acces non autorise, toute usurpation d'identite, toute perturbation technique, tout usage automatise non autorise et toute diffusion de contenu illicite. Toute violation peut entrainer la suspension du compte, l'annulation de la commande et, le cas echeant, tout recours approprie.
      </p>

      <h2>11. Donnees personnelles et cookies</h2>
      <p>
        Le site collecte certaines donnees necessaires a l'inscription, au paiement, a la livraison et au suivi des commandes. Les details complets sur le traitement des donnees et le depot des cookies sont presentes dans la politique de confidentialite et cookies. Les cookies non essentiels sont soumis au choix explicite du client.
      </p>

      <h2>12. Droit applicable et reclamations</h2>
      <p>
        Les presentes conditions sont regies par le droit francais, sous reserve des dispositions protectrices applicables au consommateur dans son pays de residence lorsque celles-ci sont imperatives. Toute reclamation doit d'abord etre adressee au service client afin de rechercher une solution amiable, claire et documentee.
      </p>
      <p>
        Le statut actuellement annonce sur ce site est: <strong>{legalProfile.sellerTypeLabel}</strong>.
      </p>
    </LegalLayout>
  );
}