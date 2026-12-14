import { useTranslation } from "react-i18next";
import { BiHeadphone } from "react-icons/bi";
import { MdEmail } from "react-icons/md";
import { HiLocationMarker } from "react-icons/hi";
import { FaWhatsapp } from "react-icons/fa";
import { constants } from "../../../../constants";
import AppLink from "../../app-link/app-link";
import "./info.scss";

const {
  website: { address, email, phone, phoneE164, phone2, phone2E164, mapUrl, whatsapp, offices },
  routes,
} = constants;

const buildItems = (t) => [
  { key: "phone", icon: <BiHeadphone />, label: t("info.phone"), value: phone, href: `tel:${phoneE164}` },
  { key: "phone2", icon: <BiHeadphone />, label: t("info.phone"), value: phone2, href: `tel:${phone2E164}` },
  { key: "email", icon: <MdEmail />, label: t("info.email"), value: email, href: `mailto:${email}` },
  {
    key: "address",
    icon: <HiLocationMarker />,
    label: t("info.address"),
    value: address,
    href: mapUrl,
    external: true,
  },
  // Further offices link to their own location page (address, map, FAQ).
  ...Object.entries(offices).map(([slug, office]) => ({
    key: `office-${slug}`,
    icon: <HiLocationMarker />,
    label: t("info.office", { name: office.name }),
    value: office.address,
    to: `${routes.locations}/${slug}`,
  })),
];

// An in-site entry (`to`) goes through AppLink so it keeps the /en prefix;
// the rest are plain links, external ones opening in a new tab.
const ItemLink = ({ item, className, children }) =>
  item.to ? (
    <AppLink to={item.to} className={className}>
      {children}
    </AppLink>
  ) : (
    <a
      href={item.href}
      className={className}
      {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );

// variant="cards" (default): icon tiles + a WhatsApp CTA, for the contact page.
// variant="plain": a simple themed list, for the footer.
const ContactInfo = ({ variant = "cards" }) => {
  const { t } = useTranslation("contact");
  const items = buildItems(t);

  if (variant === "plain") {
    return (
      <ul className="contact-info contact-info--plain">
        {items.map((item) => (
          <li key={item.key}>
            <ItemLink item={item}>
              {item.icon}
              <span>{item.value}</span>
            </ItemLink>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="contact-info">
      <ul className="contact-info__cards">
        {items.map((item) => (
          <li key={item.key}>
            <ItemLink item={item} className="contact-info__card">
              <span className="contact-info__icon">{item.icon}</span>
              <span className="contact-info__body">
                <span className="contact-info__label">{item.label}</span>
                <span className="contact-info__value">{item.value}</span>
              </span>
            </ItemLink>
          </li>
        ))}
      </ul>

      <a
        href={whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        className="contact-info__whatsapp"
      >
        <FaWhatsapp />
        {t("info.whatsapp")}
      </a>
    </div>
  );
};

export default ContactInfo;
