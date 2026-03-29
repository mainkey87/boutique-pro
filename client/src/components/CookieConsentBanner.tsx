import { useEffect, useMemo, useState } from "react";
import { Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  COOKIE_CONSENT_UPDATED_EVENT,
  OPEN_COOKIE_PREFERENCES_EVENT,
  getDefaultCookieConsent,
  readCookieConsent,
  saveCookieConsent,
  type CookieConsent,
} from "@/lib/cookie-consent";

export function CookieConsentBanner() {
  const [consent, setConsent] = useState<CookieConsent>(() => readCookieConsent() ?? getDefaultCookieConsent());
  const [hasDecision, setHasDecision] = useState<boolean>(() => Boolean(readCookieConsent()));
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);

  useEffect(() => {
    const handleOpenPreferences = () => setIsPreferencesOpen(true);
    const handleConsentUpdated = (event: Event) => {
      const customEvent = event as CustomEvent<CookieConsent>;
      setConsent(customEvent.detail);
      setHasDecision(true);
    };

    window.addEventListener(OPEN_COOKIE_PREFERENCES_EVENT, handleOpenPreferences);
    window.addEventListener(COOKIE_CONSENT_UPDATED_EVENT, handleConsentUpdated as EventListener);

    return () => {
      window.removeEventListener(OPEN_COOKIE_PREFERENCES_EVENT, handleOpenPreferences);
      window.removeEventListener(COOKIE_CONSENT_UPDATED_EVENT, handleConsentUpdated as EventListener);
    };
  }, []);

  const summary = useMemo(() => {
    if (!hasDecision) {
      return "Nous utilisons un cookie essentiel de session et vous pouvez choisir les cookies de preference, d'analyse et marketing avant leur depot.";
    }

    return consent.preferences || consent.analytics || consent.marketing
      ? "Vos choix de cookies sont enregistres et peuvent etre modifies a tout moment depuis le footer."
      : "Seuls les cookies strictement necessaires restent actifs. Vous pouvez modifier ce choix a tout moment depuis le footer.";
  }, [consent, hasDecision]);

  const saveSelection = () => {
    const saved = saveCookieConsent(consent);
    setConsent(saved);
    setHasDecision(true);
    setIsPreferencesOpen(false);
  };

  const acceptAll = () => {
    const saved = saveCookieConsent({ essential: true, preferences: true, analytics: true, marketing: true });
    setConsent(saved);
    setHasDecision(true);
    setIsPreferencesOpen(false);
  };

  const rejectOptional = () => {
    const saved = saveCookieConsent({ essential: true, preferences: false, analytics: false, marketing: false });
    setConsent(saved);
    setHasDecision(true);
    setIsPreferencesOpen(false);
  };

  return (
    <>
      {!hasDecision && (
        <div className="cookie-banner-fixed">
          <div className="container mx-auto px-6 py-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl space-y-2">
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Cookies et transparence</p>
              <h2 className="font-serif text-2xl">Choisissez clairement ce que vous acceptez</h2>
              <p className="text-sm text-muted-foreground">
                {summary}
              </p>
              <p className="text-xs text-muted-foreground">
                Aucun cookie d'analyse, de personnalisation ou marketing n'est depose avant votre choix explicite.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 lg:min-w-[420px] lg:justify-end">
              <Button variant="outline" className="rounded-none uppercase tracking-widest" onClick={() => setIsPreferencesOpen(true)}>
                Personnaliser
              </Button>
              <Button variant="outline" className="rounded-none uppercase tracking-widest" onClick={rejectOptional}>
                Refuser l'optionnel
              </Button>
              <Button className="rounded-none uppercase tracking-widest" onClick={acceptAll}>
                Tout accepter
              </Button>
            </div>
          </div>
        </div>
      )}

      {isPreferencesOpen && (
        <div className="fixed inset-0 z-[80] bg-black/50 px-4 py-8 backdrop-blur-sm">
          <div className="mx-auto max-w-3xl border border-border bg-background shadow-2xl">
            <div className="border-b border-border px-6 py-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Preferences cookies</p>
                <h2 className="font-serif text-3xl mt-2">Parametres de consentement</h2>
                <p className="text-sm text-muted-foreground mt-2">
                  Les cookies essentiels restent actifs pour la connexion, la securite et le panier. Les autres categories sont optionnelles.
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Votre choix est conserve pendant 6 mois et vous pouvez le modifier a tout moment.
                </p>
              </div>
              <button className="text-sm underline underline-offset-4" onClick={() => setIsPreferencesOpen(false)}>
                Fermer
              </button>
            </div>

            <div className="px-6 py-6 space-y-4">
              <CookieRow
                title="Essentiels"
                description="Toujours actifs. Ils permettent la session client, la connexion securisee, la protection CSRF et l'enregistrement de votre choix de consentement."
                checked
                disabled
                onChange={() => undefined}
              />
              <CookieRow
                title="Preferences"
                description="Conservent des choix de confort comme certains reglages d'interface. Aucun cookie de preference n'est depose sans votre accord."
                checked={consent.preferences}
                onChange={(value) => setConsent((current) => ({ ...current, preferences: value }))}
              />
              <CookieRow
                title="Analyse"
                description="Destines aux mesures d'audience. Ils sont desactives par defaut et ne seront utilises qu'apres activation explicite."
                checked={consent.analytics}
                onChange={(value) => setConsent((current) => ({ ...current, analytics: value }))}
              />
              <CookieRow
                title="Marketing"
                description="Serviraient a la personnalisation publicitaire ou au retargeting. Ils restent desactives par defaut et aucun cookie marketing n'est actuellement depose."
                checked={consent.marketing}
                onChange={(value) => setConsent((current) => ({ ...current, marketing: value }))}
              />
            </div>

            <div className="border-t border-border px-6 py-5 flex flex-col sm:flex-row gap-3 sm:justify-end">
              <Button variant="outline" className="rounded-none uppercase tracking-widest" onClick={rejectOptional}>
                Refuser tout sauf l'essentiel
              </Button>
              <Button variant="outline" className="rounded-none uppercase tracking-widest" onClick={acceptAll}>
                Tout accepter
              </Button>
              <Button className="rounded-none uppercase tracking-widest" onClick={saveSelection}>
                Enregistrer mes choix
              </Button>
            </div>
          </div>
        </div>
      )}

      {hasDecision && !isPreferencesOpen && (
        <button
          type="button"
          onClick={() => setIsPreferencesOpen(true)}
          className="fixed bottom-4 right-4 z-[60] border border-border bg-background px-4 py-3 shadow-lg hover:bg-secondary transition-colors"
          aria-label="Gerer les cookies"
        >
          <span className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-muted-foreground">
            <Settings2 className="h-4 w-4" /> Cookies
          </span>
        </button>
      )}
    </>
  );
}

function CookieRow({
  title,
  description,
  checked,
  disabled = false,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="border border-border/70 p-5 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
      <div className="space-y-2 max-w-2xl">
        <h3 className="font-medium">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <label className="inline-flex items-center gap-3 text-sm">
        <span className="text-muted-foreground">{checked ? "Active" : "Inactive"}</span>
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          disabled={disabled}
          onClick={() => !disabled && onChange(!checked)}
          className={`relative h-7 w-12 border transition-colors ${checked ? "bg-foreground border-foreground" : "bg-secondary border-border"} ${disabled ? "opacity-60" : ""}`}
        >
          <span className={`absolute top-1 h-5 w-5 bg-background transition-transform ${checked ? "translate-x-6" : "translate-x-1"}`} />
        </button>
      </label>
    </div>
  );
}