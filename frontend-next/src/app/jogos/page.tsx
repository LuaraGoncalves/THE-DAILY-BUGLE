"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiUrl } from "@/lib/api";

interface DailyGames {
  enigma?: {
    question: string;
    answer: string;
  };
  logic?: {
    question: string;
    answer: string;
  };
  quiz?: {
    question: string;
    options: string[];
    correct_option: string;
    explanation: string;
  };
}

export default function JogosPage() {
  const [currentDate, setCurrentDate] = useState("");
  const [comicUrl, setComicUrl] = useState("");
  const [comicTitle, setComicTitle] = useState("Buscando a tirinha do dia...");

  useEffect(() => {
    // Data atual
    const dateOptions: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    setCurrentDate(new Date().toLocaleDateString('pt-BR', dateOptions).toUpperCase());

    // Busca tirinha aleatória do XKCD usando rota proxy ou cors-anywhere (Aqui como mock para demonstração, buscaremos uma imagem estática ou uma rota XKCD via proxy free se preferir, mas vamos simular por enquanto com uma imagem placeholder para evitar problemas de CORS no frontend)
    fetchComic();
  }, []);

  const [dailyGames, setDailyGames] = useState<DailyGames | null>(null);
  const [gamesError, setGamesError] = useState("");

  const fetchGames = async () => {
    try {
      setGamesError("");
      const res = await fetch(apiUrl("/games/daily"));
      if (res.ok) {
        const data = await res.json();
        setDailyGames(data);
      }
    } catch (err) {
      console.error("Erro ao buscar jogos do dia:", err);
      setGamesError("Não consegui carregar os jogos do dia. Confira se o backend está ligado.");
    }
  };

  const fetchComic = async () => {
    try {
      // Usar uma semente de dados baseada no dia para que todo dia tenha uma nova tirinha, mas fixa para todos no mesmo dia.
      const now = new Date();
      const start = new Date(now.getFullYear(), 0, 0);
      const diff = (now.getTime() - start.getTime()) + ((start.getTimezoneOffset() - now.getTimezoneOffset()) * 60 * 1000);
      const oneDay = 1000 * 60 * 60 * 24;
      const dayOfYear = Math.floor(diff / oneDay);
      
      const comicNumber = (dayOfYear % 2800) + 1; // max 2800

      // Direct fast fetch through a faster proxy or static if needed.
      // API allorigins is notoriously slow. Let's use xkcd's api through a faster proxy if possible or direct if no-cors works for image. 
      // Actually, allorigins is very slow. A faster proxy:
      const response = await fetch(`https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(`https://xkcd.com/${comicNumber}/info.0.json`)}`);
      if (response.ok) {
        const comicData = await response.json();
        if (comicData && comicData.img) {
            setComicUrl(comicData.img);
            setComicTitle(comicData.title);
        } else {
            setComicTitle("Ilustração diária indisponível no prelo.");
        }
      }
    } catch (error) {
      console.error("Erro ao buscar a tirinha:", error);
      setComicTitle("Problemas na gráfica: Tirinha não disponível.");
    }
  };

  useEffect(() => {
    fetchGames();
  }, []);

  // Estados interativos para os Jogos (Quiz e Lógica)
  const [selectedQuizOption, setSelectedQuizOption] = useState<string>("");
  const [quizResult, setQuizResult] = useState<{show: boolean, isCorrect: boolean}>({show: false, isCorrect: false});
  
  const [logicAnswer, setLogicAnswer] = useState<string>("");
  const [logicResult, setLogicResult] = useState<{show: boolean, isCorrect: boolean}>({show: false, isCorrect: false});

  const checkQuizAnswer = () => {
    if (!selectedQuizOption || !dailyGames?.quiz) return;
    
    const isCorrect = selectedQuizOption === dailyGames.quiz.correct_option;
    setQuizResult({ show: true, isCorrect });
  };

  const checkLogicAnswer = () => {
    if (!logicAnswer.trim() || !dailyGames?.logic) return;
    
    // Simplificar a checagem: tirar espaços, botar minúsculas
    const userAns = logicAnswer.toLowerCase().trim();
    const correctAns = dailyGames.logic.answer.toLowerCase().trim();
    
    // Se a palavra exata estiver dentro da resposta da pessoa
    const isCorrect = userAns.includes(correctAns) || correctAns.includes(userAns);
    setLogicResult({ show: true, isCorrect });
  };

  // Mini Palavras Cruzadas (Simples, 5x5)
  // Matriz com as letras certas (espaço vazio é parede)
  const crosswordGrid = [
    ['T', 'E', 'M', 'P', 'O'],
    ['E', ' ', 'A', ' ', ' '],
    ['I', 'L', 'H', 'A', 'S'],
    ['A', ' ', 'A', ' ', ' '],
    [' ', ' ', 'L', 'U', 'A']
  ];

  // Matriz de inputs do usuário
  const [userGrid, setUserGrid] = useState<string[][]>(Array(5).fill("").map(() => Array(5).fill("")));
  
  // Estado para Modal Personalizado do Caça Palavras
  const [cwModal, setCwModal] = useState<{show: boolean, isCorrect: boolean, message: string}>({show: false, isCorrect: false, message: ""});

  const handleCrosswordChange = (r: number, c: number, value: string) => {
    const newGrid = userGrid.map(row => [...row]);
    const letter = value.toUpperCase().slice(-1);
    newGrid[r][c] = letter; // Apenas 1 letra, em maiúsculo
    setUserGrid(newGrid);
  };

  const handleKeyDown = (r: number, c: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Livre para clicar no próximo input
  };

  const checkCrossword = () => {
    let isCorrect = true;
    
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        if (crosswordGrid[r][c] !== ' ') {
          if (userGrid[r][c] !== crosswordGrid[r][c]) {
            isCorrect = false;
            break;
          }
        }
      }
      if (!isCorrect) break;
    }
    
    if (isCorrect) {
      setCwModal({show: true, isCorrect: true, message: "Parabéns! Você concluiu a Palavra Cruzada com sucesso."});
    } else {
      setCwModal({show: true, isCorrect: false, message: "Algumas letras estão incorretas ou vazias. Continue tentando!"});
    }
  };

  return (
    <div className="newspaper-container">
      <header className="newspaper-header">
        <div className="header-top">
          <span className="date">{currentDate || "CARREGANDO DATA..."}</span>
          <span className="vol">
            <Link href="/" style={{ textDecoration: 'none', color: 'inherit', borderBottom: '1px solid currentColor' }}>
              &larr; VOLTAR À PRIMEIRA PÁGINA
            </Link>
          </span>
        </div>
        <h1>CADERNO DE ENTRETENIMENTO</h1>
        <h2>Diversão e Lógica para a Mente Ociosa.</h2>
        <hr className="double-line" />
      </header>

      <main className="newspaper-content">
        {gamesError && (
          <p style={{ textAlign: 'center', color: '#a00', fontWeight: 'bold' }}>{gamesError}</p>
        )}
        <div className="articles-grid" style={{ gridTemplateColumns: "1fr 1fr", gap: "40px" }}>
          
          {/* Coluna Esquerda: Desafios Mentais */}
          <article className="main-column" style={{ border: 'none', padding: '0' }}>
            
            <section style={{ marginBottom: '40px' }}>
              <h3 className="section-title" style={{ fontSize: '1.5rem', textAlign: 'left', borderBottom: '2px solid var(--border-color)', paddingBottom: '10px' }}>
                O ENIGMA DO REDATOR
              </h3>
              <div style={{ backgroundColor: 'rgba(0,0,0,0.03)', padding: '20px', border: '1px inset var(--border-color)', fontFamily: 'Courier New, Courier, monospace' }}>
                <p style={{ fontStyle: 'italic', marginBottom: '15px' }}>
                  {dailyGames ? dailyGames.enigma?.question : "Carregando o enigma dos arquivos..."}
                </p>
                {dailyGames && (
                  <details style={{ cursor: 'pointer', borderTop: '1px dashed var(--border-color)', paddingTop: '10px' }}>
                    <summary style={{ fontWeight: 'bold' }}>Ver a Resposta</summary>
                    <p style={{ marginTop: '10px', textTransform: 'uppercase', fontWeight: 'bold', color: '#a00' }}>{dailyGames.enigma?.answer}</p>
                  </details>
                )}
              </div>
            </section>

            <section style={{ marginBottom: '40px' }}>
              <h3 className="section-title" style={{ fontSize: '1.5rem', textAlign: 'left', borderBottom: '2px solid var(--border-color)', paddingBottom: '10px' }}>
                DESAFIO LÓGICO
              </h3>
              <div style={{ padding: '15px', border: '1px solid var(--border-color)' }}>
                <p>
                  {dailyGames ? dailyGames.logic?.question : "Buscando nos arquivos do redator..."}
                </p>
                
                {dailyGames && (
                  <div style={{ marginTop: '15px' }}>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <input 
                        type="text" 
                        value={logicAnswer}
                        onChange={(e) => setLogicAnswer(e.target.value)}
                        placeholder="Sua resposta..."
                        style={{ flex: 1, padding: '8px', border: '1px solid var(--border-color)', fontFamily: 'Courier New, monospace' }}
                      />
                      <button onClick={checkLogicAnswer} className="btn-send" style={{ padding: '8px 15px', fontSize: '0.9rem' }}>ENVIAR</button>
                    </div>

                    {logicResult.show && (
                      <div style={{ marginTop: '10px', padding: '10px', backgroundColor: logicResult.isCorrect ? '#e6ffe6' : '#ffe6e6', border: `1px solid ${logicResult.isCorrect ? '#0a0' : '#a00'}` }}>
                        <strong style={{ color: logicResult.isCorrect ? '#080' : '#a00' }}>
                          {logicResult.isCorrect ? "Correto! Redação impressionada." : "Incorreto. Tente novamente ou desista."}
                        </strong>
                      </div>
                    )}

                    <details style={{ cursor: 'pointer', marginTop: '15px', backgroundColor: '#fff', padding: '10px', border: '1px solid #ccc' }}>
                      <summary style={{ outline: 'none' }}>Revisar os arquivos (Resposta Oficial)</summary>
                      <p style={{ marginTop: '10px', fontWeight: 'bold' }}>{dailyGames.logic?.answer}</p>
                    </details>
                  </div>
                )}
              </div>
            </section>

            <section>
              <h3 className="section-title" style={{ fontSize: '1.5rem', textAlign: 'left', borderBottom: '2px solid var(--border-color)', paddingBottom: '10px' }}>
                QUIZ DO DIA
              </h3>
              <div style={{ padding: '15px' }}>
                <p style={{ fontWeight: 'bold', marginBottom: '10px' }}>Pergunta da Edição:</p>
                <p>{dailyGames ? dailyGames.quiz?.question : "Aguardando perguntas do telegrafo..."}</p>
                
                {dailyGames && (
                  <div style={{ marginTop: '15px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {dailyGames.quiz?.options.map((opt: string, idx: number) => {
                        const letter = ['A', 'B', 'C', 'D'][idx];
                        return (
                          <label key={idx} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', padding: '5px', backgroundColor: selectedQuizOption === letter ? 'rgba(0,0,0,0.05)' : 'transparent', border: selectedQuizOption === letter ? '1px dashed var(--border-color)' : '1px solid transparent' }}>
                            <input 
                              type="radio" 
                              name="quiz_option" 
                              value={letter}
                              checked={selectedQuizOption === letter}
                              onChange={(e) => setSelectedQuizOption(e.target.value)}
                            />
                            <span><strong>{letter})</strong> {opt}</span>
                          </label>
                        );
                      })}
                    </div>
                    
                    <button 
                      onClick={checkQuizAnswer} 
                      disabled={!selectedQuizOption}
                      className="btn-send" 
                      style={{ marginTop: '15px', padding: '10px', width: '100%', opacity: selectedQuizOption ? 1 : 0.5 }}
                    >
                      VERIFICAR GABARITO
                    </button>

                    {quizResult.show && (
                      <div style={{ marginTop: '15px', padding: '15px', backgroundColor: quizResult.isCorrect ? '#e6ffe6' : '#ffe6e6', border: `1px solid ${quizResult.isCorrect ? '#0a0' : '#a00'}` }}>
                        <h4 style={{ color: quizResult.isCorrect ? '#080' : '#a00', margin: '0 0 10px 0' }}>
                          {quizResult.isCorrect ? "RESPOSTA CORRETA!" : "RESPOSTA INCORRETA!"}
                        </h4>
                        <p style={{ margin: 0, fontSize: '0.9rem' }}>
                          <strong>A reposta era {dailyGames.quiz?.correct_option}:</strong> {dailyGames.quiz?.explanation}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>

          </article>

          {/* Coluna Direita: Visuais */}
          <article className="side-column" style={{ borderLeft: '1px solid var(--border-color)', paddingLeft: '40px' }}>
            
            <section style={{ marginBottom: '40px' }}>
              <h3 className="section-title" style={{ fontSize: '1.5rem', textAlign: 'center', borderBottom: '2px solid var(--border-color)', paddingBottom: '10px' }}>
                TIRINHA CÔMICA
              </h3>
              <p className="subtitle" style={{ fontSize: '0.9rem' }}>Nossa dose diária de humor importado.</p>
              
              <div style={{ width: '100%', minHeight: '200px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '2px dashed var(--border-color)', padding: '15px', backgroundColor: '#fff' }}>
                <h4 style={{ marginBottom: '15px', fontWeight: 'bold', textTransform: 'uppercase' }}>{comicTitle}</h4>
                {comicUrl ? (
                  <img src={comicUrl} alt={comicTitle} style={{ maxWidth: '100%', height: 'auto', filter: 'grayscale(100%) contrast(1.2)' }} />
                ) : (
                  <p>Aguardando o ilustrador terminar o rascunho...</p>
                )}
                <p style={{ fontSize: '0.7rem', marginTop: '15px', color: '#666', fontStyle: 'italic' }}>*Fonte: XKCD Comics (cortesia do ilustrador internacional)</p>
              </div>
            </section>

            <section>
              <h3 className="section-title" style={{ fontSize: '1.5rem', textAlign: 'center', borderBottom: '2px solid var(--border-color)', paddingBottom: '10px' }}>
                PALAVRAS CRUZADAS
              </h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '15px', padding: '0 10px' }}>
                <div style={{ width: '45%' }}>
                  <strong style={{ display: 'block', borderBottom: '1px dotted var(--border-color)', marginBottom: '5px' }}>HORIZONTAIS</strong>
                  <ul style={{ listStyleType: 'none', padding: 0, margin: 0 }}>
                    <li><strong>1.</strong> Algo que passa sem você ver.</li>
                    <li><strong>3.</strong> Porções de terra no mar.</li>
                    <li><strong>4.</strong> Satélite natural da Terra.</li>
                  </ul>
                </div>
                <div style={{ width: '45%' }}>
                  <strong style={{ display: 'block', borderBottom: '1px dotted var(--border-color)', marginBottom: '5px' }}>VERTICAIS</strong>
                  <ul style={{ listStyleType: 'none', padding: 0, margin: 0 }}>
                    <li><strong>1.</strong> Onde a aranha mora.</li>
                    <li><strong>2.</strong> Um famoso Taj na Índia.</li>
                  </ul>
                </div>
              </div>
              
              <div style={{ textAlign: 'center', padding: '20px', border: cwModal.isCorrect ? '3px solid #6b8e23' : '1px solid var(--border-color)', backgroundColor: cwModal.isCorrect ? '#f5f7dc' : 'rgba(0,0,0,0.02)', display: 'flex', flexDirection: 'column', alignItems: 'center', transition: 'all 0.3s ease' }}>
                
                <div style={{ width: '100%', maxWidth: '300px', aspectRatio: '1/1', backgroundColor: '#333', border: cwModal.isCorrect ? '3px solid #6b8e23' : '3px solid #333', display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1px', transition: 'all 0.3s ease' }}>
                  {crosswordGrid.map((row, r) => 
                    row.map((cell, c) => (
                      <div key={`${r}-${c}`} style={{ backgroundColor: cell === ' ' ? '#333' : '#fff', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {cell !== ' ' && (
                          <input 
                            id={`cw-${r}-${c}`}
                            type="text" 
                            maxLength={1}
                            autoComplete="off"
                            spellCheck="false"
                            autoCorrect="off"
                            data-lpignore="true"
                            value={userGrid[r][c]}
                            onChange={(e) => handleCrosswordChange(r, c, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(r, c, e)}
                            style={{ 
                              width: '100%', height: '100%', textAlign: 'center', 
                              border: 'none', outline: 'none', fontSize: '2rem', 
                              textTransform: 'uppercase', fontFamily: 'Courier New, monospace',
                              backgroundColor: 'transparent',
                              color: cwModal.isCorrect ? '#4a6b13' : 'inherit',
                              fontWeight: 'bold', padding: 0, margin: 0
                            }}
                          />
                        )}
                        {/* Numeração das dicas (estilo de cruzadinha real) */}
                        {r === 0 && c === 0 && <span style={{position:'absolute', top:'0', left:'2px', fontSize:'0.8rem', fontWeight: 'bold', color: '#555', pointerEvents: 'none'}}>1</span>}
                        {r === 0 && c === 2 && <span style={{position:'absolute', top:'0', left:'2px', fontSize:'0.8rem', fontWeight: 'bold', color: '#555', pointerEvents: 'none'}}>2</span>}
                        {r === 2 && c === 0 && <span style={{position:'absolute', top:'0', left:'2px', fontSize:'0.8rem', fontWeight: 'bold', color: '#555', pointerEvents: 'none'}}>3</span>}
                        {r === 4 && c === 2 && <span style={{position:'absolute', top:'0', left:'2px', fontSize:'0.8rem', fontWeight: 'bold', color: '#555', pointerEvents: 'none'}}>4</span>}
                      </div>
                    ))
                  )}
                </div>
                
                <button 
                  onClick={checkCrossword}
                  style={{ marginTop: '20px', padding: '10px 20px', backgroundColor: 'var(--text-color)', color: 'var(--bg-color)', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
                  VERIFICAR RESPOSTAS
                </button>
              </div>

              {cwModal.show && (
                <div 
                  onClick={() => setCwModal({...cwModal, show: false})}
                  style={{
                    position: 'fixed',
                    top: 0, left: 0, width: '100vw', height: '100vh',
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex', justifyContent: 'center', alignItems: 'center',
                    zIndex: 9999,
                    cursor: 'pointer'
                  }}
                >
                  <div 
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      padding: '30px', 
                      backgroundColor: '#fff', 
                      border: `3px solid ${cwModal.isCorrect ? '#6b8e23' : '#a00'}`,
                      boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
                      maxWidth: '400px',
                      width: '90%',
                      textAlign: 'center',
                      cursor: 'default',
                      display: 'flex', flexDirection: 'column', gap: '15px'
                    }}
                  >
                    <h4 style={{ color: cwModal.isCorrect ? '#4a6b13' : '#a00', margin: 0, fontSize: '1.5rem', fontWeight: 'bold' }}>
                      {cwModal.isCorrect ? "SUCESSO!" : "OPS!"}
                    </h4>
                    <p style={{ margin: 0, fontSize: '1.1rem' }}>
                      {cwModal.message}
                    </p>
                    <button 
                      onClick={() => setCwModal({...cwModal, show: false})}
                      style={{ 
                        marginTop: '10px', padding: '10px 20px', 
                        backgroundColor: cwModal.isCorrect ? '#6b8e23' : '#a00', 
                        color: '#fff', border: 'none', cursor: 'pointer', 
                        fontWeight: 'bold', fontSize: '1rem', alignSelf: 'center'
                      }}>
                      FECHAR
                    </button>
                  </div>
                </div>
              )}
            </section>

          </article>
        </div>
      </main>

      <footer className="newspaper-footer">
        <hr className="double-line" />
        <div className="footer-content">
          <span>© 2026 The Daily Bugle</span>
          <span>Caderno de Entretenimento</span>
          <span>Contact • Privacy Policy • Terms of Use</span>
        </div>
      </footer>
    </div>
  );
}
