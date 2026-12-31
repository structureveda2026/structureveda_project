import { ArrowRight, Heart, Star } from "lucide-react";
import { formatPrice, pickFeatured, STORE_URL } from "./storeCatalog";
import { useStoreCatalog } from "./useStoreCatalog";

const GRID = "grid gap-5 sm:grid-cols-2 lg:grid-cols-3";
const CARD = "veda-hover-lift group flex flex-col overflow-hidden rounded-[20px] border border-[#edd7ab] bg-veda-gold-surface shadow-[0_6px_20px_rgba(90,65,25,0.05)]";
const BUTTON = "rounded-full bg-veda-gold-gradient px-4.5 py-1.5 text-[11px] font-bold text-[#1c1308] shadow-[0_4px_14px_rgba(217,148,38,0.28)] border border-[#ffea9f]/60 transition-all duration-200 hover:shadow-[0_6px_20px_rgba(217,148,38,0.45)] hover:scale-105 active:scale-95";

const ProductCard = ({ product }) => (
  <article className={CARD}>
    <div className="relative h-[260px] overflow-hidden bg-gradient-to-b from-[#f9ebce] to-[#f4deb0]">
      <a href={product.url} tabIndex={-1} aria-hidden="true" className="block h-full">
        {product.image && (
          <img
            src={product.image}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
        )}
      </a>

      {product.discountPercent > 0 && (
        <span className="absolute left-3 top-3 rounded-full bg-gradient-to-r from-[#e65100] to-[#f27e1f] px-3 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white shadow-[0_4px_12px_rgba(230,81,0,0.35)]">
          {product.discountPercent}% OFF
        </span>
      )}

      {/* The wishlist lives on the store, so the store saves it. */}
      <a
        href={`${product.url}?wishlist=1`}
        className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 border border-white/80 text-[#75695c] shadow-[0_4px_14px_rgba(0,0,0,0.08)] transition-all duration-200 hover:text-[#d94a10] hover:scale-110 active:scale-95"
        aria-label={`Add ${product.title} to wishlist on Veda Store`}
      >
        <Heart size={15} />
      </a>
    </div>

    <div className="flex flex-1 flex-col p-5">
      <span className="self-start text-[8px] font-bold uppercase tracking-[0.28em] text-[#d46714] bg-[#fbf0db] border border-[#ebd5a7] rounded-md px-2 py-0.5">
        {product.category}
      </span>

      <h3 className="mt-2 font-serif text-[18px] font-bold text-[#241a12] line-clamp-2">
        <a href={product.url} className="transition-colors hover:text-[#b36a18]">
          {product.title}
        </a>
      </h3>

      {product.description && (
        <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-[#75695c]">{product.description}</p>
      )}

      {/* Only real reviews are shown; a product without any has no stars. */}
      {product.reviewCount > 0 && product.rating > 0 && (
        <div className="mt-3 flex items-center gap-1">
          <Star size={11} fill="#eab12c" className="text-[#eab12c]" />
          <span className="text-[10px] font-medium text-[#75695c]">
            {product.rating.toFixed(1)} ({product.reviewCount})
          </span>
        </div>
      )}

      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between gap-2 border-t border-[#f0dfbe]/70 pt-3.5">
          <div>
            <span className="font-serif text-[19px] font-bold text-[#1f160e]">{formatPrice(product.price)}</span>
            {product.compareAtPrice > product.price && (
              <span className="ml-1.5 text-[10.5px] font-medium text-[#9a8d7d] line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>

          {/* One variant: straight into the store cart. Several: the shopper chooses on the product page. */}
          <a href={product.hasOptions ? product.url : `${product.url}?add=1`} className={BUTTON}>
            {product.hasOptions ? "Choose Options" : "Add to Cart"}
          </a>
        </div>
      </div>
    </div>
  </article>
);

const Skeleton = () => (
  <div className={GRID} aria-busy="true" aria-label="Loading products">
    {[0, 1, 2].map((i) => (
      <div key={i} className="h-[430px] animate-pulse rounded-[20px] border border-[#edd7ab] bg-[#fbf3e2]" />
    ))}
  </div>
);

const Notice = ({ text, onRetry }) => (
  <div className="rounded-[20px] border border-dashed border-[#e8ce9b] bg-white/70 p-8 text-center">
    <p className="text-[13.5px] text-[#75695c]">{text}</p>
    <div className="mt-4 flex flex-wrap justify-center gap-3">
      {onRetry && (
        <button type="button" onClick={onRetry} className="rounded-full border border-[#e8ce9b] bg-white px-4 py-2 text-[12px] font-bold text-[#3e3428]">
          Try again
        </button>
      )}
      <a href={STORE_URL} className={`${BUTTON} inline-flex items-center gap-1.5`}>
        Visit Veda Store <ArrowRight size={12} />
      </a>
    </div>
  </div>
);

/** Home page product row, read live from the Veda Store. */
const FeaturedStoreProducts = () => {
  const { status, catalog, retry } = useStoreCatalog();

  if (status === "loading") return <Skeleton />;
  if (status === "error") return <Notice text="Products could not be loaded just now." onRetry={retry} />;

  const products = status === "ready" ? pickFeatured(catalog) : [];
  if (products.length === 0) return <Notice text="Browse rudraksha, gemstones, yantras and puja kits on Veda Store." />;

  return (
    <div className={GRID}>
      {products.map((product) => (
        <ProductCard key={product.handle} product={product} />
      ))}
    </div>
  );
};

export default FeaturedStoreProducts;