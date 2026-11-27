// components/Logo.tsx — логотип клиники из data/site.json.
// Переключается между SVG-иконкой и картинкой без правки кода.
import { Icon } from "./Icon";
import { site } from "@/data/site";

export function Logo({ withName = true }: { withName?: boolean }) {
  const { logo, nameLead, nameThin, name } = site;

  return (
    <span className="header__logo" aria-label={name}>
      <span className="header__logo-mark">
        {logo.type === "image" && logo.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo.image} alt={logo.alt} width={34} height={34} className="header__logo-img" />
        ) : (
          <Icon name={logo.icon ?? "tooth"} size={20} />
        )}
      </span>
      {withName ? (
        <span>
          {nameLead}
          {nameThin ? <span className="header__logo-thin">{nameThin}</span> : null}
        </span>
      ) : null}
    </span>
  );
}
