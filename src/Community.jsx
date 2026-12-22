import React, { useEffect, useState } from "react";

export const CONTACT_EMAIL = "coradi.maddaloni@gmail.com";
const WELCOME_KEY = "arquivo-trevas-welcome-v1";

function shouldWelcome() {
  try {
    return localStorage.getItem(WELCOME_KEY) !== "1";
  } catch {
    return true;
  }
}

export function WelcomeNotice() {
  const [visible, setVisible] = useState(shouldWelcome);
  useEffect(() => {
    if (!visible) return;
    try {
      localStorage.setItem(WELCOME_KEY, "1");
    } catch {
      // The notice still works when browser storage is unavailable.
    }
  }, [visible]);
  if (!visible) return null;
  return (
    <aside className="welcome-note" aria-labelledby="welcome-title">
      <div>
        <h2 id="welcome-title">Bem-vindo ao Arquivo das Trevas</h2>
        <p>
          Este acervo independente é feito de fã para fã. Encontrou um erro ou
          quer sugerir algo? <a href="#/contato">Entre em contato</a>.
        </p>
      </div>
      <button
        className="icon-button"
        aria-label="Fechar aviso de boas-vindas"
        onClick={() => setVisible(false)}
      >
        ×
      </button>
    </aside>
  );
}

export function ContactPage({ onBack }) {
  return (
    <section
      className="about-page contact-page"
      aria-labelledby="contact-title"
    >
      <a className="back-link" href="#" onClick={onBack}>
        ← Voltar ao acervo
      </a>
      <div className="eyebrow">DE FÃ PARA FÃ</div>
      <h1 id="contact-title">Entre em contato</h1>
      <p>
        Encontrou um problema, tem uma dica ou uma ideia? Vou adorar receber sua
        mensagem e conversar sobre como melhorar o Arquivo das Trevas.
      </p>
      <div className="contact-card">
        <span className="eyebrow">ESCREVA PARA</span>
        <a className="contact-email" href={`mailto:${CONTACT_EMAIL}`}>
          {CONTACT_EMAIL}
        </a>
        <p>
          Use este e-mail para compartilhar sugestões, apontar erros ou contar o
          que gostaria de encontrar no acervo.
        </p>
        <a className="button button-primary" href={`mailto:${CONTACT_EMAIL}`}>
          Enviar e-mail ↗
        </a>
      </div>
      <p>Este projeto é feito de fã para fã. Sua contribuição é bem-vinda!</p>
    </section>
  );
}
