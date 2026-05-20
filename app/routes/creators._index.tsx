import {Link} from 'react-router';
import type {Route} from './+types/creators._index';
import {creators, renderLabProducts} from '~/lib/renderLabContent';

export const meta: Route.MetaFunction = () => [
  {title: 'Render-Lab | Featured creators'},
];

export default function CreatorsPage() {
  return (
    <main className="content-page">
      <section className="content-hero">
        <p className="eyebrow">Artists and creators</p>
        <h1>Creator capsules for rooms with a point of view.</h1>
        <p>
          Explore featured artists, signature styles, and collections designed
          specifically for metal print display.
        </p>
      </section>
      <section className="creator-grid content-grid">
        {creators.map((creator) => (
          <Link to={creator.href} className="creator-card" key={creator.name}>
            <img src={creator.image} alt={creator.name} />
            <span>{creator.style}</span>
            <strong>{creator.name}</strong>
          </Link>
        ))}
      </section>
      <section className="product-rail">
        <div className="section-heading">
          <p className="eyebrow">Creator picks</p>
          <h2>Prints with signature style</h2>
        </div>
        <div className="rl-products">
          {renderLabProducts.slice(0, 4).map((product) => (
            <Link to={product.href} className="rl-product" key={product.title}>
              <img src={product.image} alt={product.title} />
              <span>{product.artist}</span>
              <strong>{product.title}</strong>
              <small>{product.price}</small>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
