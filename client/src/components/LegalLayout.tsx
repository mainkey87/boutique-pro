import { Link } from "wouter";
import { Footer } from "@/components/Footer";
import { Navigation } from "@/components/Navigation";
import { legalProfile } from "@/lib/legal-profile";

export function LegalLayout({
  title,
  subtitle,
  updatedAt,
  children,
}: {
  title: string;
  subtitle: string;
  updatedAt: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-secondary/20">
      <Navigation />

      <main className="flex-1 pt-28 pb-16">
        <div className="container mx-auto px-6 max-w-5xl">
          <div className="bg-background border border-border/60 p-8 md:p-12 space-y-10 shadow-sm">
            <div className="space-y-4 border-b border-border pb-8">
              <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">Information client</p>
              <h1 className="font-serif text-4xl md:text-5xl">{title}</h1>
              <p className="text-base text-muted-foreground max-w-3xl">{subtitle}</p>
              <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Derniere mise a jour: {updatedAt}</p>
            </div>

            <div className="prose prose-neutral max-w-none prose-headings:font-serif prose-p:text-muted-foreground prose-li:text-muted-foreground prose-strong:text-foreground">
              {children}
            </div>

            <div className="border-t border-border pt-8 text-sm text-muted-foreground">
              <p>
                Vendeur annonce: <strong>{legalProfile.fullName}</strong>. Contact: <strong>{legalProfile.email}</strong>. Adresse: <strong>{legalProfile.postalAddress}</strong>. Identifiant d'activite: <strong>{legalProfile.registrationId}</strong>.
              </p>
              <p className="mt-3">
                Voir aussi <Link href="/legal/refund-policy" className="underline underline-offset-4">la politique de remboursement</Link> et <Link href="/legal/privacy-cookies" className="underline underline-offset-4">la politique de confidentialite et cookies</Link>.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}