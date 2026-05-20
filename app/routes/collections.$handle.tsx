import {Form, Link, redirect, useLoaderData, useSearchParams} from 'react-router';
import type {Route} from './+types/collections.$handle';
import {CartForm, getPaginationVariables, Analytics, Image, Money} from '@shopify/hydrogen';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import type {ProductItemFragment} from 'storefrontapi.generated';
import {renderLabProducts} from '~/lib/renderLabContent';

type CollectionCardProduct = ProductItemFragment & {
  compareAtPriceRange?: {
    minVariantPrice: ProductItemFragment['priceRange']['minVariantPrice'];
  };
  variants: {
    nodes: {
      id: string;
      availableForSale: boolean;
    }[];
  };
};

export const meta: Route.MetaFunction = ({data}) => {
  return [{title: `Render-Lab | ${data?.collection.title ?? ''}`}];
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
  const url = new URL(request.url);
  const sort = url.searchParams.get('sort') || 'featured';
  const paginationVariables = getPaginationVariables(request, {
    pageBy: 12,
  });

  if (!handle) {
    throw redirect('/collections');
  }

  const [{collection}] = await Promise.all([
    storefront.query(COLLECTION_QUERY, {
      variables: {
        handle,
        ...getSortVariables(sort),
        ...paginationVariables,
      } as any,
      // Add other queries here, so that they are loaded in parallel
    }),
  ]);

  if (!collection) {
    throw new Response(`Collection ${handle} not found`, {
      status: 404,
    });
  }

  // The API handle might be localized, so redirect to the localized handle
  redirectIfHandleIsLocalized(request, {handle, data: collection});

  return {
    collection,
  };
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: Route.LoaderArgs) {
  return {};
}

export default function Collection() {
  const {collection} = useLoaderData<typeof loader>();
  const [params] = useSearchParams();
  const view = params.get('view') === 'list' ? 'list' : 'grid';

  return (
    <div className={`collection collection-${view}`}>
      <section className="collection-hero">
        <div>
          <p className="eyebrow">Render-Lab collection</p>
          <h1>{collection.title}</h1>
          <p className="collection-description">
            {collection.description ||
              'Curated metal prints with sharp color, clean mounting, and room-ready finishes.'}
          </p>
        </div>
      </section>

      <section className="collection-toolbar" aria-label="Collection controls">
        <Form method="get" className="collection-controls">
          <label>
            Filter
            <select name="filter" defaultValue={params.get('filter') || ''}>
              <option value="">All prints</option>
              <option value="sale">On sale</option>
              <option value="limited">Limited drops</option>
              <option value="new">New arrivals</option>
            </select>
          </label>
          <label>
            Sort
            <select name="sort" defaultValue={params.get('sort') || 'featured'}>
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
            </select>
          </label>
          <input type="hidden" name="view" value={view} />
          <button type="submit">Apply</button>
        </Form>
        <div className="view-toggle" aria-label="View options">
          <Link to="?view=grid">Grid</Link>
          <Link to="?view=list">List</Link>
        </div>
      </section>

      <PaginatedResourceSection<ProductItemFragment>
        connection={collection.products}
        resourcesClassName="products-grid"
      >
        {({node: product, index}) => (
          <>
            {index === 4 ? <CollectionPromoTile /> : null}
            <CollectionProductCard
              key={product.id}
              product={product as CollectionCardProduct}
              loading={index < 8 ? 'eager' : undefined}
            />
          </>
        )}
      </PaginatedResourceSection>
      <Analytics.CollectionView
        data={{
          collection: {
            id: collection.id,
            handle: collection.handle,
          },
        }}
      />
    </div>
  );
}

function CollectionProductCard({
  product,
  loading,
}: {
  product: CollectionCardProduct;
  loading?: 'eager' | 'lazy';
}) {
  const variant = product.variants.nodes[0];
  const compareAt = product.compareAtPriceRange?.minVariantPrice;
  const onSale = compareAt && Number(compareAt.amount) > Number(product.priceRange.minVariantPrice.amount);

  return (
    <article className="collection-product-card">
      <Link to={`/products/${product.handle}`} prefetch="intent">
        {onSale ? <em>Sale</em> : null}
        {product.featuredImage ? (
          <Image
            alt={product.featuredImage.altText || product.title}
            aspectRatio="4/5"
            data={product.featuredImage}
            loading={loading}
            sizes="(min-width: 60em) 25vw, 50vw"
          />
        ) : null}
        <strong>{product.title}</strong>
        <span>
          <Money data={product.priceRange.minVariantPrice} />
          {onSale && compareAt ? (
            <>
              {' '}
              <s>
                <Money data={compareAt} />
              </s>
            </>
          ) : null}
        </span>
      </Link>
      {variant?.id ? (
        <CartForm
          route="/cart"
          action={CartForm.ACTIONS.LinesAdd}
          inputs={{lines: [{merchandiseId: variant.id, quantity: 1}]}}
        >
          <button type="submit" disabled={!variant.availableForSale}>
            {variant.availableForSale ? 'Quick add' : 'Sold out'}
          </button>
        </CartForm>
      ) : null}
    </article>
  );
}

function CollectionPromoTile() {
  const product = renderLabProducts[3];
  return (
    <Link to="/collections/limited-editions" className="collection-promo-tile">
      <img src={product.image} alt="" />
      <span>Limited drop</span>
      <strong>Numbered metal runs are moving fast</strong>
    </Link>
  );
}

function getSortVariables(sort: string) {
  if (sort === 'newest') return {sortKey: 'CREATED', reverse: true};
  if (sort === 'price-low') return {sortKey: 'PRICE', reverse: false};
  if (sort === 'price-high') return {sortKey: 'PRICE', reverse: true};
  return {sortKey: 'COLLECTION_DEFAULT', reverse: false};
}

const PRODUCT_ITEM_FRAGMENT = `#graphql
  fragment MoneyProductItem on MoneyV2 {
    amount
    currencyCode
  }
  fragment ProductItem on Product {
    id
    handle
    title
    featuredImage {
      id
      altText
      url
      width
      height
    }
    priceRange {
      minVariantPrice {
        ...MoneyProductItem
      }
      maxVariantPrice {
        ...MoneyProductItem
      }
    }
    compareAtPriceRange {
      minVariantPrice {
        ...MoneyProductItem
      }
    }
    variants(first: 1) {
      nodes {
        id
        availableForSale
      }
    }
  }
` as const;

// NOTE: https://shopify.dev/docs/api/storefront/2022-04/objects/collection
const COLLECTION_QUERY = `#graphql
  ${PRODUCT_ITEM_FRAGMENT}
  query Collection(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
    $sortKey: ProductCollectionSortKeys
    $reverse: Boolean
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      id
      handle
      title
      description
      products(
        first: $first,
        last: $last,
        before: $startCursor,
        after: $endCursor,
        sortKey: $sortKey,
        reverse: $reverse
      ) {
        nodes {
          ...ProductItem
        }
        pageInfo {
          hasPreviousPage
          hasNextPage
          endCursor
          startCursor
        }
      }
    }
  }
` as const;
