import { motion } from "framer-motion";
import { Link } from "wouter";
import { MessageSquareQuote, ShieldCheck, Star } from "lucide-react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useTestimonials } from "@/hooks/use-testimonials";

function renderStars(rating: number) {
  return Array.from({ length: 5 }, (_, index) => (
    <Star key={index} className={`h-4 w-4 ${index < rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`} />
  ));
}

export default function Testimonials() {
  const { data: testimonials = [], isLoading } = useTestimonials();

  const averageRating = testimonials.length
    ? testimonials.reduce((sum, testimonial) => sum + testimonial.rating, 0) / testimonials.length
    : 0;

  return (
    <div className="min-h-screen flex flex-col bg-secondary/20">
      <Navigation />

      <main className="flex-1 pt-28 pb-16">
        <section className="container mx-auto px-6 max-w-6xl space-y-12">
          <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-8 items-stretch">
            <div className="bg-background border border-border/60 p-8 md:p-12 space-y-6 shadow-sm">
              <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">Temoignages verifies</p>
              <h1 className="font-serif text-5xl leading-tight">Ce que les clients pensent du service</h1>
              <p className="text-muted-foreground max-w-2xl">
                Cette page rassemble les retours publies par des clients ayant au moins une commande enregistree. Ils peuvent partager la qualite du service, les points forts, mais aussi les desagrements rencontres.
              </p>
              <div className="flex flex-wrap gap-4 pt-4">
                <div className="border border-border/60 px-5 py-4 min-w-[180px]">
                  <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Note moyenne</p>
                  <p className="font-serif text-4xl mt-2">{averageRating ? averageRating.toFixed(1) : "-"}</p>
                </div>
                <div className="border border-border/60 px-5 py-4 min-w-[180px]">
                  <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Avis publies</p>
                  <p className="font-serif text-4xl mt-2">{testimonials.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-[#111111] text-white p-8 md:p-10 space-y-6 border border-black/20 shadow-sm">
              <div className="h-px w-16 bg-amber-400" />
              <h2 className="font-serif text-3xl">Publication apres commande</h2>
              <div className="space-y-4 text-white/70 text-sm leading-relaxed">
                <p>Seuls les utilisateurs avec une commande payee peuvent deposer un avis.</p>
                <p>Le formulaire permet de noter le service, recommander ou non la boutique, et de documenter clairement les desagrements eventuels.</p>
                <p>Le but est d'etre utile, credible et transparent pour les futurs clients.</p>
              </div>
              <Link href="/account">
                <Button className="rounded-none uppercase tracking-widest">Laisser un avis depuis mon compte</Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="bg-background border border-border/60 p-8 min-h-[260px] animate-pulse" />
              ))
            ) : testimonials.length === 0 ? (
              <div className="col-span-full bg-background border border-border/60 p-10 text-center space-y-4">
                <MessageSquareQuote className="h-10 w-10 mx-auto text-muted-foreground/40" />
                <h2 className="font-serif text-3xl">Aucun avis publie pour le moment</h2>
                <p className="text-muted-foreground">Les premiers temoignages apparaitront ici apres les premieres commandes et les premiers retours clients.</p>
              </div>
            ) : (
              testimonials.map((testimonial, index) => (
                <motion.article
                  key={testimonial.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-background border border-border/60 p-7 space-y-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">{testimonial.displayName}</p>
                      <h3 className="font-serif text-2xl mt-2">{testimonial.title}</h3>
                    </div>
                    {testimonial.verifiedPurchase && (
                      <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-green-700">
                        <ShieldCheck className="h-4 w-4" /> Verifie
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    {renderStars(testimonial.rating)}
                  </div>

                  <p className="text-muted-foreground leading-relaxed">{testimonial.comment}</p>

                  {testimonial.serviceComment && (
                    <div className="border-t border-border pt-4">
                      <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground mb-2">Service apprecie</p>
                      <p className="text-sm text-muted-foreground leading-relaxed">{testimonial.serviceComment}</p>
                    </div>
                  )}

                  {testimonial.inconvenienceComment && (
                    <div className="border-t border-border pt-4">
                      <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground mb-2">Desagrements signales</p>
                      <p className="text-sm text-muted-foreground leading-relaxed">{testimonial.inconvenienceComment}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-border pt-4 text-sm text-muted-foreground">
                    <span>{testimonial.recommend ? "Recommande la boutique" : "Ne recommande pas pour l'instant"}</span>
                    <span>{testimonial.createdAt ? testimonial.createdAt.toLocaleDateString("fr-FR") : "Date indisponible"}</span>
                  </div>
                </motion.article>
              ))
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}