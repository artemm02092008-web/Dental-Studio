// components/PriceList.tsx
import { formatPrice, type PriceItem } from "@/data/prices";

export function PriceList({ items }: { items: PriceItem[] }) {
  return (
    <ul className="price-list">
      {items.map(({ id, attributes: item }) => (
        <li key={id} className="price-row">
          <div className="price-row__main">
            <span className="price-row__title">{item.title}</span>
            {item.note ? <span className="price-row__note">{item.note}</span> : null}
          </div>
          <span className="price-row__dots" aria-hidden="true" />
          <span className="price-row__value">
            {formatPrice(item.price)}
            {item.unit ? <span className="price-row__unit">{item.unit}</span> : null}
          </span>
        </li>
      ))}
    </ul>
  );
}
