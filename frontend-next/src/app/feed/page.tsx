"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { apiUrl } from "@/lib/api";

interface News {
  site: string;
  title: string;
  url: string;
  tema?: string;
}

export default function FeedPage() {
  const [newsFeed, setNewsFeed] = useState<News[]>([]);
  const [displayedNewsCount, setDisplayedNewsCount] = useState(20);
  const [loading, setLoading] = useState(true);
  const [selectedTema, setSelectedTema] = useState("todos");
  const [errorMsg, setErrorMsg] = useState("");

  const fetchFullFeed = async () => {
      try {
        // Chama a rota "all" que vai disparar todos os scrapers de todas as categorias ao mesmo tempo
        setErrorMsg("");
        const response = await fetch(apiUrl("/news/all"));
        const data = await response.json();
        
        if (data && data.length > 0) {
          // Remove duplicadas caso algum scraper sobreponha a mesma matéria
          const uniqueNews = data.reduce((acc: News[], current: News) => {
            const x = acc.find(item => item.title === current.title);
            if (!x) {
              return acc.concat([current]);
            } else {
              return acc;
            }
          }, []);

          // Dá uma misturada simples (shuffle) pra não ficar dezenas de matérias de "esportes" em seguida, por exemplo.
          const shuffled = uniqueNews.sort(() => 0.5 - Math.random());
          setNewsFeed(shuffled);
        }
      } catch (err) {
        console.error("Erro ao buscar o acervo completo da timeline:", err);
        setErrorMsg("Não consegui carregar a timeline. Confira se o backend está ligado.");
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    fetchFullFeed();
  }, []);

  const handleVerMais = () => {
    // Se a exibição atual + 20 ultrapassar o array, fazemos um novo request pra API e somamos 
    if (displayedNewsCount + 20 >= newsFeed.length) {
      fetchFullFeed();
    }
    setDisplayedNewsCount(prev => prev + 20);
  };

  return (
    <div className="newspaper-container" style={{ maxWidth: '800px' }}>
      <header className="newspaper-header" style={{ marginBottom: '10px' }}>
        <h1>TIMELINE DO BUGLE</h1>
        <hr className="double-line" />
      </header>

      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <Link href="/" className="btn-send" style={{ textDecoration: 'none', display: 'inline-block' }}>
          &#8592; VOLTAR PARA A CAPA
        </Link>
      </div>

      <main className="newspaper-content">
        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '20px' }}>
          {["todos", "geral", "urgente", "politica", "economia", "tecnologia", "esportes"].map((tema) => (
            <button
              key={tema}
              className="btn-ver-mais"
              onClick={() => setSelectedTema(tema)}
              style={{ width: 'auto', padding: '8px 12px', backgroundColor: selectedTema === tema ? 'var(--text-color)' : 'transparent', color: selectedTema === tema ? 'var(--bg-color)' : 'inherit' }}
            >
              {tema.toUpperCase()}
            </button>
          ))}
        </div>

        {errorMsg && <p style={{ textAlign: 'center', color: '#a00', fontWeight: 'bold' }}>{errorMsg}</p>}

        {loading ? (
          <p style={{ textAlign: 'center', fontStyle: 'italic', fontFamily: '"Courier New", Courier, monospace' }}>
            O telegrafista está conectando os cabos... aguarde.
          </p>
        ) : (
          <div className="timeline-container" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {newsFeed.length > 0 ? (
              newsFeed
                .filter((news) => selectedTema === "todos" || news.tema === selectedTema)
                .slice(0, displayedNewsCount)
                .map((news, idx) => (
                <div 
                  key={idx} 
                  className="timeline-card" 
                  style={{
                    backgroundColor: '#fffaf0',
                    border: '1px solid var(--border-color)',
                    padding: '20px',
                    boxShadow: '2px 2px 0px rgba(0,0,0,0.1)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', borderBottom: '1px dashed var(--border-color)', paddingBottom: '5px' }}>
                    <span style={{ fontWeight: 'bold', fontFamily: '"Courier New", Courier, monospace', fontSize: '0.9rem' }}>
                      {news.site}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: '#555', textTransform: 'uppercase' }}>
                      {news.tema || 'PLANTÃO'}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.4rem', fontFamily: '"Playfair Display", "Times New Roman", serif', margin: '10px 0' }}>
                    <a href={news.url} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>
                      {news.title}
                    </a>
                  </h3>
                  <a href={news.url} target="_blank" rel="noreferrer" style={{ color: 'var(--border-color)', fontSize: '0.9rem', fontWeight: 'bold', textDecoration: 'underline' }}>
                    LER MATÉRIA COMPLETA
                  </a>
                </div>
              ))
            ) : (
              <p style={{ textAlign: 'center' }}>Nenhuma notícia encontrada nos cabos do telégrafo hoje.</p>
            )}
            
            {newsFeed.length > displayedNewsCount && (
              <button 
                className="btn-ver-mais" 
                onClick={handleVerMais} 
                style={{ marginTop: '20px', padding: '15px' }}
              >
                VER MAIS NOTÍCIAS DA BOBINA...
              </button>
            )}

            {!loading && newsFeed.length > 0 && newsFeed.length <= displayedNewsCount && (
              <p style={{textAlign: "center", fontStyle: "italic", fontSize: "0.8rem", color: "#666", marginTop: '20px'}}>
                -- Fim da Bobina --
              </p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
