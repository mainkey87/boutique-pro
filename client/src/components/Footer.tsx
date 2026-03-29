import { Link } from "wouter";
import { Facebook, Instagram, Twitter, Youtube, MapPin, Phone, Mail, ArrowRight, Heart } from "lucide-react";
import { useTranslation } from "react-i18next";
import { openCookiePreferences } from "@/lib/cookie-consent";
import { legalProfile } from "@/lib/legal-profile";

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-[#0a0a0a] text-white">

      {/* ── Bande dorée supérieure ── */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-amber-400 to-transparent" />

      {/* ── Newsletter pleine largeur ── */}
      <div className="border-b border-white/5 py-14">
        <div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-amber-400 mb-2">Restez informé(e)</p>
            <h3 className="font-serif text-2xl md:text-3xl">{t('footer.newsletter')}</h3>
            <p className="text-white/50 text-sm mt-1">{t('footer.newsletterDesc')}</p>
          </div>
          <form className="flex w-full md:w-auto md:min-w-[420px] group">
            <input
              type="email"
              placeholder={t('footer.emailPlaceholder')}
              className="flex-1 bg-white/5 border border-white/10 border-r-0 px-5 py-3.5 text-sm placeholder:text-white/30 outline-none focus:border-amber-400/60 transition-colors"
            />
            <button
              type="submit"
              className="bg-amber-400 text-black px-6 py-3.5 text-xs uppercase tracking-widest font-medium hover:bg-amber-300 transition-colors flex items-center gap-2"
            >
              {t('footer.join')} <ArrowRight className="h-3 w-3" />
            </button>
          </form>
        </div>
      </div>

      {/* ── Contenu principal ── */}
      <div className="container mx-auto px-6 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">

          {/* Colonne marque — large */}
          <div className="md:col-span-4 space-y-6">
            <div>
              <h2 className="font-serif text-3xl tracking-widest text-white">LUXE</h2>
              <div className="mt-2 w-12 h-px bg-amber-400" />
            </div>
            <p className="text-white/50 text-sm leading-relaxed max-w-sm">
              {t('footer.about')}
            </p>

            {/* Contacts */}
            <ul className="space-y-3 text-sm text-white/40">
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                <span>{legalProfile.postalAddress}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-amber-400 shrink-0" />
                <span>{legalProfile.phone}</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-amber-400 shrink-0" />
                <span>{legalProfile.email}</span>
              </li>
            </ul>

            <p className="text-[11px] uppercase tracking-[0.25em] text-amber-300/80">
              {legalProfile.sellerTypeLabel} - {legalProfile.publishingStatus}
            </p>

            {/* Réseaux sociaux */}
            <div className="flex gap-3 pt-2">
              <SocialIcon icon={Instagram} label="Instagram" />
              <SocialIcon icon={Facebook} label="Facebook" />
              <SocialIcon icon={Twitter} label="Twitter" />
              <SocialIcon icon={Youtube} label="YouTube" />
            </div>
          </div>

          {/* Collections */}
          <div className="md:col-span-2">
            <h4 className="text-xs uppercase tracking-[0.2em] text-amber-400 mb-6">Collections</h4>
            <ul className="space-y-3 text-sm">
              {[
                { label: "Femme", href: "/collections/women" },
                { label: "Homme", href: "/collections/men" },
                { label: "Accessoires", href: "/collections/accessories" },
                { label: "Cadeaux", href: "/collections/gifts" },
                { label: "Nouveautés", href: "/collections/new-arrivals" },
              ].map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className="text-white/50 hover:text-amber-400 transition-colors flex items-center gap-2 group">
                    <span className="w-3 h-px bg-white/20 group-hover:bg-amber-400 group-hover:w-5 transition-all duration-300" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Service client */}
          <div className="md:col-span-3">
            <h4 className="text-xs uppercase tracking-[0.2em] text-amber-400 mb-6">{t('footer.clientServices')}</h4>
            <ul className="space-y-3 text-sm">
              {[
                { label: t('footer.contact'), href: "/account" },
                { label: t('footer.shipping'), href: "/legal/terms" },
                { label: t('footer.orderStatus'), href: "/account" },
                { label: t('footer.payment'), href: "/legal/terms" },
                { label: "Retours & Echanges", href: "/legal/refund-policy" },
                { label: "Temoignages clients", href: "/testimonials" },
                { label: "Guide des tailles", href: "/collections/women" },
              ].map(({ label, href }) => (
                <li key={label}>
                  <Link href={href} className="text-white/50 hover:text-amber-400 transition-colors flex items-center gap-2 group">
                    <span className="w-3 h-px bg-white/20 group-hover:bg-amber-400 group-hover:w-5 transition-all duration-300" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* La Maison */}
          <div className="md:col-span-3">
            <h4 className="text-xs uppercase tracking-[0.2em] text-amber-400 mb-6">{t('footer.company')}</h4>
            <ul className="space-y-3 text-sm">
              {[
                { label: t('footer.aboutUs'), href: "/legal/terms" },
                { label: t('footer.careers'), href: "/legal/terms" },
                { label: t('footer.sustainability'), href: "/legal/privacy-cookies" },
                { label: "Nos artisans", href: "/legal/terms" },
                { label: "Presse & Medias", href: "/legal/terms" },
                { label: t('footer.privacy'), href: "/legal/privacy-cookies" },
              ].map(({ label, href }) => (
                <li key={label}>
                  <Link href={href} className="text-white/50 hover:text-amber-400 transition-colors flex items-center gap-2 group">
                    <span className="w-3 h-px bg-white/20 group-hover:bg-amber-400 group-hover:w-5 transition-all duration-300" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Badge paiements */}
            <div className="mt-8">
              <p className="text-xs text-white/30 uppercase tracking-widest mb-3">Paiements sécurisés</p>
              <div className="flex gap-2 flex-wrap">
                {["VISA", "MC", "AMEX", "PayPal"].map((p) => (
                  <span
                    key={p}
                    className="border border-white/10 text-white/40 text-[10px] tracking-widest px-2 py-1"
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Bande dorée inférieure ── */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* ── Bas de footer ── */}
      <div className="container mx-auto px-6 py-6 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-white/30">
        <p>
          &copy; {new Date().getFullYear()} LUXE. {t('footer.rights')}
        </p>

        <p className="flex items-center gap-1.5">
          Fait avec <Heart className="h-3 w-3 text-amber-400 fill-amber-400" /> —
          Développé par{" "}
          <a
            href="https://binary-security.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white/50 hover:text-amber-400 transition-colors underline underline-offset-2"
          >
            binary-security.com
          </a>
        </p>

        <div className="flex gap-6">
          <Link href="/legal/terms" className="hover:text-white transition-colors">{t('footer.terms')}</Link>
          <Link href="/legal/mentions" className="hover:text-white transition-colors">Mentions legales</Link>
          <Link href="/legal/privacy-cookies" className="hover:text-white transition-colors">{t('footer.privacy')}</Link>
          <Link href="/legal/refund-policy" className="hover:text-white transition-colors">Remboursement</Link>
          <button type="button" onClick={openCookiePreferences} className="hover:text-white transition-colors">Cookies</button>
        </div>
      </div>
    </footer>
  );
}

function SocialIcon({ icon: Icon, label }: { icon: any; label: string }) {
  return (
    <a
      href="#"
      aria-label={label}
      className="h-9 w-9 flex items-center justify-center border border-white/10 text-white/40 hover:border-amber-400 hover:text-amber-400 transition-all duration-300"
    >
      <Icon className="h-4 w-4" />
    </a>
  );
}
