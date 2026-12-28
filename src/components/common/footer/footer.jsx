import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Col, Container, Row } from "react-bootstrap";
import { constants } from "../../../constants";
import { AppLink, ContactInfo, QuickLink } from "../../";
import { socialNetworks } from "../social-icons/networks";
import "./footer.scss";

const {
  routes: {
    about,
    blog,
    campaigns,
    commercialRental,
    corporateRental,
    contact,
    crewCabRental,
    faq,
    home,
    locations,
    longTermRental,
    noDepositRental,
    priceList,
    privacyPolicy,
    reviews,
    vehicles,
  },
} = constants;

const quickLinks = [
  { direct: home, key: "home" },
  { direct: vehicles, key: "vehicles" },
  { direct: commercialRental, key: "commercialRental" },
  { direct: crewCabRental, key: "crewCabRental" },
  { direct: longTermRental, key: "longTermRental" },
  { direct: corporateRental, key: "corporateRental" },
  { direct: noDepositRental, key: "noDepositRental" },
  { direct: priceList, key: "priceList" },
  { direct: campaigns, key: "campaigns" },
  { direct: locations, key: "locations" },
  { direct: blog, key: "blog" },
  { direct: reviews, key: "reviews" },
  { direct: about, key: "about" },
  { direct: faq, key: "faq" },
  { direct: contact, key: "contact" },
  { direct: privacyPolicy, key: "privacyPolicy" },
];

const Footer = () => {
  const { pathname } = useLocation();
  const { t: tCommon } = useTranslation("common");
  const { t } = useTranslation("footer");
  const { t: tHeader } = useTranslation("header");
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <Container>
        <Row className="gy-5">
          <Col lg={6} xl={3}>
            <div className="site-footer__brand">
              <AppLink to={home} className="site-footer__logo">
                RENT<span>WIN</span>
              </AppLink>
              <p className="site-footer__slogan">{tHeader("slogan")}</p>
              <p className="site-footer__blurb">{t("blurb")}</p>
              {socialNetworks.length > 0 && (
                <div className="site-footer__social">
                  <span className="site-footer__social-title">{t("followUs")}</span>
                  <ul>
                    {socialNetworks.map(({ key, name, Icon, href }) => (
                      <li key={key}>
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={t("socialLabel", { network: name })}
                          title={name}
                        >
                          <Icon />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </Col>

          <Col lg={6} xl={3}>
            <h2>{t("quickLinks")}</h2>
            <ul className="site-footer__links">
              {quickLinks.map((item) => (
                <QuickLink
                  key={item.key}
                  pathname={pathname}
                  direct={item.direct}
                  text={tCommon(`nav.${item.key}`)}
                />
              ))}
            </ul>
          </Col>

          <Col lg={6} xl={3}>
            <h2>{t("areas.title")}</h2>
            <ul className="site-footer__links">
              {t("areas.items", { returnObjects: true }).map(({ slug, name }) => (
                <QuickLink
                  key={slug}
                  pathname={pathname}
                  direct={`${locations}/${slug}`}
                  text={name}
                />
              ))}
            </ul>

            <h2>{t("workingHours")}</h2>
            <ul className="site-footer__hours">
              <li>{t("hours.everyDay")}</li>
            </ul>
          </Col>

          <Col lg={6} xl={3}>
            <h2>{t("contactUs")}</h2>
            <ContactInfo variant="plain" />
          </Col>
        </Row>

        <div className="site-footer__bottom">
          <p className="site-footer__copyright">© {year} {t("copyright")}</p>
          <p className="site-footer__credit">
            <a href="https://storyset.com/transport" target="_blank" rel="noopener noreferrer">
              Transport illustrations by Storyset
            </a>
          </p>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
