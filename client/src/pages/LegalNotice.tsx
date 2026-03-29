import { LegalLayout } from "@/components/LegalLayout";
import { hasCompletePublishedLegalIdentity, legalProfile } from "@/lib/legal-profile";

export default function LegalNotice() {
  return (
    <LegalLayout
      title="Mentions legales"
      subtitle="Cette page presente l'identite du vendeur, les informations de contact et les principales informations utiles pour contacter la boutique."
      updatedAt="29 mars 2026"
    >
      <h2>1. Editeur du site</h2>
      <p>
        Marque exploitee: <strong>{legalProfile.brandName}</strong>
      </p>
      <p>
        Statut annonce: <strong>{legalProfile.sellerTypeLabel}</strong>
      </p>
      <p>
        Nom du vendeur: <strong>{legalProfile.fullName}</strong>
      </p>
      <p>
        Adresse de contact: <strong>{legalProfile.postalAddress}</strong>
      </p>
      <p>
        Email de contact: <strong>{legalProfile.email}</strong>
      </p>
      <p>
        Telephone de contact: <strong>{legalProfile.phone}</strong>
      </p>
      <p>
        Immatriculation ou identifiant d'activite: <strong>{legalProfile.registrationId}</strong>
      </p>

      <h2>2. Statut de publication</h2>
      <p>
        {legalProfile.publishingStatus}
      </p>
      {!hasCompletePublishedLegalIdentity() && (
        <p>
          Certaines informations de contact sont encore provisoires. Elles seront remplacees par les coordonnees definitives du vendeur afin de garantir une information claire et complete pour le client.
        </p>
      )}

      <h2>3. Modele commercial</h2>
      <p>
        Modele annonce: <strong>{legalProfile.businessModelLabel}</strong>
      </p>
      <p>
        Lorsque des fournisseurs tiers interviennent dans l'approvisionnement ou l'expedition, le vendeur reste l'interlocuteur principal du client pour le suivi, la livraison, les retours et les remboursements.
      </p>

      <h2>4. Hebergement et services techniques</h2>
      <p>
        Le site peut s'appuyer sur des prestataires techniques pour l'hebergement, la base de donnees, l'authentification, la livraison de contenu et le paiement. Les paiements sont traites par Stripe Checkout lorsque cette fonctionnalite est activee.
      </p>

      <h2>5. Contact et reclamations</h2>
      <p>
        Toute question, demande client ou reclamation peut etre adressee au vendeur via les coordonnees publiees sur cette page.
      </p>
    </LegalLayout>
  );
}