import { useState, type ComponentProps } from 'react';
import { Link } from 'wouter';
import { Search } from 'lucide-react';
import { getGetOwnedProductsQueryKey, useGetOwnedProducts } from '@workspace/api-client-react';
import type AthlonProducts from '../pages/AthlonProducts';
import { BottomNav, ErrorBox, Loading, photo, useTitle } from '../lib/ui';
import { fcfa, str } from '../lib/api';
import { athlonProductImage } from '../lib/athlonProductImage';

export default function HonorProducts(p: ComponentProps<typeof AthlonProducts>) {
  useTitle('Produits');
  const [term, setTerm] = useState('');
  const owned = useGetOwnedProducts({ query: { queryKey: getGetOwnedProductsQueryKey(), staleTime: 15_000 } });
  const products = p.products.filter(v => str(v.data.name).toLocaleLowerCase().includes(term.trim().toLocaleLowerCase()));
  return <main className="honor-page" style={{ background: '#fff' }}>
    <header className="honor-product-head"><h1>Tous les produits</h1><div className="honor-stats">
      <Link className="honor-stat" href="/products/active" data-testid="link-active-products"><span data-testid="text-product-quantity">{owned.data ? owned.data.quantity : '—'}</span><small>Mes produits &gt;</small></Link>
      <Link className="honor-stat" href="/history" data-testid="link-product-income"><span data-testid="text-product-income">{owned.data ? fcfa(owned.data.income) : '—'}</span><small>Revenu total &gt;</small></Link>
    </div></header>
    {owned.isError && <ErrorBox text="Résumé des produits indisponible." onRetry={() => owned.refetch()} />}
    <label className="honor-search"><Search size={16} aria-hidden="true" /><input type="search" className="honor-input" aria-label="Rechercher un produit" placeholder="Rechercher un produit" value={term} onChange={e => setTerm(e.target.value)} data-testid="input-product-search" /></label>
    <section className="honor-product-list" aria-label="Catalogue des produits">
      {p.loading && <Loading label="Chargement des produits…" />}
      {p.error && <ErrorBox text={p.error} onRetry={p.retry} />}
      {!p.loading && !p.error && products.length === 0 && <p className="honor-empty" data-testid="text-no-products">{term ? 'Aucun produit ne correspond à votre recherche.' : 'Aucun produit disponible pour le moment.'}</p>}
      {!p.loading && !p.error && products.map(product => <article className="honor-product" key={product.id} data-testid={`product-${product.id}`}>
        <img src={athlonProductImage(product.data, photo(''))} alt={str(product.data.name)} loading="lazy" />
        <div><h2>{str(product.data.name)}</h2><p>Prix : <span className="honor-price">{fcfa(Number(product.data.price))}</span></p>
          <p>Jours de revenus : <span className="honor-price">{product.data.duration_days == null ? '—' : str(product.data.duration_days)}</span></p>
          <p>Revenu quotidien : <span className="honor-price">{product.data.daily_income == null ? '—' : fcfa(Number(product.data.daily_income))}</span></p>
          <p>Revenu total : <span className="honor-price">{product.data.total_income == null ? '—' : fcfa(Number(product.data.total_income))}</span></p>
        </div>
        <button className="honor-buy" type="button" onClick={() => p.onSelect(product)} aria-label={`Acheter ${str(product.data.name)}`} data-testid={`button-detail-${product.id}`}>ACHETER</button>
      </article>)}
    </section><BottomNav />{p.children}
  </main>;
}
