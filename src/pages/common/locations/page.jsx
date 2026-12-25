import { useEffect, useState } from "react";
import { Container } from "react-bootstrap";
import { useTranslation } from "react-i18next";
import { BsArrowRight, BsGeoAltFill } from "react-icons/bs";
import { AppLink, JsonLd, Loading, PageHeader, Spacer } from "../../../components";
import { usePageMeta, SITE_URL } from "../../../hooks/use-page-meta";
import { breadcrumbLd, itemListLd } from "../../../utils/seo";
import { services } from "../../../services";
import { utils } from "../../../utils";
import { constants } from "../../../constants";
import { useLocale } from "../../../hooks/use-locale";
import { localizePath } from "../../../i18n/locale-routing";
import { responsiveImage } from "../../../utils/image-url";
import "./style.scss";

const { routes } = constants;
const CARD_IMAGE = { widths: [320, 480, 640, 960], fallback: 640, sizes: "(max-width: 576px) 92vw, 400px" };

const LocationsPage = () => {
  const { t } = useTranslation("locations");
  const { t: tCommon } = useTranslation("common");
  const locale = useLocale();
  usePageMeta(t("seoTitle"), t("seoDescription"));

  const [loading, setLoading] = useState(true);
  const [locations, setLocations] = useState([]);

  useEffect(() => {
    services.location
      .getLocations()
      .then((data) => setLocations(data || []))
      .catch(() => setLocations([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <JsonLd
        id="ld-breadcrumb"
        data={breadcrumbLd([
          { name: tCommon("nav.home"), path: "/" },
          { name: t("pageTitle") },
        ])}
      />
      {!loading && locations.length > 0 && (
        <JsonLd
          id="ld-itemlist"
          data={itemListLd({
            name: t("pageTitle"),
            itemListElement: locations.map((loc, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: loc.name,
              url: `${SITE_URL}${localizePath(`${routes.locations}/${utils.functions.slugify(loc.name)}`, locale)}`,
            })),
          })}
        />
      )}
      <PageHeader title={t("pageTitle")} />
      <Spacer />
      <Container className="locations-page">
        <p className="locations-page__intro">{t("intro")}</p>

        {loading ? (
          <Loading height={300} />
        ) : locations.length === 0 ? (
          <p className="locations-page__empty">{t("empty")}</p>
        ) : (
          <div className="locations-page__grid">
            {locations.map((loc) => {
              const slug = utils.functions.slugify(loc.name);
              // The detail page's own opening line; a location without one
              // (added later in the admin panel) shows just its name.
              const lead = t(`detail.local.${slug}.lead`, { defaultValue: "" });
              return (
                <AppLink key={loc.id} to={`${routes.locations}/${slug}`} className="location-card">
                  <span className="location-card__media">
                    {loc.imageId ? (
                      <img
                        {...responsiveImage(loc.imageId, CARD_IMAGE)}
                        alt={loc.name}
                        loading="lazy"
                      />
                    ) : (
                      <BsGeoAltFill />
                    )}
                  </span>
                  <span className="location-card__body">
                    <span className="location-card__name">{loc.name}</span>
                    {lead && <span className="location-card__lead">{lead}</span>}
                    <span className="location-card__cta">
                      {t("cardCta")} <BsArrowRight />
                    </span>
                  </span>
                </AppLink>
              );
            })}
          </div>
        )}
      </Container>
      <Spacer />
    </>
  );
};

export default LocationsPage;
