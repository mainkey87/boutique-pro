export const legalProfile = {
  brandName: "LUXE",
  sellerTypeLabel: "Vendeur en nom propre",
  businessModelLabel: "Revente de produits sourcés aupres de fournisseurs tiers",
  fullName: "Karamoko Vakaramoko",
  email: "email-de-contact@example.com",
  phone: "+33673774470",
  postalAddress: "27 place des fleurs, 78955 Carrieres-sous-Poissy",
  registrationId: "Non applicable a ce stade",
  publishingStatus: "Boutique exploitee par un vendeur particulier en France.",
  countryLaw: "France",
  usesThirdPartySuppliers: true,
} as const;

export function hasCompletePublishedLegalIdentity() {
  return ![
    legalProfile.fullName,
    legalProfile.email,
    legalProfile.phone,
    legalProfile.postalAddress,
  ].some((value) => /a renseigner|example\.com/i.test(value));
}