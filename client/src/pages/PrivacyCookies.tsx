import { LegalLayout } from "@/components/LegalLayout";
import { legalProfile } from "@/lib/legal-profile";

export default function PrivacyCookies() {
  return (
    <LegalLayout
      title="Politique de confidentialite et cookies"
      subtitle="Cette page explique quelles donnees sont utilisees, pourquoi elles le sont et comment le client peut gerer ses preferences de cookies."
      updatedAt="29 mars 2026"
    >
      <h2>1. Donnees collecte es</h2>
      <p>
        La boutique peut collecter les informations suivantes selon l'usage du client: nom, prenom, email, mot de passe chiffre, identifiant Google en cas de connexion federée, numero de telephone, adresse de livraison, historique des commandes, statut de paiement et identifiants techniques de session.
      </p>

      <h2>2. Finalites du traitement</h2>
      <p>
        Ces donnees sont utilisees pour creer et securiser le compte client, permettre la connexion, reinitialiser le mot de passe, preparer la livraison, traiter les commandes, lutter contre la fraude, assurer le suivi du paiement Stripe et repondre aux demandes du service client.
      </p>
      <p>
        Lorsque le modele de vente repose sur {legalProfile.businessModelLabel.toLowerCase()}, certaines donnees logistiques peuvent egalement etre utilisees pour coordonner la preparation ou l'expedition de la commande avec un partenaire necessaire a l'execution du contrat.
      </p>

      <h2>3. Paiements Stripe</h2>
      <p>
        Les paiements sont traites par Stripe. Les informations bancaires completes ne sont pas stockees par la boutique sur le site. Lorsque le client est redirige vers Stripe Checkout, Stripe agit en qualite de prestataire de paiement securise et peut traiter certaines donnees necessaires a la verification de la transaction et a la prevention de la fraude conformement a ses propres obligations reglementaires.
      </p>

      <h2>4. Base legale</h2>
      <p>
        Les traitements strictement necessaires a l'execution de la commande, a la gestion du compte, au paiement et a la livraison reposent sur l'execution du contrat. Certains traitements de securite reposent sur l'interet legitime de la boutique. Les cookies non essentiels reposent sur le consentement prealable du client.
      </p>

      <h2>5. Duree de conservation</h2>
      <p>
        Les donnees du compte et des commandes sont conservees aussi longtemps que necessaire pour executer la relation commerciale, respecter les obligations comptables, gerer les reclamations et justifier les transactions. Les jetons de reinitialisation de mot de passe expirent rapidement et deviennent inutilisables apres usage. Les cookies ont une duree limitee selon leur finalite et peuvent etre supprimes a tout moment par le client.
      </p>

      <h2>6. Cookies utilises</h2>
      <p>
        Le site distingue les cookies strictement necessaires et les cookies optionnels. Les cookies essentiels peuvent etre depose s sans consentement prealable lorsqu'ils sont indispensables au service demande. Les autres categories restent bloquees tant que le client n'a pas exprime un choix explicite.
      </p>
      <p>
        Cookies essentiels actuellement utilises ou prets a l'usage: <strong>connect.sid</strong> pour maintenir la session client authentifiee, <strong>cookie_consent</strong> pour memoriser le choix du client sur les cookies. Cookie optionnel de preference: <strong>sidebar_state</strong>, uniquement si le client accepte les cookies de preference. Les categories analyse et marketing sont prevues pour une activation future eventuelle, mais aucun cookie d'analyse ou marketing n'est depose sans consentement explicite.
      </p>

      <h2>7. Gestion du consentement</h2>
      <p>
        Lors de la premiere visite, un bandeau de consentement permet d'accepter tous les cookies optionnels, de les refuser ou de les personnaliser. Le client peut modifier sa decision a tout moment via le bouton de gestion des cookies visible sur le site et via le lien de gestion des cookies present dans le footer.
      </p>

      <h2>8. Destinataires des donnees</h2>
      <p>
        Les donnees sont accessibles, dans la limite du besoin, aux services techniques de la boutique et a ses sous-traitants necessaires a l'hebergement, la base de donnees, l'authentification et au paiement Stripe. Les choix de consentement du client restent pris en compte pour tout outil optionnel de mesure ou de marketing.
      </p>
      <p>
        Si le modele de vente implique un fournisseur tiers ou un partenaire logistique, seules les donnees strictement necessaires a l'execution de la commande et de la livraison doivent lui etre transmises, par exemple le nom, l'adresse, le telephone et le detail utile de la commande. Le client doit etre informe de cette transmission necessaire a l'execution du contrat.
      </p>

      <h2>9. Droits du client</h2>
      <p>
        Le client peut demander l'acces, la rectification ou la mise a jour de ses donnees, ainsi que formuler une demande concernant leur suppression lorsque cela est juridiquement possible. Il peut egalement retirer son consentement aux cookies optionnels a tout moment sans affecter la liceite des traitements anterieurs bases sur ce consentement.
      </p>

      <h2>10. Contact</h2>
      <p>
        Pour toute question relative a la confidentialite, aux donnees personnelles ou aux cookies, le client peut utiliser les coordonnees du vendeur publiees dans les mentions legales.
      </p>
    </LegalLayout>
  );
}