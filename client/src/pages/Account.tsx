import { useAuth } from "@/hooks/use-auth";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Loader2, LogOut, Package, User as UserIcon } from "lucide-react";
import { Redirect } from "wouter";

export default function Account() {
  const { user, isLoading, logout } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/" />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-secondary/20">
      <Navigation />
      
      <main className="flex-1 pt-32 pb-16">
        <div className="container mx-auto px-6 max-w-4xl">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            
            {/* Sidebar */}
            <div className="w-full md:w-64 bg-background p-6 shadow-sm border border-border/50 sticky top-32">
              <div className="flex items-center space-x-4 mb-8">
                <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center text-xl font-serif">
                  {user.firstName?.[0] || "U"}
                </div>
                <div>
                  <h3 className="font-medium">{user.firstName} {user.lastName}</h3>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
              </div>
              
              <nav className="space-y-2">
                <button className="w-full flex items-center gap-3 px-4 py-3 bg-secondary/50 text-sm font-medium">
                  <UserIcon className="h-4 w-4" /> Profile
                </button>
                <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-secondary/50 transition-colors text-sm font-medium text-muted-foreground">
                  <Package className="h-4 w-4" /> Orders
                </button>
              </nav>

              <div className="mt-8 pt-8 border-t">
                <Button 
                  variant="outline" 
                  className="w-full justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/5 border-destructive/20"
                  onClick={() => logout()}
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </Button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 space-y-8">
              <div className="bg-background p-8 shadow-sm border border-border/50">
                <h2 className="font-serif text-2xl mb-6">My Profile</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs uppercase tracking-widest text-muted-foreground">First Name</label>
                    <div className="p-3 bg-secondary/30 text-sm">{user.firstName || "-"}</div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs uppercase tracking-widest text-muted-foreground">Last Name</label>
                    <div className="p-3 bg-secondary/30 text-sm">{user.lastName || "-"}</div>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-xs uppercase tracking-widest text-muted-foreground">Email Address</label>
                    <div className="p-3 bg-secondary/30 text-sm">{user.email}</div>
                  </div>
                </div>
              </div>

              <div className="bg-background p-8 shadow-sm border border-border/50">
                <h2 className="font-serif text-2xl mb-6">Recent Orders</h2>
                <div className="text-center py-12 text-muted-foreground">
                  <Package className="h-12 w-12 mx-auto mb-4 opacity-20" />
                  <p>You haven't placed any orders yet.</p>
                  <Button variant="link" className="mt-2 text-primary">Start Shopping</Button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
