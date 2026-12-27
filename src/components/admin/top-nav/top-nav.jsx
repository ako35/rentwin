import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import { Container, Form, Nav, NavDropdown, Navbar } from "react-bootstrap";
import { AiOutlineHome } from "react-icons/ai";
import { BsListUl, BsPlusLg, BsTag, BsMegaphone, BsGift, BsFileText, BsStar, BsGoogle, BsGlobe2, BsBoxArrowRight, BsImages, BsSun, BsMoonStars, BsGrid3X3Gap, BsGeoAlt, BsBell, BsEnvelope } from "react-icons/bs";
import { utils } from "../../../utils";
import { logout } from "../../../store";
import { services } from "../../../services";
import { constants } from "../../../constants";
import { useAdminTheme } from "../../../hooks/use-admin-theme";
import { LanguageSwitcher } from "../../";
import "./top-nav.scss";

const { routes } = constants;

const MODULE_OPTIONS = [
  { key: "vehicle", route: routes.adminVehicles },
  { key: "reservations", route: routes.adminReservations },
  { key: "contracts", route: routes.adminContracts },
  { key: "customer", route: routes.adminUsers },
  { key: "branches", route: routes.adminBranches },
  { key: "rentalLocations", route: routes.adminRentalLocations },
];

const AdminTopNav = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { t } = useTranslation("admin");
  const { effective, toggle } = useAdminTheme();

  const handleLogout = () => {
    utils.functions
      .swalQuestion(t("topNav.logoutConfirmTitle"), t("topNav.logoutConfirmText"))
      .then((result) => {
        if (result.isConfirmed) {
          dispatch(logout());
          services.encryptedLocalStorage.removeItem("rentwintoken");
        }
        navigate(routes.home);
      });
  };

  const comingSoon = (module) => () => navigate(`${routes.adminComingSoon}/${module}`);

  return (
    <Navbar expand="lg" className="admin-top-nav" data-bs-theme="dark">
      <Container fluid>
        <Link to={routes.adminDashboard} className="admin-top-nav__home" title={t("topNav.home")}>
          <AiOutlineHome />
        </Link>
        <Link to={routes.adminDashboard} className="admin-top-nav__brand">
          RENT<span>WIN</span>
        </Link>
        <Navbar.Toggle aria-controls="admin-top-nav-collapse" />
        <Navbar.Collapse id="admin-top-nav-collapse">
          <Nav className="admin-top-nav__menu">
            <NavDropdown
              title={t("topNav.vehicle")}
              active={pathname.startsWith(routes.adminVehicles)}
            >
              <NavDropdown.Item as={Link} to={routes.adminVehicles}>
                <BsListUl className="admin-top-nav__item-icon" /> {t("topNav.vehicleList")}
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to={`${routes.adminVehicles}/new`}>
                <BsPlusLg className="admin-top-nav__item-icon" /> {t("topNav.addVehicle")}
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to={routes.adminVehicleModelImages}>
                <BsImages className="admin-top-nav__item-icon" /> {t("topNav.vehicleModelImages")}
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to={routes.adminVehicleStatusBoard}>
                <BsGrid3X3Gap className="admin-top-nav__item-icon" /> {t("topNav.vehicleStatusBoard")}
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to={routes.adminFleetMap}>
                <BsGeoAlt className="admin-top-nav__item-icon" /> {t("topNav.fleetMap")}
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to={routes.adminGpsAlerts}>
                <BsBell className="admin-top-nav__item-icon" /> {t("topNav.gpsAlerts")}
              </NavDropdown.Item>
            </NavDropdown>
            <NavDropdown
              title={t("topNav.reservations")}
              active={pathname.startsWith(routes.adminReservations)}
            >
              <NavDropdown.Item as={Link} to={`${routes.adminReservations}/new`}>
                <BsPlusLg className="admin-top-nav__item-icon" /> {t("topNav.addReservation")}
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to={routes.adminReservations}>
                <BsListUl className="admin-top-nav__item-icon" /> {t("topNav.reservationList")}
              </NavDropdown.Item>
            </NavDropdown>
            <NavDropdown
              title={t("topNav.contracts")}
              active={pathname.startsWith(routes.adminContracts)}
            >
              <NavDropdown.Item as={Link} to={`${routes.adminContracts}/new`}>
                <BsPlusLg className="admin-top-nav__item-icon" /> {t("topNav.addContract")}
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to={routes.adminContracts}>
                <BsListUl className="admin-top-nav__item-icon" /> {t("topNav.contractList")}
              </NavDropdown.Item>
            </NavDropdown>
            <NavDropdown title={t("topNav.customer")} active={pathname.startsWith(routes.adminUsers)}>
              <NavDropdown.Item as={Link} to={`${routes.adminUsers}/new`}>
                <BsPlusLg className="admin-top-nav__item-icon" /> {t("topNav.addCustomer")}
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to={routes.adminUsers}>
                <BsListUl className="admin-top-nav__item-icon" /> {t("topNav.customerList")}
              </NavDropdown.Item>
            </NavDropdown>
            <NavDropdown
              title={t("topNav.price")}
              active={pathname.startsWith(routes.adminExtras) || pathname.startsWith(routes.adminPriceList)}
            >
              <NavDropdown.Item as={Link} to={routes.adminPriceList}>
                <BsListUl className="admin-top-nav__item-icon" /> {t("topNav.priceList")}
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to={routes.adminExtras}>
                <BsTag className="admin-top-nav__item-icon" /> {t("topNav.extras")}
              </NavDropdown.Item>
            </NavDropdown>
            <NavDropdown title={t("topNav.branches")} active={pathname.startsWith(routes.adminBranches)}>
              <NavDropdown.Item as={Link} to={`${routes.adminBranches}?new=1`}>
                <BsPlusLg className="admin-top-nav__item-icon" /> {t("topNav.addBranch")}
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to={routes.adminBranches}>
                <BsListUl className="admin-top-nav__item-icon" /> {t("topNav.branchList")}
              </NavDropdown.Item>
            </NavDropdown>
            <NavDropdown title={t("topNav.rentalLocations")} active={pathname.startsWith(routes.adminRentalLocations)}>
              <NavDropdown.Item as={Link} to={`${routes.adminRentalLocations}?new=1`}>
                <BsPlusLg className="admin-top-nav__item-icon" /> {t("topNav.addRentalLocation")}
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to={routes.adminRentalLocations}>
                <BsListUl className="admin-top-nav__item-icon" /> {t("topNav.rentalLocationList")}
              </NavDropdown.Item>
            </NavDropdown>
            <Nav.Link as={Link} to={routes.adminFinance} active={pathname.startsWith(routes.adminFinance)}>
              {t("topNav.finance")}
            </Nav.Link>
            <Nav.Link
              as={Link}
              to={routes.adminSettings}
              active={pathname.startsWith(routes.adminSettings)}
            >
              {t("topNav.settings")}
            </Nav.Link>
            <NavDropdown
              title={t("topNav.system")}
              active={
                pathname.startsWith(routes.adminAnnouncements) ||
                pathname.startsWith(routes.adminCampaigns) ||
                pathname.startsWith(routes.adminBlog) ||
                pathname.startsWith(routes.adminContactMessages) ||
                pathname.startsWith(routes.adminReviews)
              }
            >
              <NavDropdown.Item as={Link} to={routes.adminAnnouncements}>
                <BsMegaphone className="admin-top-nav__item-icon" /> {t("topNav.announcements")}
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to={routes.adminCampaigns}>
                <BsGift className="admin-top-nav__item-icon" /> {t("topNav.campaigns")}
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to={routes.adminBlog}>
                <BsFileText className="admin-top-nav__item-icon" /> {t("topNav.blog")}
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to={routes.adminContactMessages}>
                <BsEnvelope className="admin-top-nav__item-icon" /> {t("topNav.contactMessages")}
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to={routes.adminReviews}>
                <BsStar className="admin-top-nav__item-icon" /> {t("topNav.reviews")}
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to={routes.adminGoogleReviews}>
                <BsGoogle className="admin-top-nav__item-icon" /> {t("topNav.googleReviews")}
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to={routes.home}>
                <BsGlobe2 className="admin-top-nav__item-icon" /> {t("topNav.backToWebsite")}
              </NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item onClick={handleLogout}>
                <BsBoxArrowRight className="admin-top-nav__item-icon" /> {t("topNav.logout")}
              </NavDropdown.Item>
            </NavDropdown>
            <Nav.Link onClick={comingSoon("rapor")}>{t("topNav.report")}</Nav.Link>
          </Nav>
          <div className="admin-top-nav__right">
            <Form.Control
              type="search"
              size="sm"
              placeholder={t("topNav.quickAccessPlaceholder")}
              className="admin-top-nav__search"
            />
            <Form.Select
              size="sm"
              className="admin-top-nav__module-select"
              aria-label={t("topNav.moduleSwitcherLabel")}
              defaultValue={routes.adminVehicles}
              onChange={(e) => navigate(e.target.value)}
            >
              {MODULE_OPTIONS.map((item) => (
                <option key={item.key} value={item.route}>
                  {t(`topNav.${item.key}`)}
                </option>
              ))}
            </Form.Select>
            <button
              type="button"
              className="admin-top-nav__theme"
              onClick={toggle}
              title={t(effective === "dark" ? "topNav.themeLight" : "topNav.themeDark")}
              aria-label={t(effective === "dark" ? "topNav.themeLight" : "topNav.themeDark")}
            >
              {effective === "dark" ? <BsSun /> : <BsMoonStars />}
            </button>
            <LanguageSwitcher />
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default AdminTopNav;
