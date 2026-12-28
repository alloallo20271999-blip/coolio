import { useEffect, useMemo, useState } from 'react';
import './honor-main.css';
import { useGetProducts, getGetProductsQueryKey } from '@workspace/api-client-react';
import { Link, useLocation } from 'wouter';
import { ArrowRight, Bell, Search, X, Eye, EyeOff } from 'lucide-react';
import { BottomNav, photo, useTitle } from '../lib/ui';
import { fcfa, str } from '../lib/api';
import { useAccount } from '../lib/session';
import HomeNotification from '../components/HomeNotification';
import './honor-reference.css';

function SearchPanel() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [, navigate] = useLocation();
  const prods = useGetProducts({ query: { staleTime: 30_000, queryKey: getGetProductsQueryKey(), enabled: open } });
  const hits = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    return (prods.data || []).filter((product) => product.active && JSON.stringify(product.data).toLowerCase().includes(term)).slice(0, 5);
  }, [prods.data, q]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="hm-search-wrap">
      <button className="hm-icon-button" onClick={() => setOpen((value) => !value)} aria-label={open ? 'Fermer la recherche' : 'Rechercher'} aria-expanded={open} data-testid="button-search">
        {open ? <X size={20} /> : <Search size={20} />}
      </button>
      {open && (
        <form className="hm-search-popover" role="search" onSubmit={(event) => { event.preventDefault(); navigate('/products'); setOpen(false); }}>
          <div className="hm-search-field">
            <Search size={17} aria-hidden="true" />
            <input autoFocus value={q} onChange={(event) => setQ(event.target.value)} placeholder="Rechercher un produit" aria-label="Rechercher un produit" data-testid="input-search" />
            <button type="button" aria-label="Fermer la recherche" onClick={() => setOpen(false)}><X size={17} /></button>
          </div>
          {q.trim() && <ul>
            {prods.isLoading && <li className="hm-result-state">Recherche…</li>}
            {prods.isError && <li className="hm-result-state">Catalogue indisponible</li>}
            {prods.isSuccess && hits.length === 0 && <li className="hm-result-state">Aucun résultat</li>}
            {hits.map((product) => <li key={product.id}><Link href="/products" onClick={() => setOpen(false)} data-testid={`link-search-${product.id}`}>{str(product.data.name) || 'Produit'}</Link></li>)}
          </ul>}
        </form>
      )}
    </div>
  );
}

export default function Home({ notif = false }: { notif?: boolean }) {
  useTitle(notif ? 'Notifications' : 'Accueil HONOR');
  const [location] = useLocation();
  const [notificationOpen, setNotificationOpen] = useState(true);
  const account = useAccount();
  const [hideMoney, setHideMoney] = useState(false);
  useEffect(() => { setNotificationOpen(true); }, [location, notif]);

  const shortcuts = [
    ['/recharge', 'Recharger', 'honor-200-smart-crop.png', 'recharge', 'Ajouter des fonds'],
    ['/withdraw', 'Retrait', 'honor-400-lite-crop.png', 'withdraw', 'Retirer des fonds'],
    ['/attendance', 'Présence', 'honor-400-pro-crop.png', 'attendance', 'Présence quotidienne'],
    ['/support', 'Service client', 'honor-magic7-silver-cutout.png', 'support', 'Aide et accompagnement'],
  ] as const;

  return (
    <main className="honor-main-page hm-home" data-testid="page-home">
      {notificationOpen && <HomeNotification onClose={() => {
        setNotificationOpen(false);
        requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('[data-testid="button-bell"]')?.focus());
      }} />}
      <header className="hm-header">
        <Link href="/home" onClick={() => setNotificationOpen(true)} className="hm-wordmark" aria-label="HONOR, accueil" data-testid="link-brand">HONOR</Link>
        <div className="hm-header-actions">
          <SearchPanel />
          <button className="hm-icon-button" onClick={() => setNotificationOpen(true)} aria-label="Notifications" data-testid="button-bell"><Bell size={20} strokeWidth={1.9} /></button>
        </div>
      </header>

      <div className="hm-home-content">
        <Link href="/products" className="hm-home-hero" aria-label="Découvrir les produits HONOR" data-testid="link-buy">
          <img src={photo('honor/premium/honor-magic7-studio.webp')} alt="Téléphone HONOR Magic7 sur décor de studio sombre" />
          <div className="hm-hero-copy"><h1>Nouveauté</h1><p>Meilleure plateforme</p><span className="hm-hero-arrow">Explorer les produits <ArrowRight size={15} /></span></div>
        </Link>

        <section aria-labelledby="hm-shortcuts-heading">
          <div className="hm-section-heading">
            <h2 id="hm-shortcuts-heading">Services rapides</h2>
            <p>Accès à votre espace</p>
          </div>
          <nav className="hm-service-grid" aria-label="Raccourcis du compte">
            {shortcuts.map(([href, label, Icon, id, detail]) => (
              <Link key={href} href={href} className="hm-service hm-photo-shortcut" data-testid={`link-${id}`}>
                <span className="hm-shortcut-photo"><img src={photo(`honor/${Icon}`)} alt="" /></span>
                <span>{label}<small>{detail}</small></span>
              </Link>
            ))}
          </nav>
        </section>

        <section className="hm-home-finances" aria-label="Situation du compte">
          <article className="hm-home-finance hm-home-finance-laptop">
            <img src={photo('honor/premium/honor-magicbook-art14.webp')} alt="" />
            <div><strong>{hideMoney ? '••••••' : fcfa(account.balance)}</strong><span>Solde du compte</span></div>
          </article>
          <article className="hm-home-finance hm-home-finance-watch">
            <img src={photo('honor/premium/honor-watch5.webp')} alt="" />
            <div><strong>{hideMoney ? '••••••' : fcfa(account.income)}</strong><span>Revenu cumulé</span></div>
          </article>
          <button className="hm-money-toggle" onClick={() => setHideMoney((v) => !v)} aria-label={hideMoney ? 'Afficher les montants' : 'Masquer les montants'} aria-pressed={hideMoney} data-testid="button-home-privacy">{hideMoney ? <EyeOff size={15} /> : <Eye size={15} />}</button>
        </section>
        <Link href="/tasks" className="hm-home-campaign" data-testid="link-tasks">
          <img src={photo('honor/premium/honor-camera-lifestyle.webp')} alt="Téléphone HONOR photographié face à un paysage de montagne" />
          <span className="hm-campaign-copy"><small>HONOR GLOBAL</small><strong>La technologie<br />en mouvement.</strong><span>Aller au Centre de tâches <ArrowRight size={14} /></span></span>
        </Link>
      </div>
      <BottomNav onHome={() => setNotificationOpen(true)} />
    </main>
  );
}
