"use client";

import { useState } from "react";
import Link from "next/link";
import { apiUrl } from "@/lib/api";

export default function AssinePage() {
  const [step, setStep] = useState(1);

  // Form states
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    senha: "",
    confirmarSenha: "",
    pagamento: "cartao", // 'cartao' ou 'pix' ou 'paypal'
    cartaoNumero: "",
    cartaoNome: "",
    cartaoValidade: "",
    cartaoCvv: ""
  });

  const nextStep = () => setStep((prev) => prev + 1);
  const prevStep = () => setStep((prev) => prev - 1);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const getErrorMessage = (err: unknown) => {
    return err instanceof Error ? err.message : "Erro inesperado. Tente novamente.";
  };

  const renderStep1 = () => (
    <div className="wizard-step">
      <h2 style={{ textAlign: "center", textTransform: "uppercase", fontSize: "2rem", borderBottom: "2px solid var(--border-color)", paddingBottom: "10px" }}>Confirmação do Plano</h2>
      <div style={{ backgroundColor: "#fff", padding: "20px", border: "1px inset var(--border-color)", margin: "20px 0" }}>
        <h3 style={{ fontSize: "1.5rem", marginTop: 0 }}>ASSINATURA DIGITAL – DAILY BUGLE</h3>
        <ul style={{ listStyleType: "none", padding: 0, margin: "20px 0", fontSize: "1.1rem", lineHeight: "1.8" }}>
          <li>✔️ Acesso completo às notícias</li>
          <li>✔️ Tirinha do dia</li>
          <li>✔️ Quiz e jogos exclusivos</li>
          <li>✔️ Newsletter diária</li>
        </ul>
        <p style={{ fontSize: "1.3rem", fontWeight: "bold", borderTop: "1px dashed #ccc", paddingTop: "15px" }}>Preço: $2,00 por dia</p>
      </div>
      <div style={{ textAlign: "right" }}>
        <button onClick={nextStep} className="btn-send" style={{ fontSize: "1.2rem", padding: "15px 30px" }}>Continuar para Cadastro &rarr;</button>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="wizard-step">
      <h2 style={{ textAlign: "center", textTransform: "uppercase", fontSize: "2rem", borderBottom: "2px solid var(--border-color)", paddingBottom: "10px" }}>Crie sua Conta</h2>
      
      <div style={{ display: "flex", flexDirection: "column", gap: "15px", margin: "20px 0" }}>
        <div className="input-group">
          <label>Nome Completo:</label>
          <input type="text" name="nome" value={formData.nome} onChange={handleInputChange} className="form-input" placeholder="Peter Parker" />
        </div>
        <div className="input-group">
          <label>Email:</label>
          <input type="email" name="email" value={formData.email} onChange={handleInputChange} className="form-input" placeholder="seuemail@provedor.com" />
        </div>
        <div className="input-group">
          <label>Senha:</label>
          <input type="password" name="senha" value={formData.senha} onChange={handleInputChange} className="form-input" placeholder="••••••••" />
        </div>
        <div className="input-group">
          <label>Confirmar Senha:</label>
          <input type="password" name="confirmarSenha" value={formData.confirmarSenha} onChange={handleInputChange} className="form-input" placeholder="••••••••" />
        </div>
      </div>
      
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "30px" }}>
        <button onClick={prevStep} className="btn-send" style={{ backgroundColor: "transparent", color: "var(--text-color)", border: "1px solid var(--border-color)" }}>&larr; Voltar</button>
        <span style={{ cursor: "pointer", textDecoration: "underline" }}>Já tenho conta / Entrar</span>
        <button onClick={nextStep} className="btn-send" style={{ fontSize: "1.2rem", padding: "10px 20px" }}>Ir para Pagamento &rarr;</button>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="wizard-step">
      <h2 style={{ textAlign: "center", textTransform: "uppercase", fontSize: "2rem", borderBottom: "2px solid var(--border-color)", paddingBottom: "10px" }}>Forma de Pagamento</h2>
      
      <div style={{ margin: "20px 0" }}>
        <label style={{ fontWeight: "bold", display: "block", marginBottom: "10px" }}>Selecione a forma de pagamento:</label>
        <select name="pagamento" value={formData.pagamento} onChange={handleInputChange} className="form-input" style={{ width: "100%", padding: "10px" }}>
          <option value="cartao">Cartão de Crédito</option>
          <option value="pix">PIX</option>
          <option value="paypal">PayPal</option>
        </select>
      </div>

      {formData.pagamento === 'cartao' && (
        <div style={{ padding: "15px", backgroundColor: "rgba(0,0,0,0.03)", border: "1px solid #ccc" }}>
          <div className="input-group" style={{ marginBottom: "10px" }}>
            <label>Número do Cartão:</label>
            <input type="text" name="cartaoNumero" value={formData.cartaoNumero} onChange={handleInputChange} className="form-input" placeholder="0000 0000 0000 0000" />
          </div>
          <div className="input-group" style={{ marginBottom: "10px" }}>
            <label>Nome no Cartão:</label>
            <input type="text" name="cartaoNome" value={formData.cartaoNome} onChange={handleInputChange} className="form-input" placeholder="PETER B PARKER" />
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <div className="input-group" style={{ flex: 1 }}>
              <label>Validade (MM/AA):</label>
              <input type="text" name="cartaoValidade" value={formData.cartaoValidade} onChange={handleInputChange} className="form-input" placeholder="12/29" />
            </div>
            <div className="input-group" style={{ flex: 1 }}>
              <label>CVV:</label>
              <input type="text" name="cartaoCvv" value={formData.cartaoCvv} onChange={handleInputChange} className="form-input" placeholder="123" />
            </div>
          </div>
        </div>
      )}

      {formData.pagamento === 'pix' && (
        <div style={{ padding: "20px", textAlign: "center", backgroundColor: "rgba(0,0,0,0.03)", border: "1px solid #ccc" }}>
          <h4>Escaneie o QR Code abaixo:</h4>
          <div style={{ width: "150px", height: "150px", backgroundColor: "#fff", border: "2px solid #000", margin: "10px auto", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontSize: "0.8rem", color: "#999" }}>[QR CODE FALSO]</span>
          </div>
          <p style={{ fontFamily: "Courier New", margin: "15px 0" }}>00020126360014BR.GOV.BCB.PIX...</p>
          <button className="btn-send" style={{ padding: "8px 15px", fontSize: "0.9rem" }}>COPIAR CHAVE PIX</button>
        </div>
      )}

      {formData.pagamento === 'paypal' && (
        <div style={{ padding: "20px", textAlign: "center", backgroundColor: "rgba(0,0,0,0.03)", border: "1px solid #ccc" }}>
          <p>Você será redirecionado para a página segura do PayPal para concluir a assinatura.</p>
        </div>
      )}
      
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "30px" }}>
        <button onClick={prevStep} className="btn-send" style={{ backgroundColor: "transparent", color: "var(--text-color)", border: "1px solid var(--border-color)" }}>&larr; Voltar</button>
        <button onClick={nextStep} className="btn-send" style={{ fontSize: "1.2rem", padding: "10px 20px" }}>Revisar Assinatura &rarr;</button>
      </div>
    </div>
  );

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [verificationCode, setVerificationCode] = useState("");

  const handleFinalSubmit = async () => {
    setLoading(true);
    setErrorMsg("");
    
    try {
      // 1. Solicita o envio do código pro email e registro pendente
      const resReg = await fetch(apiUrl("/register"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: formData.nome,
          email: formData.email,
          senha: formData.senha
        })
      });
      
      if (!resReg.ok) {
        const errorData = await resReg.json();
        throw new Error(errorData.detail || "Erro ao requisitar código.");
      }

      // Se deu tudo certo
      nextStep();

    } catch (err: unknown) {
      setErrorMsg(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySubmit = async () => {
    setLoading(true);
    setErrorMsg("");
    
    try {
      // 1. Verify code and create user
      const resVerify = await fetch(apiUrl("/verify"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          code: verificationCode
        })
      });
      
      if (!resVerify.ok) {
        const errorData = await resVerify.json();
        throw new Error(errorData.detail || "Código inválido.");
      }

      // 2. Fazer o "Subscribe" usando os dados de login pra confirmar
      const resSub = await fetch(apiUrl("/subscribe"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          senha: formData.senha
        })
      });

      if (!resSub.ok) {
        throw new Error("Erro ao validar pagamento/assinatura.");
      }

      // Se deu tudo certo, vai para tela de sucesso
      nextStep();

    } catch (err: unknown) {
      setErrorMsg(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const renderStep4 = () => (
    <div className="wizard-step">
      <h2 style={{ textAlign: "center", textTransform: "uppercase", fontSize: "2rem", borderBottom: "2px solid var(--border-color)", paddingBottom: "10px" }}>Revisão da Assinatura</h2>
      
      <div style={{ padding: "20px", border: "3px double var(--border-color)", backgroundColor: "#fff", margin: "20px 0" }}>
        <p style={{ margin: "10px 0", fontSize: "1.1rem" }}><strong>Plano:</strong> Daily Bugle Digital</p>
        <p style={{ margin: "10px 0", fontSize: "1.1rem" }}><strong>Preço:</strong> $2,00 por dia</p>
        <p style={{ margin: "10px 0", fontSize: "1.1rem" }}>
          <strong>Forma de pagamento:</strong> 
          {formData.pagamento === 'cartao' ? ' Cartão de Crédito' : formData.pagamento === 'pix' ? ' PIX' : ' PayPal'}
        </p>
        <p style={{ margin: "10px 0", fontSize: "1.1rem" }}><strong>Email da conta:</strong> {formData.email || "não informado"}</p>
      </div>

      {errorMsg && (
        <p style={{ color: "#d00", fontWeight: "bold", textAlign: "center", margin: "10px 0" }}>{errorMsg}</p>
      )}
      
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "30px" }}>
        <button onClick={prevStep} disabled={loading} className="btn-send" style={{ backgroundColor: "transparent", color: "var(--text-color)", border: "1px solid var(--border-color)" }}>&larr; Alterar Dados</button>
        <button onClick={handleFinalSubmit} disabled={loading} className="btn-send" style={{ fontSize: "1.3rem", padding: "15px 30px", backgroundColor: loading ? "#ccc" : "#0a0", cursor: loading ? "not-allowed" : "pointer" }}>
          {loading ? "Processando..." : "Confirmar Assinatura ✓"}
        </button>
      </div>
    </div>
  );

  const renderStep5 = () => (
    <div className="wizard-step">
      <h2 style={{ textAlign: "center", textTransform: "uppercase", fontSize: "2rem", borderBottom: "2px solid var(--border-color)", paddingBottom: "10px" }}>Código de Verificação</h2>
      <p style={{ textAlign: "center", margin: "20px 0", fontSize: "1.1rem" }}>
        Um código de 6 dígitos foi enviado para <strong>{formData.email}</strong>. Por favor, insira-o abaixo para concluir a assinatura.
      </p>
      
      <div className="input-group" style={{ maxWidth: "300px", margin: "0 auto 20px auto" }}>
        <input type="text" value={verificationCode} onChange={(e) => setVerificationCode(e.target.value)} className="form-input" placeholder="000000" style={{ textAlign: "center", fontSize: "2rem", letterSpacing: "10px" }} maxLength={6} />
      </div>

      {errorMsg && (
        <p style={{ color: "#d00", fontWeight: "bold", textAlign: "center", margin: "10px 0" }}>{errorMsg}</p>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "30px" }}>
        <button onClick={prevStep} disabled={loading} className="btn-send" style={{ backgroundColor: "transparent", color: "var(--text-color)", border: "1px solid var(--border-color)" }}>&larr; Voltar</button>
        <button onClick={handleVerifySubmit} disabled={loading || verificationCode.length !== 6} className="btn-send" style={{ fontSize: "1.3rem", padding: "15px 30px", backgroundColor: (loading || verificationCode.length !== 6) ? "#ccc" : "#0a0", cursor: (loading || verificationCode.length !== 6) ? "not-allowed" : "pointer" }}>
          {loading ? "Verificando..." : "Confirmar Código ✓"}
        </button>
      </div>
    </div>
  );

  const renderStep6 = () => (
    <div className="wizard-step" style={{ textAlign: "center", padding: "40px 0" }}>
      <h2 style={{ textTransform: "uppercase", fontSize: "3rem", color: "#080", margin: "0 0 20px 0" }}>ASSINATURA ATIVADA!</h2>
      <div style={{ display: "inline-block", fontSize: "5rem", marginBottom: "20px" }}>📰</div>
      <p style={{ fontSize: "1.2rem", maxWidth: "600px", margin: "0 auto 30px auto", lineHeight: "1.6" }}>
        Obrigado por assinar o <strong>Daily Bugle</strong>.<br/>
        Sua assinatura está ativa e você já pode acessar todas as notícias, além de nosso Caderno de Entretenimento completo.
      </p>
      
      <div style={{ display: "flex", justifyContent: "center", gap: "20px", marginTop: "40px" }}>
        <Link href="/" className="btn-send" style={{ textDecoration: "none", padding: "15px 25px", fontSize: "1.1rem" }}>Ir para o Jornal</Link>
        <button className="btn-send" style={{ padding: "15px 25px", fontSize: "1.1rem", backgroundColor: "transparent", color: "var(--text-color)", border: "1px solid var(--border-color)" }}>Gerenciar Assinatura</button>
      </div>
    </div>
  );

  return (
    <div className="newspaper-container">
      <header className="newspaper-header">
        <div className="header-top">
          <span className="date">MESA DO ASSINANTE</span>
          <span className="vol">
            <Link href="/" style={{ textDecoration: 'none', color: 'inherit', borderBottom: '1px solid currentColor' }}>
              &larr; CANCELAR E VOLTAR
            </Link>
          </span>
        </div>
        <h1>THE DAILY BUGLE</h1>
        <hr className="double-line" />
      </header>

      <main className="newspaper-content" style={{ maxWidth: "800px", margin: "0 auto" }}>
        {/* Progress Bar Simplificada */}
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "30px", borderBottom: "1px solid #ccc", paddingBottom: "10px" }}>
          {[1, 2, 3, 4, 5, 6].map((s) => (
            <span key={s} style={{ 
              fontWeight: step === s ? "bold" : "normal", 
              color: step >= s ? "var(--text-color)" : "#ccc" 
            }}>
              Passo {s}
            </span>
          ))}
        </div>

        {/* Formulário Condicional */}
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
        {step === 4 && renderStep4()}
        {step === 5 && renderStep5()}
        {step === 6 && renderStep6()}
      </main>

      <style dangerouslySetInnerHTML={{__html: `
        .input-group {
          display: flex;
          flex-direction: column;
        }
        .input-group label {
          font-weight: bold;
          margin-bottom: 5px;
          font-family: inherit;
        }
        .form-input {
          padding: 10px;
          border: 1px solid var(--border-color);
          background-color: rgba(255,255,255,0.5);
          font-family: inherit;
          font-size: 1rem;
        }
        .form-input:focus {
          outline: none;
          background-color: #fff;
          border-width: 2px;
        }
      `}} />
    </div>
  );
}
