import { Link } from "wouter";
import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";
import { useTranslation } from "react-i18next";

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-primary text-primary-foreground pt-20 pb-10">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="space-y-6">
            <h3 className="font-serif text-2xl tracking-widest">LUXE</h3>
            <p className="text-primary-foreground/60 text-sm leading-relaxed max-w-xs">
              {t('footer.about')}
            </p>
            <div className="flex space-x-4">
              <SocialIcon icon={Instagram} />
              <SocialIcon icon={Facebook} />
              <SocialIcon icon={Twitter} />
              <SocialIcon icon={Youtube} />
            </div>
          </div>

          <div>
            <h4 className="font-serif text-lg mb-6">{t('footer.clientServices')}</h4>
            <ul className="space-y-4 text-sm text-primary-foreground/60">
              <li><a href="#" className="hover:text-white transition-colors">{t('footer.contact')}</a></li>
              <li><a href="#" className="hover:text-white transition-colors">{t('footer.shipping')}</a></li>
              <li><a href="#" className="hover:text-white transition-colors">{t('footer.orderStatus')}</a></li>
              <li><a href="#" className="hover:text-white transition-colors">{t('footer.payment')}</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-lg mb-6">{t('footer.company')}</h4>
            <ul className="space-y-4 text-sm text-primary-foreground/60">
              <li><a href="#" className="hover:text-white transition-colors">{t('footer.aboutUs')}</a></li>
              <li><a href="#" className="hover:text-white transition-colors">{t('footer.careers')}</a></li>
              <li><a href="#" className="hover:text-white transition-colors">{t('footer.sustainability')}</a></li>
              <li><a href="#" className="hover:text-white transition-colors">{t('footer.privacy')}</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-lg mb-6">{t('footer.newsletter')}</h4>
            <p className="text-sm text-primary-foreground/60 mb-4">
              {t('footer.newsletterDesc')}
            </p>
            <form className="flex border-b border-primary-foreground/20 pb-2">
              <input 
                type="email" 
                placeholder={t('footer.emailPlaceholder')}
                className="bg-transparent border-none outline-none text-sm w-full placeholder:text-primary-foreground/40"
              />
              <button type="submit" className="text-sm uppercase tracking-widest hover:text-accent transition-colors">
                {t('footer.join')}
              </button>
            </form>
          </div>
        </div>

        <div className="border-t border-primary-foreground/10 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-primary-foreground/40">
          <p>&copy; {new Date().getFullYear()} LUXE Paris. {t('footer.rights')}</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-white transition-colors">{t('footer.terms')}</a>
            <a href="#" className="hover:text-white transition-colors">{t('footer.privacy')}</a>
            <a href="#" className="hover:text-white transition-colors">{t('footer.accessibility')}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function SocialIcon({ icon: Icon }: { icon: any }) {
  return (
    <a href="#" className="p-2 bg-white/5 rounded-full hover:bg-white/20 transition-colors">
      <Icon className="h-4 w-4" />
    </a>
  );
}
