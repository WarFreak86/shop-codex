import {Await, Link, redirect, useLoaderData} from 'react-router';
import type {Route} from './+types/products.$handle';
import {
  getSelectedProductOptions,
  Analytics,
  useOptimisticVariant,
  getProductOptions,
  getAdjacentAndFirstAvailableVariants,
  useSelectedOptionInUrlParam,
} from '@shopify/hydrogen';
import {ProductPrice} from '~/components/ProductPrice';
import {ProductForm} from '~/components/ProductForm';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {Suspense} from 'react';
import type {RecommendedProductsQuery} from 'storefrontapi.generated';
import {renderLabProducts} from '~/lib/renderLabContent';

export const meta: Route.MetaFunction = ({data}) => {
  return [
    {title: `Render-Lab | ${data?.product.title ?? ''}`},
    {
      rel: 'canonical',
      href: `/products/${data?.product.handle}`,
    },
  ];
};

export async function loader(args: Route.LoaderArgs) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  return {...deferredData, ...criticalData};
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({context, params, request}: Route.LoaderArgs) {
  const {handle} = params;
  const {storefront} = context;

  if (!handle) {
    throw new Error('Expected product handle to be defined');
  }

  const [{product}] = await Promise.all([
    storefront.query(PRODUCT_QUERY, {
      variables: {handle, selectedOptions: getSelectedProductOptions(request)},
    }),
    // Add other queries here, so that they are loaded in parallel
  ]);

  if (!product?.id) {
    throw new Response(null, {status: 404});
  }

  // The API handle might be localized, so redirect to the localized handle
  redirectIfHandleIsLocalized(request, {handle, data: product});

  return {
    product,
  };
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: Route.LoaderArgs) {
  const relatedProducts = context.storefront
    .query(RELATED_PRODUCTS_QUERY)
    .catch((error: Error) => {
      console.error(error);
      return null;
    });

  return {relatedProducts};
}

export default function Product() {
  const {product, relatedProducts} = useLoaderData<typeof loader>();

  // Optimistically selects a variant with given available variant information
  const selectedVariant = useOptimisticVariant(
    product.selectedOrFirstAvailableVariant,
    getAdjacentAndFirstAvailableVariants(product),
  );

  // Sets the search param to the selected variant without navigation
  // only when no search params are set in the url
  useSelectedOptionInUrlParam(selectedVariant.selectedOptions);

  // Get the product options array
  const productOptions = getProductOptions({
    ...product,
    selectedOrFirstAvailableVariant: selectedVariant,
  });

  const {title, descriptionHtml} = product;
  const productImages: Array<{
    id?: string | null;
    url: string;
    altText?: string | null;
  }> = product.images.nodes.length
    ? product.images.nodes
    : selectedVariant?.image
      ? [selectedVariant.image]
      : [];

  return (
    <div className="product-page">
      <section className="product">
        <div className="product-gallery">
          {productImages.map((image) => (
            <img
              key={image.id || image.url}
              src={image.url}
              alt={image.altText || title}
            />
          ))}
        </div>
      <div className="product-main">
        <p className="eyebrow">{product.vendor || 'Render-Lab print'}</p>
        <h1>{title}</h1>
        {selectedVariant?.compareAtPrice ? <span className="sale-pill">Sale</span> : null}
        <ProductPrice
          price={selectedVariant?.price}
          compareAtPrice={selectedVariant?.compareAtPrice}
        />
        <div className="finish-options" aria-label="Finish options">
          <strong>Canvas finish</strong>
          <div>
            <button type="button">Matte metal</button>
            <button type="button">Gloss metal</button>
            <button type="button">Textured depth</button>
          </div>
        </div>
        <div className="finish-options" aria-label="Size options">
          <strong>Size</strong>
          <div>
            <button type="button">M</button>
            <button type="button">L</button>
            <button type="button">XL</button>
          </div>
        </div>
        <ProductForm
          productOptions={productOptions}
          selectedVariant={selectedVariant}
        />
        {selectedVariant?.availableForSale ? (
          <Link to="/cart" className="dynamic-checkout">
            Checkout with Shopify
          </Link>
        ) : null}
        <div className="product-accordions">
          <details open>
            <summary>Description</summary>
            <div dangerouslySetInnerHTML={{__html: descriptionHtml}} />
          </details>
          <details>
            <summary>Shipping</summary>
            <p>Ships protected with tracking. Multi-print orders qualify for bundle savings.</p>
          </details>
          <details>
            <summary>Returns</summary>
            <p>Return eligible prints within 30 days in original condition.</p>
          </details>
        </div>
      </div>
      </section>
      <section className="room-preview">
        <div>
          <p className="eyebrow">Room preview</p>
          <h2>See the scale before it lands</h2>
          <p>Large metal prints anchor a room best when the center sits around eye level with clean negative space around the art.</p>
        </div>
        {productImages[0] ? <img src={productImages[0].url} alt="" /> : null}
      </section>
      <section className="product-rail">
        <div className="section-heading row-heading">
          <div>
            <p className="eyebrow">Related products</p>
            <h2>More from Render-Lab</h2>
          </div>
          <Link to="/collections/all">View all</Link>
        </div>
        <Suspense fallback={<RecentlyViewed />}>
          <Await resolve={relatedProducts}>
            {(response) =>
              response?.products.nodes.length ? (
                <RelatedProducts products={response} />
              ) : (
                <RecentlyViewed />
              )
            }
          </Await>
        </Suspense>
      </section>
      <RecentlyViewed />
      <Analytics.ProductView
        data={{
          products: [
            {
              id: product.id,
              title: product.title,
              price: selectedVariant?.price.amount || '0',
              vendor: product.vendor,
              variantId: selectedVariant?.id || '',
              variantTitle: selectedVariant?.title || '',
              quantity: 1,
            },
          ],
        }}
      />
    </div>
  );
}

