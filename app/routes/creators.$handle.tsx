import {Link, useParams} from 'react-router';
import type {Route} from './+types/creators.$handle';
import {creators, renderLabProducts} from '~/lib/renderLabContent';

export const meta: Route.MetaFunction = ({params}) => [
  {title: `Render-Lab | ${params.handle ?? 'Creator'}`},
];

export default function CreatorDetailPage() {
  const {handle} = useParams();
  const creator =
    creators.find((item) => item.href.endsWith(handle || '')) || creators[0];

  return (
    <main className="content-page">
      <section className="creator-profile">
        <img src={creator.image} alt={creator.name} />
        <div>
          <p className="eyebrow">Featured creator</p>
          <h1>{creator.name}</h1>
          <p>{creator.style}</p>
          <Link to="/collections/artist-drops" className="primary-action">
            Shop artist drops
          </Link>
        </div>
      </section>
      <section className="rl-products creator-products">
        {renderLabProducts.slice(0, 4).map((product) => (
          <Link to={product.href} className="rl-product" key={product.title}>
            <img src={product.image} alt={product.title} />
            <span>{product.artist}</span>
            <strong>{product.title}</strong>
            <small>{product.price}</small>
          </Link>
        ))}
      </section>
    </main>
  );
}
