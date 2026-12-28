import React, { useState } from "react";
import "../../../../../../pages/missions.css";

const img = "/__mockup/images/sct-scooter/";

const INV_MISSIONS = [
  { id: "invite-3", title: "Invitez 3 investisseurs de niveau 1", target: 3, current: 0, reward_fcfa: 1000 },
  { id: "invite-10", title: "Invitez 10 investisseurs de niveau 1", target: 10, current: 0, reward_fcfa: 3000 },
  { id: "invite-30", title: "Invitez 30 investisseurs de niveau 1", target: 30, current: 0, reward_fcfa: 10000 },
];

const VIP_MISSIONS = [
  { id: "purchase-vip4", title: "Achetez le produit VIP4", target: 1, current: 0, reward_fcfa: 500 },
  { id: "purchase-vip5", title: "Achetez le produit VIP5", target: 1, current: 0, reward_fcfa: 1000 },
  { id: "purchase-vip6", title: "Achetez le produit VIP6", target: 1, current: 0, reward_fcfa: 2500 },
];

const fmt = (n: number) => new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(n);

export function Missions() {
  const [tab, setTab] = useState<"invitation" | "vip">("invitation");
  const rows = tab === "invitation" ? INV_MISSIONS : VIP_MISSIONS;

  return (
    <div className="btl-missions-page sct-missions-page">
      <main className="missions-app">
        <section className="missions-hero" aria-labelledby="page-title">
          <div className="missions-hero-bg" aria-hidden="true">
            <img className="missions-skyline" src={img + "sct-night-skyline.png"} alt="" />
            <div className="missions-hero-vignette" />
            <div className="missions-hero-slash" />
          </div>

          <header className="missions-topbar">
            <a className="back-link" href="#retour" onClick={(e) => e.preventDefault()} aria-label="Retour à l’équipe">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5.5-6.5 6.5 6.5 6.5" /></svg>
            </a>
            <div className="sct-chrome-brand" aria-label="SCT Scooter">
              <span className="sct-chrome-sct">SCT<i className="sct-chrome-arc" aria-hidden="true" /></span>
              <span className="sct-chrome-sub">SCOOTER</span>
            </div>
            <span className="topbar-spacer" aria-hidden="true" />
          </header>

          <div className="missions-hero-body">
            <div className="missions-hero-copy">
              <div className="missions-title-row">
                <span className="missions-target-badge" aria-hidden="true">
                  <svg viewBox="0 0 48 48">
                    <defs>
                      <linearGradient id="sctTargetRingMock" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#ffe18d" />
                        <stop offset="50%" stopColor="#ff8c14" />
                        <stop offset="100%" stopColor="#c94300" />
                      </linearGradient>
                    </defs>
                    <circle cx="22" cy="26" r="16" fill="none" stroke="url(#sctTargetRingMock)" strokeWidth="3.6" />
                    <circle cx="22" cy="26" r="10.2" fill="none" stroke="url(#sctTargetRingMock)" strokeWidth="3" />
                    <circle cx="22" cy="26" r="4.2" fill="#ffae34" />
                    <path d="M23 25 38 10" stroke="#ffe7a3" strokeWidth="3" strokeLinecap="round" />
                    <path d="M32 9h7v7l-3.5-2.5L32 9Z" fill="#ff9818" />
                    <path d="M36 6l5 1-1 5-4-6Z" fill="#ffd978" />
                  </svg>
                </span>
                <h1 id="page-title">Missions</h1>
              </div>
              <p className="eyebrow">
                <i className="eyebrow-line" aria-hidden="true" />
                <span>SCT · RÉCOMPENSES</span>
                <i className="eyebrow-line" aria-hidden="true" />
              </p>
              <p className="intro-copy">Remplissez les objectifs et réclamez vos récompenses.</p>
            </div>

            <div className="missions-hero-vehicle" aria-hidden="true">
              <img className="missions-scooter-img" src={img + "sct-orange-scooter.png"} alt="" />
            </div>
          </div>
        </section>

        <nav className="mission-tabs" aria-label="Types de mission">
          <div className="mission-tabs-frame">
            <a
              className={`mission-tab${tab === "invitation" ? " is-active" : ""}`}
              href="#invitations"
              onClick={(e) => { e.preventDefault(); setTab("invitation"); }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="8" r="3" />
                <circle cx="6.2" cy="9.5" r="2.2" />
                <circle cx="17.8" cy="9.5" r="2.2" />
                <path d="M6.8 18.5v-1.2c0-2.4 2.3-4.1 5.2-4.1s5.2 1.7 5.2 4.1v1.2H6.8ZM2.5 18.5v-.9c0-1.6 1.3-2.9 3.2-3.2M21.5 18.5v-.9c0-1.6-1.3-2.9-3.2-3.2" />
              </svg>
              <span>Invitations</span>
            </a>
            <a
              className={`mission-tab${tab === "vip" ? " is-active" : ""}`}
              href="#vip"
              onClick={(e) => { e.preventDefault(); setTab("vip"); }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3.5 17.5 2.5 8l5 3.5L12 5.5l4.5 6 5-3.5-1 9.5h-17Z" />
                <path d="M4.5 20h15" />
              </svg>
              <span>Achats VIP</span>
            </a>
          </div>
        </nav>

        <section className="reward-summary-wrap" aria-label="Total des récompenses réclamées">
          <div className="reward-summary">
            <svg className="summary-laurel is-left" viewBox="0 0 28 54" aria-hidden="true">
              <path d="M22 48C10 40 6 24 14 6" fill="none" stroke="#ffad32" strokeWidth="1.9" strokeLinecap="round" />
              <path d="M12 11c-5 0-7 3-6 6 4 0 7-2 6-6Zm-2 9.5c-5 0-7 3-6 6 4 0 7-2 6-6Zm1 9.5c-5 1-6 4-5 7 4-1 7-3 5-7Zm4 9c-4 2-5 5-3 7 4-1 6-4 3-7Z" fill="#ffc44d" />
            </svg>
            <div className="summary-gift" aria-hidden="true">
              <svg viewBox="0 0 64 58">
                <defs>
                  <linearGradient id="giftBoxDarkMock" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#22364c" />
                    <stop offset="55%" stopColor="#0e1b29" />
                    <stop offset="100%" stopColor="#071019" />
                  </linearGradient>
                  <linearGradient id="giftRibbonMock" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fff0a8" />
                    <stop offset="45%" stopColor="#ffa21f" />
                    <stop offset="100%" stopColor="#cf4e00" />
                  </linearGradient>
                </defs>
                <ellipse cx="32" cy="52" rx="22" ry="4.5" fill="rgba(255,130,0,0.38)" />
                <polygon points="10,22 32,29 32,51 10,43" fill="url(#giftBoxDarkMock)" stroke="#4c6b88" strokeWidth="0.9" />
                <polygon points="54,22 32,29 32,51 54,43" fill="#091522" stroke="#3c5a75" strokeWidth="0.9" />
                <polygon points="8,17 32,24 56,17 32,10" fill="#1b2f44" stroke="#6d8fad" strokeWidth="0.9" />
                <polygon points="8,17 32,24 32,29 8,22" fill="#132436" />
                <polygon points="56,17 32,24 32,29 56,22" fill="#0b1826" />
                <polygon points="18,24.8 24,26.8 24,48.2 18,46" fill="url(#giftRibbonMock)" />
                <polygon points="40,26.8 46,24.8 46,46 40,48.2" fill="url(#giftRibbonMock)" />
                <polygon points="17,14.5 23,12.7 47,19.7 41,21.5" fill="url(#giftRibbonMock)" />
                <polygon points="41,12.7 47,14.5 23,21.5 17,19.7" fill="url(#giftRibbonMock)" />
                <path d="M32 16c-5-8-14-8-12-2 1.5 4 8 3.5 12 2Z" fill="url(#giftRibbonMock)" />
                <path d="M32 16c5-8 14-8 12-2-1.5 4-8 3.5-12 2Z" fill="url(#giftRibbonMock)" />
                <circle cx="32" cy="16" r="3.2" fill="#fff2b8" />
              </svg>
            </div>
            <span className="summary-divider" aria-hidden="true" />
            <div className="summary-copy">
              <span className="summary-label">Récompenses réclamées</span>
              <strong className="summary-amount">
                <span className="summary-currency">FCFA</span>
                <span className="summary-value">0</span>
              </strong>
            </div>
            <svg className="summary-laurel is-right" viewBox="0 0 28 54" aria-hidden="true">
              <path d="M6 48C18 40 22 24 14 6" fill="none" stroke="#ffad32" strokeWidth="1.9" strokeLinecap="round" />
              <path d="M16 11c5 0 7 3 6 6-4 0-7-2-6-6Zm2 9.5c5 0 7 3 6 6-4 0-7-2-6-6Zm-1 9.5c5 1 6 4 5 7-4-1-7-3-5-7Zm-4 9c4 2 5 5 3 7-4-1-6-4-3-7Z" fill="#ffc44d" />
            </svg>
          </div>
        </section>

        <section className="mission-section" aria-labelledby="milestones-title">
          <div className="section-heading">
            <div className="section-heading-left">
              <span className="section-slashes" aria-hidden="true"><i /><i /><i /></span>
              <p className="section-eyebrow">VOTRE PARCOURS</p>
            </div>
            <div className="section-heading-right">
              <span className="section-bars" aria-hidden="true"><i /><i /><i /><i /></span>
              <h2 id="milestones-title">Les paliers</h2>
            </div>
          </div>

          <div className="mission-list">
            {rows.map((m, i) => (
              <div className="mission-card-frame" key={m.id}>
                <article className="mission-card">
                  <div className="mission-card-top">
                    <div className="mission-left-col">
                      <h3 className="mission-title">Tâche {i + 1}</h3>
                      <span className="mission-icon-pod" aria-hidden="true">
                        <svg viewBox="0 0 24 24">
                          {tab === "vip" ? (
                            <>
                              <path d="M3.5 17.5 2.5 8l5 3.5L12 5.5l4.5 6 5-3.5-1 9.5h-17Z" />
                              <path d="M4.5 20h15" />
                            </>
                          ) : (
                            <>
                              <circle cx="12" cy="8" r="3" />
                              <circle cx="6" cy="9.5" r="2.2" />
                              <circle cx="18" cy="9.5" r="2.2" />
                              <path d="M6.5 19v-1.2c0-2.5 2.4-4.3 5.5-4.3s5.5 1.8 5.5 4.3V19H6.5Z" />
                              <path d="M2.5 18.5v-.8c0-1.6 1.3-2.9 3.1-3.2M21.5 18.5v-.8c0-1.6-1.3-2.9-3.1-3.2" />
                            </>
                          )}
                        </svg>
                      </span>
                    </div>
                    <div className="mission-right-col">
                      <div className="mission-desc-row">
                        <p className="mission-description">
                          {m.title} pour obtenir : <strong className="mission-reward">FCFA {fmt(m.reward_fcfa)}</strong>
                        </p>
                      </div>
                      <div className="mission-mid-row">
                        <div className="mission-metrics">
                          <div className="mission-metric"><strong>{m.current}</strong><span>Actuel</span></div>
                          <div className="mission-metric"><strong>{m.target}</strong><span>Objectif</span></div>
                          <div className="mission-metric"><strong>0%</strong><span>Progression</span></div>
                        </div>
                        <button type="button" className="mission-action" disabled>En cours</button>
                      </div>
                    </div>
                  </div>
                  <div className="mission-progress-row">
                    <div className="mission-progress-track">
                      <div className="mission-progress-fill" style={{ width: "0%" }} />
                    </div>
                    <span className="mission-progress-pct">0%</span>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </section>

        <footer className="missions-footer-wrap">
          <div className="missions-footer">
            <span className="footer-brand">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" /><path d="M12 10.5v5.5M12 7.5h.01" /></svg>
              <strong>SCT</strong>
            </span>
            <span className="footer-sep" aria-hidden="true" />
            <span className="footer-note">Les récompenses sont attribuées une seule fois par palier.</span>
          </div>
        </footer>
      </main>
    </div>
  );
}
