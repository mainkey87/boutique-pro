import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useCustomerProfile } from "@/hooks/use-customer-profile";
import { useOrders } from "@/hooks/use-orders";
import { useCreateTestimonial } from "@/hooks/use-testimonials";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useCurrencyStore } from "@/hooks/use-currency";
import { Loader2, LogOut, MessageSquareQuote, Package, User as UserIcon, ShieldCheck, Star } from "lucide-react";

type AuthMode = "login" | "register";

export default function Account() {
  const {
    user,
    isLoading,
    login,
    register,
    loginWithGoogle,
    logout,
    requestPasswordReset,
    isRequestingPasswordReset,
    isLoggingOut,
    isLoggingIn,
    isRegistering,
  } = useAuth();
  const { data: customerProfile, saveCustomerProfile, isSaving, isComplete: hasShippingProfile } = useCustomerProfile(!!user);
  const { data: orders = [], isLoading: ordersLoading } = useOrders(!!user);
  const { mutateAsync: createTestimonial, isPending: isSubmittingTestimonial } = useCreateTestimonial();
  const { format } = useCurrencyStore();
  const { toast } = useToast();
  const [mode, setMode] = useState<AuthMode>("login");
  const [form, setForm] = useState({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
  });
  const [shippingForm, setShippingForm] = useState({
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    postalCode: "",
    country: "France",
  });
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState("");
  const [resetUrl, setResetUrl] = useState<string | null>(null);
  const [testimonialForm, setTestimonialForm] = useState({
    orderId: "",
    displayName: "",
    rating: 5,
    title: "",
    comment: "",
    serviceComment: "",
    inconvenienceComment: "",
    recommend: true,
  });

  const isSubmitting = isLoggingIn || isRegistering;
  const paidOrders = useMemo(() => orders.filter((order) => order.status === "paid"), [orders]);

  const orderCountLabel = useMemo(() => {
    if (!orders.length) {
      return "Aucune commande pour le moment.";
    }
    return `${orders.length} commande${orders.length > 1 ? "s" : ""} enregistree${orders.length > 1 ? "s" : ""}.`;
  }, [orders.length]);

  const defaultDisplayName = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Client verifie";

  const handleChange = (field: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleShippingChange = (field: keyof typeof shippingForm, value: string) => {
    setShippingForm((current) => ({ ...current, [field]: value }));
  };

  const handleTestimonialChange = (field: keyof typeof testimonialForm, value: string | number | boolean) => {
    setTestimonialForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    try {
      if (mode === "login") {
        await login({ email: form.email, password: form.password });
        toast({ title: "Connexion reussie", description: "Votre session client est active." });
      } else {
        await register({
          email: form.email,
          password: form.password,
          firstName: form.firstName,
          lastName: form.lastName,
        });
        toast({ title: "Compte cree", description: "Votre espace client est pret pour payer en toute securite." });
      }

      setForm({ email: "", password: "", firstName: "", lastName: "" });
      setResetUrl(null);
    } catch (error) {
      toast({
        variant: "destructive",
        title: mode === "login" ? "Connexion impossible" : "Inscription impossible",
        description: error instanceof Error ? error.message : "Une erreur est survenue.",
      });
    }
  };

  const handleForgotPassword = async (event: FormEvent) => {
    event.preventDefault();

    try {
      const response = await requestPasswordReset({ email: forgotPasswordEmail.trim() });
      setResetUrl(response.resetUrl ?? null);
      toast({
        title: "Reinitialisation preparee",
        description: response.resetUrl
          ? "Un lien local de reinitialisation est disponible ci-dessous pour cet environnement."
          : "Si un compte existe pour cet email, un message de reinitialisation a ete envoye.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Impossible de preparer le lien",
        description: error instanceof Error ? error.message : "Une erreur est survenue.",
      });
    }
  };

  useEffect(() => {
    if (!customerProfile) {
      return;
    }

    setShippingForm({
      phone: customerProfile.phone ?? "",
      addressLine1: customerProfile.addressLine1 ?? "",
      addressLine2: customerProfile.addressLine2 ?? "",
      city: customerProfile.city ?? "",
      postalCode: customerProfile.postalCode ?? "",
      country: customerProfile.country ?? "France",
    });
  }, [customerProfile]);

  const handleSaveShipping = async (event: FormEvent) => {
    event.preventDefault();

    try {
      await saveCustomerProfile(shippingForm);
      toast({
        title: "Livraison enregistree",
        description: "Votre adresse et votre telephone seront utilises pour la commande.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Impossible d'enregistrer la livraison",
        description: error instanceof Error ? error.message : "Une erreur est survenue.",
      });
    }
  };

  const handleSubmitTestimonial = async (event: FormEvent) => {
    event.preventDefault();

    try {
      await createTestimonial({
        orderId: testimonialForm.orderId ? Number(testimonialForm.orderId) : undefined,
        displayName: testimonialForm.displayName || defaultDisplayName,
        rating: Number(testimonialForm.rating),
        title: testimonialForm.title,
        comment: testimonialForm.comment,
        serviceComment: testimonialForm.serviceComment,
        inconvenienceComment: testimonialForm.inconvenienceComment,
        recommend: testimonialForm.recommend,
      });

      setTestimonialForm({
        orderId: paidOrders[0]?.id ? String(paidOrders[0].id) : "",
        displayName: defaultDisplayName,
        rating: 5,
        title: "",
        comment: "",
        serviceComment: "",
        inconvenienceComment: "",
        recommend: true,
      });

      toast({
        title: "Avis publie",
        description: "Votre temoignage client est maintenant visible sur la page dediee.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Impossible de publier l'avis",
        description: error instanceof Error ? error.message : "Une erreur est survenue.",
      });
    }
  };

  useEffect(() => {
    if (!user) {
      return;
    }

    setTestimonialForm((current) => ({
      ...current,
      orderId: current.orderId || (paidOrders[0]?.id ? String(paidOrders[0].id) : ""),
      displayName: current.displayName || defaultDisplayName,
    }));
  }, [defaultDisplayName, paidOrders, user]);

  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-secondary/20">
        <Navigation />

        <main className="flex-1 pt-28 pb-16">
          <div className="container mx-auto px-6 max-w-5xl grid gap-10 lg:grid-cols-[1.1fr_0.9fr] items-start">
            <section className="bg-background border border-border/50 p-8 md:p-10 space-y-6">
              <div className="space-y-3">
                <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Compte client requis</p>
                <h1 className="font-serif text-4xl md:text-5xl leading-tight">Inscription simple avant paiement securise</h1>
                <p className="text-muted-foreground max-w-xl">
                  Pour proteger les commandes, suivre les paiements Stripe et centraliser les clients dans Neon,
                  chaque acheteur doit disposer d'un compte.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="border border-border/60 p-5 space-y-2">
                  <ShieldCheck className="h-5 w-5" />
                  <h2 className="font-medium">Paiement protege</h2>
                  <p className="text-sm text-muted-foreground">La session de paiement Stripe est reliee a un utilisateur authentifie.</p>
                </div>
                <div className="border border-border/60 p-5 space-y-2">
                  <UserIcon className="h-5 w-5" />
                  <h2 className="font-medium">Profil client</h2>
                  <p className="text-sm text-muted-foreground">Les informations client et les futures commandes sont rattachees au compte.</p>
                </div>
                <div className="border border-border/60 p-5 space-y-2">
                  <Package className="h-5 w-5" />
                  <h2 className="font-medium">Suivi des commandes</h2>
                  <p className="text-sm text-muted-foreground">Chaque tentative de paiement cree un enregistrement exploitable en back office.</p>
                </div>
              </div>
            </section>

            <section className="bg-background border border-border/50 p-8 md:p-10 space-y-6">
              <div className="flex gap-2 border border-border/60 p-1 w-fit">
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className={`px-4 py-2 text-sm uppercase tracking-widest ${mode === "login" ? "bg-foreground text-background" : "text-muted-foreground"}`}
                >
                  Connexion
                </button>
                <button
                  type="button"
                  onClick={() => setMode("register")}
                  className={`px-4 py-2 text-sm uppercase tracking-widest ${mode === "register" ? "bg-foreground text-background" : "text-muted-foreground"}`}
                >
                  Inscription
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === "register" && (
                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="space-y-2 text-sm">
                      <span className="text-muted-foreground">Prenom</span>
                      <input
                        value={form.firstName}
                        onChange={(event) => handleChange("firstName", event.target.value)}
                        className="w-full border border-border bg-background px-4 py-3"
                        required
                      />
                    </label>
                    <label className="space-y-2 text-sm">
                      <span className="text-muted-foreground">Nom</span>
                      <input
                        value={form.lastName}
                        onChange={(event) => handleChange("lastName", event.target.value)}
                        className="w-full border border-border bg-background px-4 py-3"
                        required
                      />
                    </label>
                  </div>
                )}

                <label className="space-y-2 text-sm block">
                  <span className="text-muted-foreground">Email</span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) => handleChange("email", event.target.value)}
                    className="w-full border border-border bg-background px-4 py-3"
                    required
                  />
                </label>

                <label className="space-y-2 text-sm block">
                  <span className="text-muted-foreground">Mot de passe</span>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(event) => handleChange("password", event.target.value)}
                    className="w-full border border-border bg-background px-4 py-3"
                    minLength={8}
                    required
                  />
                </label>

                <Button type="submit" className="w-full uppercase tracking-widest rounded-none" disabled={isSubmitting}>
                  {isSubmitting ? "Traitement..." : mode === "login" ? "Se connecter" : "Creer mon compte"}
                </Button>
              </form>

              <form onSubmit={handleForgotPassword} className="space-y-3 border-t border-border/60 pt-5">
                <div className="space-y-1">
                  <p className="text-sm font-medium">Mot de passe oublie ?</p>
                  <p className="text-xs text-muted-foreground">Saisissez votre email pour recevoir un message de reinitialisation.</p>
                </div>

                <label className="space-y-2 text-sm block">
                  <span className="text-muted-foreground">Email de reinitialisation</span>
                  <input
                    type="email"
                    value={forgotPasswordEmail}
                    onChange={(event) => setForgotPasswordEmail(event.target.value)}
                    className="w-full border border-border bg-background px-4 py-3"
                    required
                  />
                </label>

                <Button type="submit" variant="outline" className="w-full uppercase tracking-widest rounded-none" disabled={isRequestingPasswordReset}>
                  {isRequestingPasswordReset ? "Envoi..." : "Envoyer un email de reinitialisation"}
                </Button>

                {resetUrl && (
                  <div className="border border-border/60 bg-secondary/20 p-4 text-sm space-y-2">
                    <p className="font-medium">Lien local de reinitialisation</p>
                    <a href={resetUrl} className="break-all text-primary underline underline-offset-4">
                      {resetUrl}
                    </a>
                  </div>
                )}
              </form>

              <div className="space-y-4 pt-2 border-t border-border/60">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full uppercase tracking-widest rounded-none"
                  onClick={() => loginWithGoogle("/account")}
                >
                  Continuer avec Google
                </Button>
                <p className="text-xs text-muted-foreground">
                  En poursuivant, vous acceptez de creer un compte client necessaire pour commander et suivre vos paiements.
                </p>
                <Link href="/" className="text-sm text-primary underline underline-offset-4">
                  Retour a la boutique
                </Link>
              </div>
            </section>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-secondary/20">
      <Navigation />

      <main className="flex-1 pt-32 pb-16">
        <div className="container mx-auto px-6 max-w-5xl">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="w-full md:w-72 bg-background p-6 shadow-sm border border-border/50 sticky top-32">
              <div className="flex items-center space-x-4 mb-8">
                <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center text-xl font-serif">
                  {user.firstName?.[0] || user.email?.[0] || "U"}
                </div>
                <div>
                  <h3 className="font-medium">{user.firstName} {user.lastName}</h3>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                  <p className="text-[11px] uppercase tracking-widest text-muted-foreground mt-1">{user.authProvider}</p>
                </div>
              </div>

              <div className="space-y-4 text-sm text-muted-foreground">
                <p>Compte client actif pour paiement securise.</p>
                <p>{orderCountLabel}</p>
                <p>{hasShippingProfile ? "Profil livraison complet." : "Adresse de livraison encore incomplete."}</p>
              </div>

              <div className="mt-8 pt-8 border-t">
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/5 border-destructive/20"
                  onClick={() => logout()}
                  disabled={isLoggingOut}
                >
                  <LogOut className="h-4 w-4" /> Se deconnecter
                </Button>
              </div>
            </div>

            <div className="flex-1 space-y-8">
              <div className="bg-background p-8 shadow-sm border border-border/50">
                <h2 className="font-serif text-2xl mb-6">Profil client</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs uppercase tracking-widest text-muted-foreground">Prenom</label>
                    <div className="p-3 bg-secondary/30 text-sm">{user.firstName || "-"}</div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs uppercase tracking-widest text-muted-foreground">Nom</label>
                    <div className="p-3 bg-secondary/30 text-sm">{user.lastName || "-"}</div>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-xs uppercase tracking-widest text-muted-foreground">Email</label>
                    <div className="p-3 bg-secondary/30 text-sm">{user.email}</div>
                  </div>
                </div>
              </div>

              <div className="bg-background p-8 shadow-sm border border-border/50">
                <div className="flex items-start justify-between gap-4 mb-6">
                  <div>
                    <h2 className="font-serif text-2xl">Livraison</h2>
                    <p className="text-sm text-muted-foreground mt-1">Telephone et adresse sont obligatoires avant le paiement Stripe.</p>
                  </div>
                  <span className={`text-xs uppercase tracking-[0.25em] ${hasShippingProfile ? "text-green-600" : "text-amber-600"}`}>
                    {hasShippingProfile ? "Complet" : "A completer"}
                  </span>
                </div>

                <form onSubmit={handleSaveShipping} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <label className="space-y-2">
                    <span className="text-xs uppercase tracking-widest text-muted-foreground">Telephone</span>
                    <input
                      value={shippingForm.phone}
                      onChange={(event) => handleShippingChange("phone", event.target.value)}
                      className="w-full border border-border bg-background px-4 py-3 text-sm"
                      required
                    />
                  </label>

                  <label className="space-y-2">
                    <span className="text-xs uppercase tracking-widest text-muted-foreground">Pays</span>
                    <input
                      value={shippingForm.country}
                      onChange={(event) => handleShippingChange("country", event.target.value)}
                      className="w-full border border-border bg-background px-4 py-3 text-sm"
                      required
                    />
                  </label>

                  <label className="space-y-2 md:col-span-2">
                    <span className="text-xs uppercase tracking-widest text-muted-foreground">Adresse</span>
                    <input
                      value={shippingForm.addressLine1}
                      onChange={(event) => handleShippingChange("addressLine1", event.target.value)}
                      className="w-full border border-border bg-background px-4 py-3 text-sm"
                      required
                    />
                  </label>

                  <label className="space-y-2 md:col-span-2">
                    <span className="text-xs uppercase tracking-widest text-muted-foreground">Complement d'adresse</span>
                    <input
                      value={shippingForm.addressLine2}
                      onChange={(event) => handleShippingChange("addressLine2", event.target.value)}
                      className="w-full border border-border bg-background px-4 py-3 text-sm"
                    />
                  </label>

                  <label className="space-y-2">
                    <span className="text-xs uppercase tracking-widest text-muted-foreground">Ville</span>
                    <input
                      value={shippingForm.city}
                      onChange={(event) => handleShippingChange("city", event.target.value)}
                      className="w-full border border-border bg-background px-4 py-3 text-sm"
                      required
                    />
                  </label>

                  <label className="space-y-2">
                    <span className="text-xs uppercase tracking-widest text-muted-foreground">Code postal</span>
                    <input
                      value={shippingForm.postalCode}
                      onChange={(event) => handleShippingChange("postalCode", event.target.value)}
                      className="w-full border border-border bg-background px-4 py-3 text-sm"
                      required
                    />
                  </label>

                  <div className="md:col-span-2 flex justify-end">
                    <Button type="submit" className="uppercase tracking-widest rounded-none" disabled={isSaving}>
                      {isSaving ? "Enregistrement..." : "Enregistrer la livraison"}
                    </Button>
                  </div>
                </form>
              </div>

              <div className="bg-background p-8 shadow-sm border border-border/50">
                <h2 className="font-serif text-2xl mb-6">Commandes</h2>

                {ordersLoading ? (
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" /> Chargement des commandes...
                  </div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Package className="h-12 w-12 mx-auto mb-4 opacity-20" />
                    <p>Aucune commande enregistree pour le moment.</p>
                    <Link href="/collections/all" className="inline-block mt-3 text-primary underline underline-offset-4">
                      Commencer vos achats
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {orders.map((order) => (
                      <article key={order.id} className="border border-border/60 p-5 space-y-4">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                          <div>
                            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Commande #{order.id}</p>
                            <h3 className="font-medium mt-1">{order.status.replaceAll("_", " ")}</h3>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Total promo: <span className="text-foreground font-medium">{format(order.total)}</span>
                          </div>
                        </div>

                        <div className="grid gap-4">
                          {order.items.map((item) => (
                            <div key={item.id} className="flex items-center gap-4 border-t border-border/40 pt-4 first:border-t-0 first:pt-0">
                              <img src={item.image} alt={item.productName} className="h-20 w-16 object-cover bg-secondary" />
                              <div className="flex-1">
                                <h4 className="font-medium">{item.productName}</h4>
                                <p className="text-sm text-muted-foreground">Quantite: {item.quantity}</p>
                              </div>
                              <div className="text-right text-sm">
                                <div className="text-muted-foreground line-through">{format(item.originalUnitPrice)}</div>
                                <div className="font-medium">{format(item.discountedUnitPrice)}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-background p-8 shadow-sm border border-border/50">
                <div className="flex items-start justify-between gap-4 mb-6">
                  <div>
                    <h2 className="font-serif text-2xl">Temoignage client</h2>
                    <p className="text-sm text-muted-foreground mt-1">Apres paiement confirme, vous pouvez partager la qualite du service et signaler les desagrements rencontres.</p>
                  </div>
                  <Link href="/testimonials" className="text-sm underline underline-offset-4">Voir la page publique</Link>
                </div>

                {paidOrders.length === 0 ? (
                  <div className="border border-border/60 bg-secondary/20 p-6 text-sm text-muted-foreground space-y-3">
                    <MessageSquareQuote className="h-5 w-5" />
                    <p>Un avis est disponible apres au moins une commande avec paiement confirme.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitTestimonial} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <label className="space-y-2">
                      <span className="text-xs uppercase tracking-widest text-muted-foreground">Commande associee</span>
                      <select
                        value={testimonialForm.orderId}
                        onChange={(event) => handleTestimonialChange("orderId", event.target.value)}
                        className="w-full border border-border bg-background px-4 py-3 text-sm"
                      >
                        {paidOrders.map((order) => (
                          <option key={order.id} value={order.id}>Commande #{order.id}</option>
                        ))}
                      </select>
                    </label>

                    <label className="space-y-2">
                      <span className="text-xs uppercase tracking-widest text-muted-foreground">Nom affiche</span>
                      <input
                        value={testimonialForm.displayName}
                        onChange={(event) => handleTestimonialChange("displayName", event.target.value)}
                        className="w-full border border-border bg-background px-4 py-3 text-sm"
                        required
                      />
                    </label>

                    <label className="space-y-2">
                      <span className="text-xs uppercase tracking-widest text-muted-foreground">Note</span>
                      <div className="flex gap-2 pt-2">
                        {Array.from({ length: 5 }, (_, index) => {
                          const value = index + 1;
                          return (
                            <button
                              key={value}
                              type="button"
                              onClick={() => handleTestimonialChange("rating", value)}
                              className="p-1"
                            >
                              <Star className={`h-5 w-5 ${value <= Number(testimonialForm.rating) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`} />
                            </button>
                          );
                        })}
                      </div>
                    </label>

                    <label className="space-y-2 flex items-end">
                      <span className="inline-flex items-center gap-3 text-sm">
                        <input
                          type="checkbox"
                          checked={testimonialForm.recommend}
                          onChange={(event) => handleTestimonialChange("recommend", event.target.checked)}
                        />
                        Je recommande cette boutique
                      </span>
                    </label>

                    <label className="space-y-2 md:col-span-2">
                      <span className="text-xs uppercase tracking-widest text-muted-foreground">Titre de l'avis</span>
                      <input
                        value={testimonialForm.title}
                        onChange={(event) => handleTestimonialChange("title", event.target.value)}
                        className="w-full border border-border bg-background px-4 py-3 text-sm"
                        required
                      />
                    </label>

                    <label className="space-y-2 md:col-span-2">
                      <span className="text-xs uppercase tracking-widest text-muted-foreground">Avis general</span>
                      <textarea
                        value={testimonialForm.comment}
                        onChange={(event) => handleTestimonialChange("comment", event.target.value)}
                        className="min-h-32 w-full border border-border bg-background px-4 py-3 text-sm"
                        required
                      />
                    </label>

                    <label className="space-y-2">
                      <span className="text-xs uppercase tracking-widest text-muted-foreground">Service apprecie</span>
                      <textarea
                        value={testimonialForm.serviceComment}
                        onChange={(event) => handleTestimonialChange("serviceComment", event.target.value)}
                        className="min-h-28 w-full border border-border bg-background px-4 py-3 text-sm"
                      />
                    </label>

                    <label className="space-y-2">
                      <span className="text-xs uppercase tracking-widest text-muted-foreground">Desagrements rencontres</span>
                      <textarea
                        value={testimonialForm.inconvenienceComment}
                        onChange={(event) => handleTestimonialChange("inconvenienceComment", event.target.value)}
                        className="min-h-28 w-full border border-border bg-background px-4 py-3 text-sm"
                      />
                    </label>

                    <div className="md:col-span-2 flex justify-end">
                      <Button type="submit" className="uppercase tracking-widest rounded-none" disabled={isSubmittingTestimonial}>
                        {isSubmittingTestimonial ? "Publication..." : "Publier mon temoignage"}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
