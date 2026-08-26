"use client";

import { useState, useEffect, KeyboardEvent, useRef } from "react";
import Link from "next/link";
import { apiUrl } from "@/lib/api";

interface News {
  site: string;
  title: string;
  url: string;
}

export default function Home() {
  const [currentDate, setCurrentDate] = useState("");
  const [currentNewsIndex, setCurrentNewsIndex] = useState(0);
  const [newsList, setNewsList] = useState<News[]>([]);
  const [liveNews, setLiveNews] = useState<News[]>([]);
  const displayedLiveNewsCount = 10;
  const [newsError, setNewsError] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  
  const [messages, setMessages] = useState<{sender: string, text: string}[]>([
    { sender: "Redator-Chefe", text: "Olá! Sobre qual notícia você quer ler hoje?" }
  ]);
  const [inputValue, setInputValue] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  // Indicadores em tempo real
  const [temperature, setTemperature] = useState<string>("...");
  const [usdRate, setUsdRate] = useState<string>("...");
  const [eurRate, setEurRate] = useState<string>("...");

  // Teletipo auto-scroll states
  const teletypeRef = useRef<HTMLDivElement>(null);
  const [isTeletypeHovered, setIsTeletypeHovered] = useState(false);

  // Background Carousel States
  const [bgIndex, setBgIndex] = useState(1);

  useEffect(() => {
    const bgInterval = setInterval(() => {
      setBgIndex(prev => (prev % 8) + 1);
    }, 7000);
    return () => clearInterval(bgInterval);
  }, []);

  // Auth Modals States
  const [authModal, setAuthModal] = useState<'none' | 'login' | 'register' | 'verify'>('none');
  const [authForm, setAuthForm] = useState({ username: '', email: '', password: '', code: '' });

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (authModal === 'register') {
        const res = await fetch(apiUrl("/register"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nome: authForm.username, email: authForm.email, senha: authForm.password })
        });
        const data = await res.json();
        if (res.ok) {
          setAuthModal('verify');
        } else {
          // data.detail is sometimes an array if it's a validation error (422)
          const errorMsg = Array.isArray(data.detail) ? data.detail[0].msg : data.detail;
          alert(errorMsg || "Erro ao registrar");
        }
      } else if (authModal === 'verify') {
        const res = await fetch(apiUrl("/verify"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: authForm.email, code: authForm.code })
        });
        const data = await res.json();
        if (res.ok) {
          alert("Conta criada com sucesso! Você já pode entrar na redação.");
          setAuthModal('none');
        } else {
          const errorMsg = Array.isArray(data.detail) ? data.detail[0].msg : data.detail;
          alert(errorMsg || "Código inválido");
        }
      } else if (authModal === 'login') {
        const res = await fetch(apiUrl("/login"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          // Usamos username como placeholder no frontend, mas a API de login espera email
          // Ajuste: o placeholder dizia "Sr. Leitor" (nome), mas login normalmente precisa do email e senha no db.
          // Vamos atualizar para usar email no form se estiver no login
          body: JSON.stringify({ email: authForm.email || authForm.username, senha: authForm.password })
        });
        const data = await res.json();
        if (res.ok) {
          alert(data.message || "Bem-vindo de volta!");
          setAuthModal('none');
        } else {
          alert(data.detail || "Credenciais inválidas");
        }
      }
    } catch (err) {
      alert("Erro de conexão com o servidor. Tente novamente mais tarde.");
    }
  };

  useEffect(() => {
    let scrollInterval: NodeJS.Timeout;

    if (!isTeletypeHovered && liveNews.length > 0) {
      scrollInterval = setInterval(() => {
        if (teletypeRef.current) {
          teletypeRef.current.scrollTop += 1; // Rola 1px para baixo

          // Se chegou no fim, volta pro começo
          if (
            teletypeRef.current.scrollTop + teletypeRef.current.clientHeight >= 
            teletypeRef.current.scrollHeight - 1
          ) {
            teletypeRef.current.scrollTop = 0;
          }
        }
      }, 50); // Velocidade do scroll: 50ms para cada 1px
    }

    return () => clearInterval(scrollInterval);
  }, [isTeletypeHovered, liveNews]);

  const fetchIndicators = async () => {
    try {
      // Clima (São Paulo - Open-Meteo API)
      const weatherRes = await fetch("https://api.open-meteo.com/v1/forecast?latitude=-23.55&longitude=-46.63&current_weather=true");
      const weatherData = await weatherRes.json();
      if (weatherData && weatherData.current_weather) {
        setTemperature(`${Math.round(weatherData.current_weather.temperature)}°C ☀`);
      }

      // Câmbio (AwesomeAPI)
      const ratesRes = await fetch("https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL");
      const ratesData = await ratesRes.json();
      
      if (ratesData && ratesData.USDBRL) {
        const usdVal = parseFloat(ratesData.USDBRL.bid).toFixed(2).replace('.', ',');
        setUsdRate(`R$ ${usdVal}`);
      }
      if (ratesData && ratesData.EURBRL) {
        const eurVal = parseFloat(ratesData.EURBRL.bid).toFixed(2).replace('.', ',');
        setEurRate(`R$ ${eurVal}`);
      }
    } catch (error) {
      console.error("Erro ao buscar indicadores:", error);
    }
  };

  useEffect(() => {
    const dateOptions: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    setCurrentDate(new Date().toLocaleDateString('pt-BR', dateOptions).toUpperCase());

    fetchNewsForCarousel();
    fetchLiveNewsFeed();
    fetchIndicators();

    const feedInterval = setInterval(fetchLiveNewsFeed, 180000); // 3 min
    const indicatorsInterval = setInterval(fetchIndicators, 600000); // Atualiza os indicadores a cada 10 min
    
    return () => {
      clearInterval(feedInterval);
      clearInterval(indicatorsInterval);
    };
  }, []);

  useEffect(() => {
    if (newsList.length > 1) {
      const carouselInterval = setInterval(() => {
        setCurrentNewsIndex((prev) => (prev + 1) % newsList.length);
      }, 8000);
      return () => clearInterval(carouselInterval);
    }
  }, [newsList]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchNewsForCarousel = async () => {
    try {
      // Consome a rota nova do FastAPI exclusiva para o carrossel.
      setNewsError("");
      const res = await fetch(apiUrl("/news/carousel?tema=geral"));
      const data = await res.json();
      if (data && data.length > 0) {
        setNewsList(data);
      }
    } catch (err) {
      console.error("Erro ao buscar notícias para o carrossel:", err);
      setNewsError("Não consegui buscar as manchetes agora. O backend pode estar desligado.");
    }
  };

  const fetchLiveNewsFeed = async () => {
    try {
      // Busca bastante notícias para o acervo do teletipo
      const res = await fetch(apiUrl("/news/teletype?tema=urgente"));
      const data = await res.json();
      if (data && data.length > 0) {
        // Se já tinha notícias, tenta adicionar mais, removendo as repetidas por título
        setLiveNews(prevNews => {
          const combined = [...prevNews, ...data];
          const uniqueNews = combined.reduce((acc: News[], current) => {
            const x = acc.find(item => item.title === current.title);
            if (!x) {
              return acc.concat([current]);
            } else {
              return acc;
            }
          }, []);
          return uniqueNews;
        });
      }
    } catch (err) {
      console.error("Erro ao buscar feed contínuo de notícias (teletipo):", err);
    }
  };

  // handleVerMais não será mais usado pois agora é um Link

  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  const sendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage = inputValue;
    setMessages(prev => [...prev, { sender: "Você", text: userMessage }]);
    setInputValue("");
    setChatLoading(true);

    try {
      const res = await fetch(apiUrl("/chat"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage })
      });
      const data = await res.json();
      setMessages(prev => [...prev, { sender: "Redator-Chefe", text: data.response }]);
    } catch (error) {
      console.error("Erro ao enviar mensagem:", error);
      setMessages(prev => [...prev, { sender: "Redator-Chefe", text: "Não consegui falar com a redação agora. Veja se o backend está rodando na porta 8000." }]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="newspaper-container">
      {/* Barra utilitária superior (User Actions) */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '20px', fontSize: '0.85rem', padding: '5px 0 10px 0', fontFamily: 'Courier New, monospace' }}>
        <button onClick={() => setAuthModal('register')} style={{ background: 'none', border: 'none', color: 'inherit', textDecoration: 'none', fontWeight: 'bold', borderBottom: '1px dotted currentColor', cursor: 'pointer', padding: 0, fontFamily: 'inherit' }}>
          CRIAR CONTA
        </button>
        <button onClick={() => setAuthModal('login')} style={{ background: 'none', border: 'none', color: 'inherit', textDecoration: 'none', borderBottom: '1px dotted currentColor', cursor: 'pointer', padding: 0, fontFamily: 'inherit' }}>
          ENTRAR
        </button>
      </div>

      {/* Modais de Autenticação */}
      {authModal !== 'none' && (
        <div 
          onClick={() => setAuthModal('none')}
          style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999, cursor: 'pointer' }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{ padding: '30px', backgroundColor: '#f9f9f5', border: '2px solid var(--border-color)', boxShadow: '5px 5px 0px rgba(0,0,0,0.8)', maxWidth: '400px', width: '90%', cursor: 'default', fontFamily: 'Courier New, monospace' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
              <h2 style={{ margin: 0, fontSize: '1.5rem', fontFamily: 'Georgia, serif' }}>
                {authModal === 'login' ? 'Identifique-se' : authModal === 'register' ? 'Nova Assinatura' : 'Código Postal'}
              </h2>
              <button onClick={() => setAuthModal('none')} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', lineHeight: 1 }}>&times;</button>
            </div>

            <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {authModal === 'verify' ? (
                <>
                  <p style={{ fontSize: '0.9rem', marginBottom: '10px' }}>Um telegrama foi enviado para <strong>{authForm.email}</strong>. Digite o código de segurança abaixo:</p>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontWeight: 'bold' }}>
                    Código de Validação:
                    <input type="text" required value={authForm.code} onChange={e => setAuthForm({...authForm, code: e.target.value})} style={{ padding: '10px', border: '1px solid var(--border-color)', backgroundColor: 'transparent', fontFamily: 'inherit', fontSize: '1.2rem', textAlign: 'center', letterSpacing: '5px' }} placeholder="000000" />
                  </label>
                  <button type="submit" className="btn-send" style={{ marginTop: '10px', padding: '12px' }}>VALIDAR CÓDIGO</button>
                </>
              ) : (
                <>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontWeight: 'bold' }}>
                    E-mail:
                    <input type="email" required value={authForm.email} onChange={e => setAuthForm({...authForm, email: e.target.value})} style={{ padding: '8px', border: '1px solid var(--border-color)', backgroundColor: 'transparent', fontFamily: 'inherit' }} placeholder="leitor@correio.com" />
                  </label>
                  
                  {authModal === 'register' && (
                    <label style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontWeight: 'bold' }}>
                      Nome de Usuário (Apelido):
                      <input type="text" required value={authForm.username} onChange={e => setAuthForm({...authForm, username: e.target.value})} style={{ padding: '8px', border: '1px solid var(--border-color)', backgroundColor: 'transparent', fontFamily: 'inherit' }} placeholder="Sr. Leitor" />
                    </label>
                  )}

                  <label style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontWeight: 'bold' }}>
                    Senha:
                    <input type="password" required value={authForm.password} onChange={e => setAuthForm({...authForm, password: e.target.value})} style={{ padding: '8px', border: '1px solid var(--border-color)', backgroundColor: 'transparent', fontFamily: 'inherit' }} placeholder="••••••••" />
                  </label>

                  <button type="submit" className="btn-send" style={{ marginTop: '10px', padding: '12px' }}>
                    {authModal === 'login' ? 'ENTRAR NA REDAÇÃO' : 'SOLICITAR CÓDIGO'}
                  </button>
                </>
              )}
            </form>
            
            {authModal === 'login' && (
               <p style={{ textAlign: 'center', marginTop: '15px', fontSize: '0.85rem' }}>
                 Não possui registro? <button type="button" onClick={() => setAuthModal('register')} style={{ background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer', fontFamily: 'inherit', padding: 0 }}>Criar conta</button>
               </p>
            )}
            {authModal === 'register' && (
               <p style={{ textAlign: 'center', marginTop: '15px', fontSize: '0.85rem' }}>
                 Já é assinante? <button type="button" onClick={() => setAuthModal('login')} style={{ background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer', fontFamily: 'inherit', padding: 0 }}>Entrar</button>
               </p>
            )}
          </div>
        </div>
      )}

      <header className="newspaper-header">
        <div className="header-top">
          <span className="date">{currentDate || "CARREGANDO DATA..."}</span>
          <span className="vol">VOL. 124, NO. 4{" "}
            <Link href="/assine" style={{ textDecoration: 'none', color: 'inherit' }}>
              <span className="tooltip">$2.00*
                <span className="tooltipText">Valor da assinatura — Assine já</span>
              </span>
            </Link>
          </span>
        </div>
        <h1>THE DAILY BUGLE</h1>
        <h2>Reportando o Mundo Diariamente.</h2>
        <hr className="double-line" />
      </header>

      <main className="newspaper-content">
        <div className="articles-grid">
          {/* Coluna Esquerda */}
          <article className="side-column">
            <h3>ANÁLISE DO DIA</h3>
            <p className="drop-cap">O mundo amanhece voltado para a nova onda de inovações tecnológicas e acordos diplomáticos no hemisfério norte. O editorial desta edição reforça a necessidade de mantermos os olhos abertos às mudanças velozes da era da informação. Cada nova manchete traz o peso da história que está sendo construída sob nossos pés.</p>
            <p style={{ textAlign: "right", fontStyle: "italic", fontSize: "0.9rem", marginTop: "-5px" }}>— O Redator-Chefe</p>

            <hr className="single-line" />

            <div style={{ padding: "10px", border: "2px double var(--border-color)", backgroundColor: "rgba(0,0,0,0.02)", marginBottom: "20px" }}>
              <h4 style={{ textAlign: "center", textTransform: "uppercase", marginTop: "0", borderBottom: "1px dashed var(--border-color)", paddingBottom: "5px" }}>Indicadores (Tempo Real)</h4>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.95rem", fontWeight: "bold", fontFamily: "Courier New, Courier, monospace" }}>
                <span>TEMPERATURA:</span>
                <span>{temperature}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.95rem", fontWeight: "bold", fontFamily: "Courier New, Courier, monospace", marginTop: "5px" }}>
                <span>DÓLAR:</span>
                <span>{usdRate}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.95rem", fontWeight: "bold", fontFamily: "Courier New, Courier, monospace", marginTop: "5px" }}>
                <span>EURO:</span>
                <span>{eurRate}</span>
              </div>
            </div>

            <hr className="single-line" />

            <div style={{ padding: "15px", border: "1px solid var(--border-color)" }}>
              <h4 style={{ textAlign: "center", textTransform: "uppercase", marginTop: "0", fontSize: "1.1rem" }}>VOCÊ SABIA?</h4>
              <p style={{ fontSize: "0.95rem", fontStyle: "italic" }}>
                O primeiro jornal diário de sucesso na Inglaterra chamava-se <strong>The Daily Courant</strong>, lançado em 11 de março de 1702. Consistia de apenas uma página e, no verso, ficava em branco para que os leitores pudessem adicionar suas próprias anotações antes de passar adiante.
              </p>
            </div>

            <hr className="single-line" style={{ marginTop: '20px', marginBottom: '20px' }} />

            <div style={{ padding: "0 10px" }}>
              <h3 style={{ borderBottom: "none", textAlign: "center", marginBottom: "10px" }}>EDITORIAL</h3>
              <p style={{ fontSize: "0.9rem", textAlign: "justify", textIndent: "15px", fontFamily: "'Courier New', Courier, monospace" }}>
                Em tempos onde a informação viaja mais rápido do que a própria luz, o verdadeiro desafio não é encontrar a notícia, mas sim destilar a verdade do ruído. Nosso compromisso no Bugle não é com a velocidade irresponsável, mas com a precisão que resiste ao teste das prensas e do tempo. Uma sociedade bem informada é o pilar inabalável de um futuro mais livre.
              </p>
            </div>
          </article>

          {/* Coluna Central */}
          <article className="main-column">
            <section className="news-section">
              <h3 className="section-title">MANCHETES DO DIA</h3>
              <p className="subtitle">"As últimas notícias fresquinhas saindo do prelo direto para você."</p>

              <div 
                className="news-carousel-container" 
                style={{ 
                  height: '300px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  overflow: 'hidden',
                  position: 'relative',
                  color: '#fff',
                  textShadow: '1px 1px 3px rgba(0,0,0,0.8)',
                  boxShadow: 'inset 0 0 50px rgba(0,0,0,0.5)'
                }}
              >
                {/* Imagens de fundo com crossfade */}
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <div 
                    key={i}
                    style={{
                      position: 'absolute',
                      top: 0, left: 0, right: 0, bottom: 0,
                      backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url('/assets/bg${i}.jpg')`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      opacity: bgIndex === i ? 1 : 0,
                      transition: 'opacity 1.5s ease-in-out',
                      zIndex: 0
                    }}
                  />
                ))}

                <div className="carousel-nav" style={{ zIndex: 2, color: '#fff', textShadow: '0 0 5px #000' }} onClick={() => setCurrentNewsIndex(prev => (prev - 1 + newsList.length) % newsList.length)}>&#10094;</div>
                <div className="carousel-content" style={{ display: 'flex', flex: 1, flexDirection: 'column', justifyContent: 'center', height: '100%', zIndex: 2 }}>
                  {newsList.length > 0 ? (
                    <div className="news-item" style={{ backgroundColor: 'rgba(0, 0, 0, 0.4)', backdropFilter: 'blur(2px)', padding: '20px', border: '1px solid rgba(255,255,255,0.2)' }}>
                      <span className="news-tag" style={{ backgroundColor: '#a00', color: '#fff', border: 'none' }}>BREAKING NEWS</span>
                      <h4 className="news-title" style={{ color: '#fff' }}>
                        <a href={newsList[currentNewsIndex].url} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>
                          {newsList[currentNewsIndex].title}
                        </a>
                      </h4>
                      <p className="news-source" style={{ color: '#eee' }}>Publicado no Correio de <strong style={{ color: '#fff' }}>{newsList[currentNewsIndex].site || 'Fonte Desconhecida'}</strong></p>
                    </div>
                  ) : (
                    <div className="news-item" style={{ backgroundColor: 'rgba(0, 0, 0, 0.4)', backdropFilter: 'blur(2px)', padding: '20px' }}>
                      <h4 className="news-title" style={{ color: '#fff' }}>{newsError || "Buscando as últimas notícias..."}</h4>
                      <p className="news-source" style={{ color: '#eee' }}>O redator está no telefone com as fontes...</p>
                    </div>
                  )}
                </div>
                <div className="carousel-nav" style={{ zIndex: 2, color: '#fff', textShadow: '0 0 5px #000' }} onClick={() => setCurrentNewsIndex(prev => (prev + 1) % newsList.length)}>&#10095;</div>
              </div>

              <div className="carousel-indicators">
                {newsList.map((_, idx) => (
                  <span 
                    key={idx} 
                    className={`indicator-dot ${idx === currentNewsIndex ? 'active' : ''}`}
                    onClick={() => setCurrentNewsIndex(idx)}
                  ></span>
                ))}
              </div>
            </section>

            <hr className="double-line" />

            <section className="chat-section">
              <h4 className="chat-title" style={{textAlign: 'center', margin: '20px 0', fontSize: '1.5rem'}}>CARTAS À REDAÇÃO</h4>
              <p className="chat-description" style={{textAlign: 'center', marginBottom: '15px'}}>Deseja informações sobre um tema específico? Envie um telegrama para o nosso Redator-Chefe e aguarde a resposta via telegrafo.</p>

              <div className="chat-container">
                <div className="chat-box">
                  {messages.map((msg, i) => (
                    <div key={i} className={`message ${msg.sender === "Você" ? "user-message" : "bot-message"}`}>
                      <strong>{msg.sender}:</strong> {msg.text}
                    </div>
                  ))}
                  {chatLoading && (
                    <div className="message bot-message">
                      <strong>Redator-Chefe:</strong> Consultando as fontes...
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>
                <div className="input-area">
                  <input 
                    type="text" 
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Pergunte ao repórter..." 
                    onKeyDown={handleKeyPress} 
                  />
                  <button className="btn-send" onClick={sendMessage} disabled={chatLoading}>
                    {chatLoading ? "ENVIANDO..." : "ENVIAR TELEGRAMA"}
                  </button>
                </div>
              </div>
            </section>
          </article>

          {/* Coluna Direita */}
          <article className="side-column" style={{ display: 'flex', flexDirection: 'column' }}>
            <h3>ÚLTIMAS DO TELETIPO</h3>
            <div 
              className="teletype-feed-container" 
              ref={teletypeRef}
              onMouseEnter={() => setIsTeletypeHovered(true)}
              onMouseLeave={() => setIsTeletypeHovered(false)}
            >
              <div className="teletype-feed">
                {liveNews.length > 0 ? (
                  liveNews.slice(0, displayedLiveNewsCount).map((news, idx) => (
                    <p key={idx}>
                      <strong>• <a href={news.url} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>{news.title}</a></strong> <br/>
                      <small>({news.site || 'Fonte Desconhecida'})</small>
                    </p>
                  ))
                ) : (
                  <p><em>Conectando à central...</em></p>
                )}
                
                {liveNews.length > 0 && liveNews.length <= displayedLiveNewsCount && (
                  <p style={{textAlign: "center", fontStyle: "italic", fontSize: "0.8rem", color: "#666", borderBottom: "none", paddingBottom: "0"}}>
                    -- Fim da Transmissão --
                  </p>
                )}
              </div>
            </div>

            {/* Redirecionamento para a página de Feed (Timeline) */}
            <Link href="/feed" className="btn-ver-mais" style={{ textDecoration: 'none' }}>
              VER MAIS NOTÍCIAS...
            </Link>

            {/* Redirecionamento para a página de Entretenimento */}
            <Link href="/jogos" className="btn-ver-mais" style={{ textDecoration: 'none', marginTop: '10px' }}>
              ENTRETENIMENTO E JOGOS
            </Link>

            <hr className="single-line" style={{ marginTop: '20px' }} />

            <div className="ad-box" style={{ cursor: 'pointer' }} onClick={() => window.location.href = '/assine'}>
              <h3>ASSINE JÁ</h3>
              <h4>Receba o Bugle em casa!</h4>
              <p className="quote">"A melhor leitura matinal para acompanhar seu café desde 1920."</p>
            </div>

            <hr className="single-line" style={{ marginTop: '20px', marginBottom: '20px' }} />

            <div style={{ position: "relative", padding: "20px", marginTop: "10px", backgroundColor: "rgba(0,0,0,0.03)", border: "1px inset var(--border-color)" }}>
              <h4 style={{ textAlign: "center", textTransform: "uppercase", margin: "0 0 15px 0", fontSize: "1.1rem", borderBottom: "1px dashed var(--border-color)", paddingBottom: "5px" }}>Citação do Dia</h4>
              <div style={{ position: "absolute", top: "25px", left: "10px", fontSize: "4rem", color: "rgba(0,0,0,0.1)", lineHeight: "1", fontFamily: "Georgia, serif" }}>&ldquo;</div>
              <p style={{ position: "relative", zIndex: 1, fontSize: "1.05rem", fontStyle: "italic", textAlign: "center", padding: "0 10px" }}>
                O jornalismo é imprimir o que alguém não quer ver impresso. Todo o resto é relações públicas.
              </p>
              <p style={{ textAlign: "right", fontWeight: "bold", fontSize: "0.85rem", marginTop: "10px", textTransform: "uppercase" }}>— George Orwell</p>
            </div>

          </article>
        </div>
      </main>

      <footer className="newspaper-footer">
        <hr className="double-line" />
        <div className="footer-content">
          <span>© 2026 The Daily Bugle</span>
          <span>Independent Journalism Since 1901</span>
          <span>Contact • Privacy Policy • Terms of Use</span>
        </div>
      </footer>
    </div>
  );
}
