import { Link } from 'wouter';
import { useConfig } from '../lib/session';
import { HonorShell } from '../components/HonorShell';
import { ErrorBox, Loading, photo } from '../lib/ui';
import { errMsg } from '../lib/api';
import './honor-reference.css';

const lines = (t?: string) => (t || '').split(/\n+/).map((x) => x.trim()).filter(Boolean);
const PARAGRAPHS = [
  'HONOR est une marque de terminaux intelligents qui propose des téléphones, des tablettes, des ordinateurs et des accessoires connectés.',
  'Les séries Magic, Number et X couvrent différents usages, avec des produits axés sur le design, la photographie, les performances et la connectivité.',
  'Cet espace vous permet de consulter votre compte, les produits du catalogue, les informations de votre équipe et vos opérations. Les prix, les revenus et les durées applicables sont indiqués dans les détails des produits et dans le règlement de la plateforme.',
  'Avant toute opération, consultez les conditions affichées dans l’application. Pour toute question concernant votre compte, utilisez les coordonnées du service client disponibles dans la rubrique dédiée.',
];

export function About() {
  const config = useConfig();
  const t = lines(config.data?.site?.about_text);
  return <HonorShell title="À propos de nous">
    {config.isLoading ? <Loading /> : config.isError ? <ErrorBox text={errMsg(config.error)} onRetry={() => config.refetch()} /> : <article className="honor-about-copy honor-about-reference" data-testid="text-about">
      <figure className="honor-about-brand-visual">
        <img src={photo('honor/premium/honor-life-store.webp')} alt="Intérieur lumineux d’un espace HONOR, présenté comme illustration de marque" />
        <figcaption>Un univers de produits et de services connectés.</figcaption>
      </figure>
      {(t.length ? t : PARAGRAPHS).map((text, i) => <p key={i}>{text}</p>)}
      <figure className="honor-about-camera-visual honor-about-design-visual">
        <img src={photo('honor/premium/honor-magic7-studio.webp')} alt="Finition argentée et module photo du téléphone HONOR Magic7 Pro" />
        <figcaption>Les finitions et le module photo du HONOR Magic7 Pro.</figcaption>
      </figure>
      <nav style={{ display: 'grid', gap: 10, marginTop: 24 }} aria-label="Pour aller plus loin">
        <Link href="/products" data-testid="link-about-products">Voir les produits</Link>
        <Link href="/support" data-testid="link-about-support">Service client</Link>
        <Link href="/rules" data-testid="link-about-rules">Règlement</Link>
      </nav>
    </article>}
  </HonorShell>;
}
