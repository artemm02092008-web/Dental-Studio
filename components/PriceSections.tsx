"use client";
// components/PriceSections.tsx — разделы прайса. Цены из Strapi (демо-CMS),
// пока CMS не ответила или недоступна — из data/prices.json (вшиты в сборку).
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { PriceList } from "@/components/PriceList";
import { cmsEnabled, fetchPriceCategories } from "@/lib/cms";
import { priceCategories as staticPriceCategories, type PriceCategory } from "@/data/prices";

export function PriceSections({ categories = staticPriceCategories }: { categories?: PriceCategory[] }) {
  const [items, setItems] = useState(categories);
  const [fromCms, setFromCms] = useState(false);

  useEffect(() => {
    if (!cmsEnabled) return;
    let alive = true;
    fetchPriceCategories().then((data) => {
      if (!alive || !data) return;
      setItems(data);
      setFromCms(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <>
      {fromCms ? (
        <p className="small muted price-source" role="status">
           
        </p>
      ) : null}
      {items.map(({ id, attributes: category }, i) => (        <section
          key={id}
          id={category.slug}
          className={`price-section ${i % 2 === 1 ? "price-section--reverse" : ""}`}
          data-reveal
        >
          <div className="price-section__media">
            {category.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={category.image} alt={category.title} loading="lazy" width={700} height={800} />
            ) : (
              <span className="price-section__media-fallback">
                <span className="price-section__media-letter">{category.title.charAt(0)}</span>
                <Icon name="tooth" size={40} />
              </span>
            )}
          </div>

          <div className="price-section__body">
            <h2 className="price-section__title">
              <span className="price-section__accent">{category.title.charAt(0)}</span>
              {category.title.slice(1)}
            </h2>
            <p className="muted price-section__lead">{category.description}</p>
            <hr className="divider price-section__divider" />
            <PriceList items={category.items} />
          </div>
        </section>
      ))}
    </>
  );
}
