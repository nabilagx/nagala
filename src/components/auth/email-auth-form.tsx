"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Mode = "login" | "register";

export function EmailAuthForm({ mode, next = "/dashboard" }: { mode: Mode; next?: string }) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    const supabase = createClient();
    const callbackUrl = new URL("/auth/callback", window.location.origin);\n    callbackUrl.searchParams.set("next", next);\n    const emailRedirectTo = callbackUrl.toString();

    if (mode === "register") {
      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo,
          data: { full_name: fullName.trim() },
        },
      });
      if (authError) {
        setError(authError.message);
      } else if (data.session) {
        router.replace(next);
        router.refresh();
      } else {
        setMessage("Pendaftaran berhasil. Buka email kamu dan klik tautan verifikasi dari Supabase sebelum masuk.");
      }
    } else {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) {
        setError(authError.message === "Email not confirmed"
          ? "Email kamu belum diverifikasi. Buka email konfirmasi terlebih dahulu."
          : "Email atau password belum sesuai. Periksa kembali lalu coba lagi.");
      } else if (data.user) {
        router.replace("/dashboard");
        router.refresh();
      }
    }
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="email-auth-form">
      {mode === "register" && (
        <label className="auth-field">
          <span>Nama lengkap</span>
          <input autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} required minLength={2} placeholder="Nama lengkap kamu" />
        </label>
      )}
      <label className="auth-field">
        <span>Email</span>
        <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="nama@email.com" />
      </label>
      <label className="auth-field">
        <span>Password</span>
        <input type="password" autoComplete={mode === "register" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} placeholder="Minimal 6 karakter" />
      </label>
      <button className="button button-primary email-submit" type="submit" disabled={loading}>
        {loading ? "Memproses..." : mode === "register" ? "Buat akun NAGALA" : "Masuk dengan email"}
      </button>
      {error && <p className="auth-error" role="alert">{error}</p>}
      {message && <p className="auth-success" role="status">{message}</p>}
      <p className="auth-switch">
        {mode === "register" ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
        <Link href={`${mode === "register" ? "/login" : "/register"}?next=${encodeURIComponent(next)}`}>{mode === "register" ? "Masuk" : "Daftar sekarang"}</Link>
      </p>
    </form>
  );
}
