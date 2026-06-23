import { LoginForm } from "@/components/admin/login-form";

export default function LoginPage() {
  return (
    <div className="min-h-screen luxury-gradient flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-serif text-foreground mb-2">Lumière</h1>
          <p className="text-sm tracking-widest uppercase text-gold font-body">
            Admin Portal
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}