import { LegalLayout } from "@/components/LegalLayout";
import { legalProfile } from "@/lib/legal-profile";

export default function RefundPolicy() {
  return (
    <LegalLayout
      title="Politique de remboursement"
      subtitle="Cette page detaille les conditions de retour, d'annulation et de remboursement applicables aux commandes passees sur la boutique."
      updatedAt="29 mars 2026"
    >
      <h2>1. Champ d'application</h2>
      <p>
        Cette politique s'applique aux commandes passees sur le site {legalProfile.brandName} et reglees via Stripe, sauf mention particuliere sur une fiche produit ou exclusion legale applicable a certains articles.
      </p>

      <h2>2. Annulation avant expedition</h2>
      <p>
        Tant qu'une commande n'a pas ete remise en preparation logistique ou au transporteur, le client peut demander son annulation en contactant rapidement le service client. Si le paiement a deja ete capture, le remboursement est initie sur le moyen de paiement d'origine apres validation de la demande.
      </p>

      <h2>3. Delai de retractation apres reception</h2>
      <p>
        Sauf exception legale, le client dispose de 14 jours calendaires a compter de la reception du colis pour notifier sa decision de se retracter. L'article doit ensuite etre retourne sans retard excessif. Le client doit contacter le service client avant tout renvoi afin d'obtenir les instructions appropriees.
      </p>

      <h2>4. Conditions d'acceptation d'un retour</h2>
      <p>
        Un retour est eligible au remboursement si l'article est renvoye dans son etat d'origine, non porte au-dela d'un essayage raisonnable, propre, complet, avec ses etiquettes, accessoires, housses et emballages de protection lorsqu'ils ont ete fournis. Tout article incomplet, endommage, utilise de facon excessive ou renvoye sans identification suffisante peut donner lieu a un refus ou a une reduction proportionnee du remboursement lorsque la loi le permet.
      </p>

      <h2>5. Articles exclus ou cas particuliers</h2>
      <p>
        Les articles personnalises, confectionnes sur demande, descelles pour des raisons d'hygiene ou clairement identifies comme non remboursables avant achat peuvent etre exclus du droit de retractation dans la mesure permise par la loi. Si de tels cas existent, ils doivent etre signales au client avant validation du paiement.
      </p>

      <h2>6. Frais de retour</h2>
      <p>
        Sauf erreur imputable a la boutique, produit defectueux ou obligation legale contraire, les frais de retour restent a la charge du client. Les frais d'expedition initiaux peuvent etre rembourses ou non selon la cause du retour et les regles legales applicables. Les frais supplementaires lies a un mode de livraison express choisi par le client ne sont pas rembourses sauf disposition imperative contraire.
      </p>

      <h2>7. Produits defectueux, non conformes ou colis endommages</h2>
      <p>
        Si le client recoit un article defectueux, non conforme a la commande ou un colis visiblement endommage, il doit contacter le service client dans les meilleurs delais avec des photographies claires et une description precise du probleme. Apres verification, la boutique peut proposer selon le cas un remplacement, un avoir, une prise en charge du retour ou un remboursement integral.
      </p>
      <p>
        Le fait qu'un article soit sourcé chez un fournisseur tiers ou expedie en dropshipping ne retire pas au vendeur ses obligations envers le client. Le client ne doit pas etre renvoye sans motif valable vers un fournisseur inconnu pour obtenir un remboursement ou faire valoir ses droits.
      </p>

      <h2>8. Delai et mode de remboursement</h2>
      <p>
        Une fois le retour recu et controle, le remboursement est effectue sur le moyen de paiement d'origine utilise via Stripe. La boutique initie le remboursement sans retard injustifie et au plus tard dans un delai raisonnable apres validation de l'eligibilite. Le delai exact d'apparition sur le compte du client depend ensuite de Stripe, du reseau de cartes et de la banque du client.
      </p>

      <h2>9. Refus de remboursement</h2>
      <p>
        Un remboursement peut etre refuse en cas de retour hors delai, d'absence d'article, d'article degrade au-dela d'une manipulation normale, de fraude, de contestation abusive ou d'incoherence majeure entre la commande et l'objet retourne. En cas de refus, une explication claire est fournie au client.
      </p>

      <h2>10. Contact service client</h2>
      <p>
        Toute demande de retour ou de remboursement doit etre adressee aux coordonnees de contact publiees par le vendeur, en indiquant le numero de commande, le nom du client, l'article concerne et le motif de la demande. Cela permet de traiter chaque dossier plus rapidement.
      </p>
    </LegalLayout>
  );
}