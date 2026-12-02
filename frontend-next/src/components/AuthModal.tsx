"use client";

import { useEffect, useRef, useState } from "react";
import { apiFetch, errorMessage } from "@/lib/api";
import type { Reader } from "./AuthProvider";

export type AuthMode = "login" | "register" | "verify";

interface Props {
  initialMode: AuthMode;
  onClose: () => void;
  onSuccess: (reader: Reader) => void;
}

const TITLES: Record<AuthMode, { kicker: string; title: string }> = {
  login: { kicker: "Mesa do leitor", title: "Identifique-se" },
  register: { kicker: "Nova credencial", title: "Crie sua conta" },
  verify: { kicker: "Telegrama enviado", title: "Confirme o código" },
};

export function AuthModal({ initialMode, onClose, onSuccess }: Props) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [form, setForm] = useState({ nome: "", email: "", senha: "", code: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  useEffect(() => {
    dialogRef.current?.querySelector<HTMLInputElement>("input")?.focus();
  }, [mode]);

  const update = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [field]: field === "code" ? e.target.value.replace(/\D/g, "") : e.target.value }));

  const switchMode = (next: AuthMode) => {
    setError("");
    setMode(next);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "register") {
        await apiFetch("/register", {
          method: "POST",
          body: JSON.stringify({ nome: form.nome, email: form.email, senha: form.senha }),
        });
        setMode("verify");
      } else if (mode === "verify") {
        const data = await apiFetch<{ user: Reader }>("/verify", {
          method: "POST",
          body: JSON.stringify({ email: form.email, code: form.code }),
        });
        onSuccess(data.user);
      } else {
        const data = await apiFetch<{ user: Reader }>("/login", {
          method: "POST",
          body: JSON.stringify({ email: form.email, senha: form.senha }),
        });
        onSuccess(data.user);
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const { kicker, title } = TITLES[mode];
  const submitLabel = mode === "login" ? "Entrar na redação" : mode === "register" ? "Receber código" : "Validar código";

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div
        ref={dialogRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose} aria-label="Fechar">
          ×
        </button>
        <p className="kicker">{kicker}</p>
        <h2 id="auth-title" className="modal-title">{title}</h2>

        <form onSubmit={submit} className="form-stack">
          {mode === "verify" ? (
            <>
              <p className="muted">
                Enviamos um código de 6 dígitos para <strong>{form.email}</strong>. Ele vale por 15 minutos.
              </p>
              <label className="field">
                <span>Código de validação</span>
                <input
                  className="input input-code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  value={form.code}
                  onChange={update("code")}
                  placeholder="000000"
                />
              </label>
            </>
          ) : (
            <>
              {mode === "register" && (
                <label className="field">
                  <span>Nome</span>
                  <input className="input" required minLength={2} value={form.nome} onChange={update("nome")} placeholder="Como devemos chamá-lo?" autoComplete="name" />
                </label>
              )}
              <label className="field">
                <span>E-mail</span>
                <input className="input" type="email" required value={form.email} onChange={update("email")} placeholder="leitor@correio.com" autoComplete="email" />
              </label>
              <label className="field">
                <span>Senha</span>
                <input
                  className="input"
                  type="password"
                  required
                  minLength={mode === "register" ? 6 : 1}
                  value={form.senha}
                  onChange={update("senha")}
                  placeholder={mode === "register" ? "Mínimo de 6 caracteres" : "••••••••"}
                  autoComplete={mode === "register" ? "new-password" : "current-password"}
                />
              </label>
            </>
          )}

          {error && <p className="alert alert-error" role="alert">{error}</p>}

          <button type="submit" className="btn btn-primary btn-block" disabled={loading || (mode === "verify" && form.code.length !== 6)}>
            {loading ? "Aguarde…" : submitLabel}
          </button>
        </form>

        <p className="modal-switch">
          {mode === "login" && (
            <>Ainda não tem conta? <button className="link-button" onClick={() => switchMode("register")}>Criar conta</button></>
          )}
          {mode === "register" && (
            <>Já é leitor? <button className="link-button" onClick={() => switchMode("login")}>Entrar</button></>
          )}
          {mode === "verify" && (
            <>Errou o e-mail? <button className="link-button" onClick={() => switchMode("register")}>Voltar ao cadastro</button></>
          )}
        </p>
      </div>
    </div>
  );
}
