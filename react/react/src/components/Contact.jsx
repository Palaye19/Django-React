import { useState } from "react";

const style = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .contact-root {
    min-height: 100vh;
    font-family: 'Poppins', sans-serif;
    background: #f8f7ff;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 48px 16px;
    position: relative;
    overflow: hidden;
  }

  .blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.45;
    pointer-events: none;
  }
  .blob-1 {
    width: 420px; height: 420px;
    background: radial-gradient(circle, #c7b8ff 0%, #a78bfa 60%, transparent 100%);
    top: -100px; right: 5%;
    animation: drift 8s ease-in-out infinite alternate;
  }
  .blob-2 {
    width: 300px; height: 300px;
    background: radial-gradient(circle, #fbcfe8 0%, #f9a8d4 60%, transparent 100%);
    bottom: -60px; left: 5%;
    animation: drift 10s ease-in-out infinite alternate-reverse;
  }
  @keyframes drift {
    from { transform: translate(0, 0) scale(1); }
    to   { transform: translate(20px, 30px) scale(1.07); }
  }

  .card {
    background: rgba(255,255,255,0.82);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border: 1px solid rgba(255,255,255,0.6);
    border-radius: 28px;
    box-shadow: 0 24px 64px rgba(100,80,200,0.10), 0 2px 12px rgba(0,0,0,0.06);
    padding: 52px 48px 44px;
    width: 100%;
    max-width: 580px;
    position: relative;
    z-index: 1;
    animation: fadeUp 0.6s cubic-bezier(0.22,1,0.36,1) both;
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(32px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .card-title {
    font-family: 'Syne', sans-serif;
    font-size: 48px;
    font-weight: 700;
    color: #1a1033;
    text-align: center;
    letter-spacing: -0.02em;
    line-height: 1.1;
  }

  .card-subtitle {
    text-align: center;
    color: #7c6fa0;
    font-size: 0.97rem;
    font-weight: 300;
    margin-top: 10px;
    margin-bottom: 36px;
    line-height: 1.6;
  }

  .row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 18px;
  }

  label {
    font-size: 0.82rem;
    font-weight: 500;
    color: #3d2f6e;
    letter-spacing: 0.01em;
  }

  input, textarea {
    width: 100%;
    padding: 13px 16px;
    border: 1.5px solid #e2daf5;
    border-radius: 12px;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.95rem;
    color: #1a1033;
    background: rgba(255,255,255,0.9);
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
    resize: vertical;
  }
  input::placeholder, textarea::placeholder {
    color: #bfb8d9;
  }
  input:focus, textarea:focus {
    border-color: #7c3aed;
    box-shadow: 0 0 0 3.5px rgba(124,58,237,0.12);
  }

  textarea {
    min-height: 120px;
  }

  .checkbox-row {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 4px;
    margin-bottom: 22px;
  }

  .checkbox-row input[type="checkbox"] {
    width: 17px;
    height: 17px;
    accent-color: #7c3aed;
    border-radius: 4px;
    cursor: pointer;
    flex-shrink: 0;
  }

  .checkbox-row label {
    font-size: 0.86rem;
    color: #7c6fa0;
    cursor: pointer;
    font-weight: 400;
  }
  .checkbox-row label a {
    color: #7c3aed;
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  .btn {
    width: 100%;
    padding: 15px;
    border: none;
    border-radius: 14px;
    background: linear-gradient(135deg, #6d28d9 0%, #7c3aed 50%, #8b5cf6 100%);
    color: #fff;
    font-family: 'Syne', sans-serif;
    font-size: 1rem;
    font-weight: 600;
    letter-spacing: 0.02em;
    cursor: pointer;
    transition: transform 0.15s, box-shadow 0.2s, opacity 0.2s;
    box-shadow: 0 6px 24px rgba(109,40,217,0.28);
  }
  .btn:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 10px 32px rgba(109,40,217,0.38);
  }
  .btn:active:not(:disabled) {
    transform: translateY(0);
  }
  .btn:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }

  .success-banner {
    background: linear-gradient(120deg, #d1fae5, #a7f3d0);
    border: 1px solid #6ee7b7;
    color: #065f46;
    border-radius: 12px;
    padding: 14px 18px;
    text-align: center;
    font-size: 0.95rem;
    font-weight: 500;
    margin-bottom: 18px;
    animation: fadeUp 0.4s ease both;
  }

  @media (max-width: 520px) {
    .card { padding: 36px 22px 32px; }
    .card-title { font-size: 2rem; }
    .row { grid-template-columns: 1fr; gap: 0; }
  }
`;

export default function ContactPage() {
  const [form, setForm] = useState({
    prenom: "", nom: "", email: "", telephone: "", message: "", politique: false,
  });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = () => {
    if (!form.prenom || !form.email || !form.message || !form.politique) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSent(true);
      setForm({ prenom: "", nom: "", email: "", telephone: "", message: "", politique: false });
    }, 1200);
  };

  return (
    <>
      <style>{style}</style>
      <div className="contact-root">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="card">
          <h1 className="card-title">Contactez-nous</h1>
          <p className="card-subtitle">
            Que ce soit pour une question ou une collaboration,<br />
            nous serions ravis de vous lire.
          </p>

          {sent && (
            <div className="success-banner">
              ✓ Votre message a bien été envoyé ! Nous vous répondrons rapidement.
            </div>
          )}

          <div className="row">
            <div className="field">
              <label htmlFor="prenom">Prénom</label>
              <input
                id="prenom" name="prenom" type="text"
                placeholder="Camille"
                value={form.prenom} onChange={handleChange}
              />
            </div>
            <div className="field">
              <label htmlFor="nom">Nom</label>
              <input
                id="nom" name="nom" type="text"
                placeholder="Dupont"
                value={form.nom} onChange={handleChange}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="email">Adresse e-mail</label>
            <input
              id="email" name="email" type="email"
              placeholder="votrenom@entreprise.com"
              value={form.email} onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="message">Message</label>
            <textarea
              id="message" name="message"
              placeholder="Écrivez votre message ici..."
              value={form.message} onChange={handleChange}
            />
          </div>

          <button
            className="btn"
            onClick={handleSubmit}
            disabled={loading || !form.prenom || !form.email || !form.message}
          >
            {loading ? "Envoi en cours…" : "Envoyer le message"}
          </button>

          <br /> <br />

          <a href="/" className="mt-3 flex justify-center text-purple-800 font-medium text-md"> ← Retour sur la page d'acceuil </a>
        </div>
      </div>
    </>
  );
}