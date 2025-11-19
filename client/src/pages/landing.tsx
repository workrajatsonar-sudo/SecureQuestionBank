import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, Search, Download, FolderTree } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-semibold">Question Bank</h1>
          </div>
          <Button onClick={() => window.location.href = "/api/login"} data-testid="button-login">
            Log In
          </Button>
        </div>
      </header>

      <main>
        <section className="px-6 py-20 lg:py-32">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              Your Complete Question Paper Repository
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Organize, search, and access question papers across multiple classes, subjects, and mediums. 
              A professional solution for educational institutions and learners.
            </p>
            <Button
              size="lg"
              onClick={() => window.location.href = "/api/login"}
              data-testid="button-get-started"
            >
              Get Started
            </Button>
          </div>
        </section>

        <section className="px-6 py-16 bg-card">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center mb-4">
                    <FolderTree className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Organized Structure</h3>
                  <p className="text-sm text-muted-foreground">
                    Categorize by class, subject, medium, and chapter for easy navigation
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center mb-4">
                    <Search className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Advanced Search</h3>
                  <p className="text-sm text-muted-foreground">
                    Multi-level filtering and keyword search to find papers instantly
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center mb-4">
                    <Download className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Secure Downloads</h3>
                  <p className="text-sm text-muted-foreground">
                    Preview and download question papers with access controls
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center mb-4">
                    <BookOpen className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Admin Control</h3>
                  <p className="text-sm text-muted-foreground">
                    Complete management of papers, categories, and user access
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="px-6 py-20">
          <div className="max-w-4xl mx-auto text-center">
            <h3 className="text-3xl font-bold mb-4">Ready to get organized?</h3>
            <p className="text-muted-foreground mb-8">
              Join thousands of educators and students managing their question papers efficiently
            </p>
            <Button size="lg" onClick={() => window.location.href = "/api/login"} data-testid="button-login-footer">
              Log In to Continue
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="max-w-7xl mx-auto px-6 text-center text-sm text-muted-foreground">
          <p>© 2024 Question Bank. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
