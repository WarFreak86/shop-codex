import {Suspense} from 'react';
import {Await, NavLink, useAsyncValue} from 'react-router';
import {
  type CartViewPayload,
  useAnalytics,
  useOptimisticCart,
} from '@shopify/hydrogen';
import type {HeaderQuery, CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';

interface HeaderProps {
  header: HeaderQuery;
  cart: Promise<CartApiQueryFragment | null>;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
}

type Viewport = 'desktop' | 'mobile';

export function Header({
  header,
  isLoggedIn,
  cart,
  publicStoreDomain,
}: HeaderProps) {
  const {menu} = header;
  return (
    <header className="header">
      <NavLink className="brand-mark" prefetch="intent" to="/" end>
        <span className="brand-icon" aria-hidden="true" />
        <strong>Render-Lab</strong>
      </NavLink>
      <HeaderMenu
        menu={menu}
        viewport="desktop"
        primaryDomainUrl={header.shop.primaryDomain.url}
        publicStoreDomain={publicStoreDomain}
      />
      <MegaMenu />
      <HeaderCtas isLoggedIn={isLoggedIn} cart={cart} />
    </header>
  );
}

export function HeaderMenu({
  menu,
  primaryDomainUrl,
  viewport,
  publicStoreDomain,
}: {
  menu: HeaderProps['header']['menu'];
  primaryDomainUrl: HeaderProps['header']['shop']['primaryDomain']['url'];
  viewport: Viewport;
  publicStoreDomain: HeaderProps['publicStoreDomain'];
}) {
  const className = `header-menu-${viewport}`;
  const {close} = useAside();

  return (
    <nav className={className} role="navigation">
      {viewport === 'mobile' && (
        <NavLink
          end
          onClick={close}
          prefetch="intent"
          style={activeLinkStyle}
          to="/"
        >
          Home
        </NavLink>
      )}
      {(menu || FALLBACK_HEADER_MENU).items.map((item) => {
        if (!item.url) return null;
        const renderLabItem = getRenderLabMenuItem(item.title);

        // if the url is internal, we strip the domain
        const itemUrl = renderLabItem?.url || item.url;
        const url =
          itemUrl.includes('myshopify.com') ||
          itemUrl.includes(publicStoreDomain) ||
          itemUrl.includes(primaryDomainUrl)
            ? new URL(itemUrl).pathname
            : itemUrl;
        return (
          <NavLink
            className="header-menu-item"
            end
            key={item.id}
            onClick={close}
            prefetch="intent"
            style={activeLinkStyle}
            to={url}
          >
            {renderLabItem?.title || item.title}
          </NavLink>
        );
      })}
    </nav>
  );
}

function getRenderLabMenuItem(title: string) {
  const titleMap: Record<string, {title: string; url: string}> = {
    Men: {title: 'Canvas Prints', url: '/collections/canvas-prints'},
    Women: {title: 'Wall Art', url: '/collections/wall-art'},
    Unisex: {title: 'Custom Artwork', url: '/pages/custom-prints'},
  };

  return titleMap[title];
}

function HeaderCtas({
  isLoggedIn,
  cart,
}: Pick<HeaderProps, 'isLoggedIn' | 'cart'>) {
  return (
    <nav className="header-ctas" role="navigation">
      <HeaderMenuMobileToggle />
      <NavLink prefetch="intent" to="/account" style={activeLinkStyle}>
        <Suspense fallback="Sign in">
          <Await resolve={isLoggedIn} errorElement="Sign in">
            {(isLoggedIn) => (isLoggedIn ? 'Account' : 'Sign in')}
          </Await>
        </Suspense>
      </NavLink>
      <SearchToggle />
      <CartToggle cart={cart} />
    </nav>
  );
}

function HeaderMenuMobileToggle() {
  const {open} = useAside();
  return (
    <button
      className="header-menu-mobile-toggle reset"
      onClick={() => open('mobile')}
    >
      <h3>☰</h3>
    </button>
  );
}

function SearchToggle() {
  const {open} = useAside();
  return (
    <button className="reset" onClick={() => open('search')}>
      Search
    </button>
  );
}

function MegaMenu() {
  return (
    <div className="mega-menu" aria-label="Render-Lab featured navigation">
      <div>
        <span>Shop by world</span>
        <a href="/collections/gaming">Gaming</a>
        <a href="/collections/movies">Movies</a>
        <a href="/collections/anime">Anime</a>
        <a href="/collections/sci-fi">Sci-fi</a>
      </div>
      <div>
        <span>New and rare</span>
        <a href="/collections/new-arrivals">New arrivals</a>
        <a href="/collections/bestsellers">Bestsellers</a>
        <a href="/collections/limited-editions">Limited drops</a>
        <a href="/pages/custom-prints">Custom prints</a>
      </div>
      <div>
        <span>Inspiration</span>
        <a href="/creators">Featured creators</a>
        <a href="/blogs/inspiration">Room ideas</a>
        <a href="/pages/about">How we print</a>
      </div>
    </div>
  );
}

function CartBadge({count}: {count: number}) {
  const {open} = useAside();
  const {publish, shop, cart, prevCart} = useAnalytics();

  return (
    <a
      href="/cart"
      onClick={(e) => {
        e.preventDefault();
        open('cart');
        publish('cart_viewed', {
          cart,
          prevCart,
          shop,
          url: window.location.href || '',
        } as CartViewPayload);
      }}
    >
      Cart <span aria-label={`(items: ${count})`}>{count}</span>
    </a>
  );
}

function CartToggle({cart}: Pick<HeaderProps, 'cart'>) {
  return (
    <Suspense fallback={<CartBadge count={0} />}>
      <Await resolve={cart}>
        <CartBanner />
      </Await>
    </Suspense>
  );
}

function CartBanner() {
  const originalCart = useAsyncValue() as CartApiQueryFragment | null;
  const cart = useOptimisticCart(originalCart);
  return <CartBadge count={cart?.totalQuantity ?? 0} />;
}

const FALLBACK_HEADER_MENU = {
  id: 'gid://shopify/Menu/199655587896',
  items: [
    {
      id: 'gid://shopify/MenuItem/461609500728',
      resourceId: null,
      tags: [],
      title: 'Shop',
      type: 'HTTP',
      url: '/collections',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461609533496',
      resourceId: null,
      tags: [],
      title: 'Limited Editions',
      type: 'HTTP',
      url: '/collections/limited-editions',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461609566264',
      resourceId: null,
      tags: [],
      title: 'Artists',
      type: 'HTTP',
      url: '/collections/artist-drops',
      items: [],
    },
    {
      id: 'gid://shopify/MenuItem/461609599032',
      resourceId: 'gid://shopify/Page/92591030328',
      tags: [],
      title: 'Custom Prints',
      type: 'PAGE',
      url: '/pages/custom-prints',
      items: [],
    },
  ],
};

function activeLinkStyle({
  isActive,
  isPending,
}: {
  isActive: boolean;
  isPending: boolean;
}) {
  return {
    color: isPending ? '#767676' : undefined,
    opacity: isActive ? 1 : undefined,
  };
}
