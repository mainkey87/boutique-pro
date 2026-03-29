import { useState, type FormEvent } from "react";
import { useLocation, useParams } from "wouter";
import { Loader2, LockKeyhole } from "lucide-react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

export default function ResetPassword() {
  const { token } = useParams<{ token: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { resetPassword, isResettingPassword } = useAuth();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isComplete, setIsComplete] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (password !== confirmPassword) {
      toast({
        variant: "destructive",
        title: "Confirmation differente",
        description: "Les deux mots de passe doivent etre identiques.",
      });
      return;
    }

    try {
      await resetPassword({ token, password });
      setIsComplete(true);
      toast({
        title: "Mot de passe mis a jour",
        description: "Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Reinitialisation impossible",
        description: error instanceof Error ? error.message : "Une erreur est survenue.",
      });
    }
  };

  if (!token || token.length < 32) {
    return (
      <div className="min-h-screen flex flex-col bg-secondary/20">
        <Navigation />
        <main className="flex-1 pt-28 pb-16 flex items-center justify-center px-6">
          <div className="w-full max-w-xl bg-background border border-border/50 p-10 text-center space-y-4">
            <h1 className="font-serif text-4xl">Lien invalide</h1>
            <p className="text-muted-foreground">Le jeton de reinitialisation est absent ou incorrect.</p>
            <Button className="uppercase tracking-widest rounded-none" onClick={() => setLocation("/account")}>Retour au compte</Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-secondary/20">
      <Navigation />

      <main className="flex-1 pt-28 pb-16 flex items-center justify-center px-6">
        <div className="w-full max-w-xl bg-background border border-border/50 p-8 md:p-10 space-y-6">
          <div className="space-y-3 text-center">
            <div className="mx-auto h-14 w-14 rounded-full border border-border/60 flex items-center justify-center">
              <LockKeyhole className="h-6 w-6" />
            </div>
            <h1 className="font-serif text-4xl">Nouveau mot de passe</h1>
            <p className="text-muted-foreground">Choisissez un nouveau mot de passe pour reactiver votre acces client.</p>
          </div>

          {isComplete ? (
            <div className="space-y-4 text-center border border-border/60 bg-secondary/20 p-6">
              <p className="font-medium">Votre mot de passe a ete reinitialise.</p>
              <Button className="uppercase tracking-widest rounded-none" onClick={() => setLocation("/account")}>Aller a la connexion</Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="space-y-2 text-sm block">
                <span className="text-muted-foreground">Nouveau mot de passe</span>
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full border border-border bg-background px-4 py-3"
                  minLength={8}
                  required
                />
              </label>

              <label className="space-y-2 text-sm block">
                <span className="text-muted-foreground">Confirmer le mot de passe</span>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="w-full border border-border bg-background px-4 py-3"
                  minLength={8}
                  required
                />
              </label>

              <Button type="submit" className="w-full uppercase tracking-widest rounded-none" disabled={isResettingPassword}>
                {isResettingPassword ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Mise a jour...</> : "Mettre a jour le mot de passe"}
              </Button>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}