function RelatedProducts({products}: {products: RecommendedProductsQuery}) {
  return (
    <div className="rl-products">
      {products.products.nodes.map((product) => (
        <Link to={`/products/${product.handle}`} className="rl-product" key={product.id}>
          {product.featuredImage ? (
            <img src={product.featuredImage.url} alt={product.featuredImage.altText || product.title} />
          ) : null}
          <span>Related print</span>
          <strong>{product.title}</strong>
          <small>{product.priceRange.minVariantPrice.amount} {product.priceRange.minVariantPrice.currencyCode}</small>
        </Link>
      ))}
    </div>
  );
}

function RecentlyViewed() {
  return (
    <section className="product-rail recently-viewed">
      <div className="section-heading">
        <p className="eyebrow">Recently viewed</p>
        <h2>Keep comparing</h2>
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
  );
}

const PRODUCT_VARIANT_FRAGMENT = `#graphql
  fragment ProductVariant on ProductVariant {
    availableForSale
    compareAtPrice {
      amount
      currencyCode
    }
    id
    image {
      __typename
      id
      url
      altText
      width
      height
    }
    price {
      amount
      currencyCode
    }
    product {
      title
      handle
    }
    selectedOptions {
      name
      value
    }
    sku
    title
    unitPrice {
      amount
      currencyCode
    }
  }
` as const;

const PRODUCT_FRAGMENT = `#graphql
  fragment Product on Product {
    id
    title
    vendor
    handle
    descriptionHtml
    description
    encodedVariantExistence
    encodedVariantAvailability
    options {
      name
      optionValues {
        name
        firstSelectableVariant {
          ...ProductVariant
        }
        swatch {
          color
          image {
            previewImage {
              url
            }
          }
        }
      }
    }
    selectedOrFirstAvailableVariant(selectedOptions: $selectedOptions, ignoreUnknownOptions: true, caseInsensitiveMatch: true) {
      ...ProductVariant
    }
    adjacentVariants (selectedOptions: $selectedOptions) {
      ...ProductVariant
    }
    seo {
      description
      title
    }
    images(first: 6) {
      nodes {
        id
        url
        altText
        width
        height
      }
    }
  }
  ${PRODUCT_VARIANT_FRAGMENT}
` as const;

const PRODUCT_QUERY = `#graphql
  query Product(
    $country: CountryCode
    $handle: String!
    $language: LanguageCode
    $selectedOptions: [SelectedOptionInput!]!
  ) @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      ...Product
    }
  }
  ${PRODUCT_FRAGMENT}
` as const;

const RELATED_PRODUCTS_QUERY = `#graphql
  fragment RelatedProduct on Product {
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
  query RelatedProducts ($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    products(first: 4, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        ...RelatedProduct
      }
    }
  }
` as const;
