import {Await, Link, useLoaderData} from 'react-router';
import type {Route} from './+types/_index';
import {Suspense} from 'react';
import type {RecommendedProductsQuery} from 'storefrontapi.generated';
import {
  creators,
  renderLabCollections,
  renderLabProducts,
  roomTiles,
  type RenderLabCollection,
} from '~/lib/renderLabContent';

export const meta: Route.MetaFunction = () => {
  return [
    {title: 'Render-Lab | Metal prints for the worlds you love'},
    {
      name: 'description',
      content:
        'Shop bold metal wall art, limited drops, artist collections, and custom poster prints from Render-Lab.',
    },
  ];
};

export function loader({context}: Route.LoaderArgs) {
  const recommendedProducts = Promise.resolve()
    .then(() => context.storefront.query(RECOMMENDED_PRODUCTS_QUERY))
    .catch((error: Error) => {
      console.error(error);
      return null;
    });

  return {recommendedProducts};
}

export default function Homepage() {
  const data = useLoaderData<typeof loader>();

  return (
    <div className="rl-home">
      <section className="promo-strip" aria-label="Store promotion">
        <span>New season drop is live</span>
        <strong>Up to 35% off multi-print bundles</strong>
        <span>Free magnetic mounting kit with every order</span>
      </section>

      <section className="rl-hero carousel-hero" aria-label="Featured drops">
        <div className="hero-slides">
          {heroSlides.map((slide) => (
            <article className="hero-slide" key={slide.title}>
              <div className="hero-copy">
                <p className="eyebrow">{slide.eyebrow}</p>
                <h1>{slide.title}</h1>
                <p>{slide.copy}</p>
                <div className="hero-actions">
                  <Link to={slide.primaryHref} className="primary-action">
                    {slide.primary}
                  </Link>
                  <Link to={slide.secondaryHref} className="secondary-action">
                    {slide.secondary}
                  </Link>
                </div>
              </div>
              <div
                className="hero-showcase"
                aria-label="Featured Render-Lab prints"
              >
                {renderLabProducts.slice(0, 3).map((print) => (
                  <Link
                    to={print.href}
                    className="floating-print"
                    key={print.title}
                  >
                    <img src={print.image} alt={print.title} />
                    <span>{print.title}</span>
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="quick-links" aria-label="Popular categories">
        {quickLinks.map((item) => (
          <Link to={item.href} key={item.title}>
            {item.title}
          </Link>
        ))}
      </section>

      <section className="editorial-grid" aria-labelledby="featured-worlds">
        <div className="section-heading">
          <p className="eyebrow">Shop by mood</p>
          <h2 id="featured-worlds">Find your next wall piece</h2>
        </div>
        <div className="tile-grid">
          {renderLabCollections.map((tile) => (
            <FeatureTile tile={tile} key={tile.title} />
          ))}
        </div>
      </section>

      <section className="product-rail" aria-labelledby="trending-now">
        <div className="section-heading row-heading">
          <div>
            <p className="eyebrow">Trending now</p>
            <h2 id="trending-now">Collector favorites</h2>
          </div>
          <Link to="/collections/all">View all</Link>
        </div>
        <Suspense fallback={<FallbackProducts />}>
          <Await resolve={data.recommendedProducts}>
            {(response) =>
              response?.products.nodes.length ? (
                <ShopifyProducts products={response} />
              ) : (
                <FallbackProducts />
              )
            }
          </Await>
        </Suspense>
      </section>

      <ProductRail
        eyebrow="Fresh from the lab"
        title="New arrivals"
        href="/collections/new-arrivals"
        products={renderLabProducts.slice(1, 5)}
      />

      <section className="split-feature">
        <div>
          <p className="eyebrow">Limited release</p>
          <h2>Small-batch metal prints with gallery-grade finish</h2>
          <p>
            Numbered runs, sharp color, and a magnetic mount that keeps the wall
            clean. Built for the spaces where your favorite worlds live.
          </p>
          <Link to="/collections/limited-editions" className="primary-action">
            Explore limited editions
          </Link>
        </div>
        <img
          src="https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1200&q=80"
          alt="Geometric neon artwork on a dark gallery wall"
        />
      </section>

      <section className="creator-spotlight">
        <div className="section-heading">
          <p className="eyebrow">Creator spotlight</p>
          <h2>Meet the artists shaping the wall</h2>
        </div>
        <div className="creator-grid">
          {creators.map((creator) => (
            <Link to={creator.href} className="creator-card" key={creator.name}>
              <img src={creator.image} alt={creator.name} />
              <span>{creator.style}</span>
              <strong>{creator.name}</strong>
            </Link>
          ))}
        </div>
      </section>

      <section className="room-inspiration">
        <div className="section-heading row-heading">
          <div>
            <p className="eyebrow">Room inspiration</p>
            <h2>Style the print before it ships</h2>
          </div>
          <Link to="/blogs/inspiration">Read guides</Link>
        </div>
        <div className="room-grid">
          {roomTiles.map((tile) => (
            <Link to={tile.href} className="room-tile" key={tile.title}>
              <img src={tile.image} alt={tile.title} />
              <strong>{tile.title}</strong>
            </Link>
          ))}
        </div>
      </section>

      <section className="trust-strip" aria-label="Service promises">
        <span>Magnetic mounting kit included</span>
        <span>30-day returns</span>
        <span>Secure Shopify checkout</span>
        <span>Printed on rigid metal panels</span>
      </section>

      <section className="custom-band">
        <div>
          <p className="eyebrow">Your image, our metal</p>
          <h2>Turn personal art into a Render-Lab print</h2>
          <p>
            Upload a poster, illustration, cover, or photo and preview it across
            sizes before checkout.
          </p>
        </div>
        <Link to="/pages/custom-prints" className="secondary-action">
          Start a custom order
        </Link>
      </section>

      <section className="newsletter-band">
        <p className="eyebrow">Drop alerts</p>
        <h2>Get the next limited release before it sells out</h2>
        <form>
          <input type="email" placeholder="Email address" aria-label="Email" />
          <button type="submit">Sign up</button>
        </form>
      </section>
    </div>
  );
}

function FeatureTile({tile}: {tile: RenderLabCollection}) {
  return (
    <Link to={tile.href} className="feature-tile">
      <img src={tile.image} alt="" />
      <span>{tile.eyebrow}</span>
      <strong>{tile.title}</strong>
    </Link>
  );
}

function ProductRail({
  eyebrow,
  title,
  href,
  products,
}: {
  eyebrow: string;
  title: string;
  href: string;
  products: typeof renderLabProducts;
}) {
  return (
    <section className="product-rail" aria-labelledby={title}>
      <div className="section-heading row-heading">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 id={title}>{title}</h2>
        </div>
        <Link to={href}>View all</Link>
      </div>
      <div className="rl-products">
        {products.map((product) => (
          <Link to={product.href} className="rl-product" key={product.title}>
            {product.badge ? <em>{product.badge}</em> : null}
            <img src={product.image} alt={product.title} />
            <span>{product.artist}</span>
            <strong>{product.title}</strong>
            <small>
              {product.compareAt ? <s>{product.compareAt}</s> : null}{' '}
              {product.price}
            </small>
          </Link>
        ))}
      </div>
    </section>
  );
}

function ShopifyProducts({products}: {products: RecommendedProductsQuery}) {
  return (
    <div className="rl-products">
      {products.products.nodes.map((product) => (
        <Link
          to={`/products/${product.handle}`}
          className="rl-product"
          key={product.id}
        >
          {product.featuredImage ? (
            <img
              src={product.featuredImage.url}
              alt={product.featuredImage.altText || product.title}
            />
          ) : null}
          <span>Render-Lab collection</span>
          <strong>{product.title}</strong>
          <small>
            From {product.priceRange.minVariantPrice.amount}{' '}
            {product.priceRange.minVariantPrice.currencyCode}
          </small>
        </Link>
      ))}
    </div>
  );
}

function FallbackProducts() {
  return (
    <div className="rl-products">
      {renderLabProducts.slice(0, 4).map((product) => (
        <Link to={product.href} className="rl-product" key={product.title}>
          {product.badge ? <em>{product.badge}</em> : null}
          <img src={product.image} alt={product.title} />
          <span>{product.artist}</span>
          <strong>{product.title}</strong>
          <small>
            {product.compareAt ? <s>{product.compareAt}</s> : null}{' '}
            {product.price}
          </small>
        </Link>
      ))}
    </div>
  );
}

const quickLinks = [
  {title: 'Gaming', href: '/collections/gaming'},
  {title: 'Movies', href: '/collections/movies'},
  {title: 'Anime', href: '/collections/anime'},
  {title: 'Sci-fi', href: '/collections/sci-fi'},
  {title: 'Nature', href: '/collections/nature'},
  {title: 'Abstract', href: '/collections/abstract'},
  {title: 'Custom', href: '/pages/custom-prints'},
];

const heroSlides = [
  {
    eyebrow: 'Metal art made for collectors',
    title: 'Wall Art That Gets You',
    copy:
      'Premium metal prints for gaming rooms, movie walls, anime corners, music dens, and custom spaces that deserve more than paper.',
    primary: 'Shop bestsellers',
    primaryHref: '/collections/bestsellers',
    secondary: 'Create custom print',
    secondaryHref: '/pages/custom-prints',
  },
  {
    eyebrow: 'Limited drop',
    title: 'Rare runs. No blank walls.',
    copy:
      'Numbered releases, creator capsules, and new art drops built for collectors who move fast.',
    primary: 'Shop limited drops',
    primaryHref: '/collections/limited-editions',
    secondary: 'Meet creators',
    secondaryHref: '/creators',
  },
  {
    eyebrow: 'Room inspiration',
    title: 'Build the mood first',
    copy:
      'Shop by room, palette, finish, and frame-free display style with clean magnetic mounting.',
    primary: 'Explore room ideas',
    primaryHref: '/blogs/inspiration',
    secondary: 'Shop new arrivals',
    secondaryHref: '/collections/new-arrivals',
  },
];

const RECOMMENDED_PRODUCTS_QUERY = `#graphql
  fragment RecommendedProduct on Product {
    id
    title
    handle
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    featuredImage {
      id
      url
      altText
      width
      height
    }
  }
  query RecommendedProducts ($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    products(first: 4, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        ...RecommendedProduct
      }
    }
  }
` as const;
