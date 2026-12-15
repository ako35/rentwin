import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { Badge, Button, Form, InputGroup, Spinner } from "react-bootstrap";
import { BsCircleHalf, BsSun, BsMoonStars, BsTrash, BsPencil, BsPalette, BsCashCoin, BsShieldCheck, BsPeopleFill, BsBell, BsBroadcast, BsEnvelope } from "react-icons/bs";
import { MdOutlineVisibility, MdOutlineVisibilityOff } from "react-icons/md";
import { Loading } from "../../../components";
import { services } from "../../../services";
import { utils } from "../../../utils";
import { useAdminTheme } from "../../../hooks/use-admin-theme";
import "./style.scss";

// role: "Administrator" (web panel + app) or "Staff" (saha elemanı: only the
// Rentwin Saha app's field screens; the backend refuses it everywhere else).
const EMPTY_ADMIN = { firstName: "", lastName: "", email: "", phoneNumber: "", password: "", role: "Administrator" };
const STAFF_ROLES = ["Administrator", "Staff"];
const accountRole = (user) => (user?.roles?.includes("Administrator") ? "Administrator" : "Staff");

const THEME_OPTIONS = [
  { value: "system", icon: BsCircleHalf },
  { value: "light", icon: BsSun },
  { value: "dark", icon: BsMoonStars },
];

const FIELDS = [
  { name: "defaultDailyKmLimit", suffix: "km/gün", type: "int" },
  { name: "defaultMonthlyKmLimit", suffix: "km/ay", type: "int" },
  { name: "defaultKmOverageFee", suffix: "₺/km", type: "money" },
  { name: "defaultFuelFeePerEighth", suffix: "₺ / (1/8)", type: "money" },
  { name: "defaultDeposit", suffix: "TL", type: "money" },
];

// Dashboard's "yaklaşan/süresi geçmiş" alert panel window, per category —
// blank falls back to each field's own default (see
// vehicles.dashboard.controller.js). Bakım has no "days left" concept — it's
// tracked purely by km (Periyodik bakımın planlanan sonraki km'i), so it gets
// its own unit/placeholder instead of the shared "gün" suffix.
const ALERT_FIELDS = [
  { name: "alertWindowInspectionDays", unit: "days", placeholder: "15" },
  { name: "inspectionAppointmentReminderDays", unit: "days", placeholder: "7" },
  { name: "alertWindowInsuranceDays", unit: "days", placeholder: "15" },
  { name: "alertWindowKaskoDays", unit: "days", placeholder: "15" },
  { name: "alertWindowTaxDays", unit: "days", placeholder: "15" },
  { name: "alertWindowMaintenanceKm", unit: "km", placeholder: "1000" },
];

// GPS uyarıları (Faz 3). Blank = the backend default (shown as placeholder,
// from /telematics/admin/status). Out-of-region stays off while blank.
const GPS_FIELDS = [
  { name: "gpsOverspeedKmh", unit: "kmh", defaultKey: "overspeedKmh", min: 60, max: 250 },
  { name: "gpsKmLimitWarnPercent", unit: "percent", defaultKey: "kmLimitWarnPercent", min: 10, max: 99 },
  { name: "gpsLateReturnGraceMinutes", unit: "minutes", defaultKey: "lateReturnGraceMinutes", min: 0, max: 1440 },
  { name: "gpsOfflineHours", unit: "hours", defaultKey: "offlineHours", min: 1, max: 720 },
];
const GPS_OFFICE_FIELDS = [
  { name: "gpsOfficeLat", unit: null, defaultKey: "officeLat", step: "any" },
  { name: "gpsOfficeLng", unit: null, defaultKey: "officeLng", step: "any" },
  { name: "gpsOfficeRadiusM", unit: "meters", defaultKey: "officeRadiusM", min: 50, max: 5000 },
];
const GPS_TEXT_FIELDS = [{ name: "gpsAlertEmails" }, { name: "gpsOutOfRegionKm" }];

// Left-nav sections — each maps 1:1 to a settings.<key>.title translation.
const SECTIONS = [
  { key: "appearance", icon: BsPalette },
  { key: "contractDefaults", icon: BsCashCoin },
  { key: "alertWindows", icon: BsBell },
  { key: "gpsAlerts", icon: BsBroadcast },
  { key: "kabisSystems", icon: BsShieldCheck },
  { key: "admins", icon: BsPeopleFill },
];
const SECTION_KEYS = SECTIONS.map((s) => s.key);

const ALL_FORM_FIELDS = [...FIELDS, ...ALERT_FIELDS, ...GPS_FIELDS, ...GPS_OFFICE_FIELDS, ...GPS_TEXT_FIELDS];
const toForm = (data) =>
  ALL_FORM_FIELDS.reduce((acc, f) => ({ ...acc, [f.name]: data?.[f.name] == null ? "" : String(data[f.name]) }), {});

const AdminSettingsPage = () => {
  const { t } = useTranslation("admin");
  const c = (key) => t(`settings.${key}`);
  const { choice, setChoice } = useAdminTheme();
  const { user: currentUser } = useSelector((state) => state.auth);
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedSection = searchParams.get("section");
  const activeSection = SECTION_KEYS.includes(requestedSection) ? requestedSection : "appearance";
  const goToSection = (key) => setSearchParams({ section: key });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(toForm(null));

  const [kabisSystems, setKabisSystems] = useState([]);
  const [kabisName, setKabisName] = useState("");
  const [kabisAdding, setKabisAdding] = useState(false);
  const [kabisRemovingId, setKabisRemovingId] = useState(null);

  const [gpsStatus, setGpsStatus] = useState(null);
  const [testingEmail, setTestingEmail] = useState(false);

  const [admins, setAdmins] = useState([]);
  const [adminForm, setAdminForm] = useState(EMPTY_ADMIN);
  const [editingAdminId, setEditingAdminId] = useState(null);
  const [adminAdding, setAdminAdding] = useState(false);
  const [adminRemovingId, setAdminRemovingId] = useState(null);
  const [showAdminPassword, setShowAdminPassword] = useState(false);

  const loadKabisSystems = () =>
    services.kabisSystem
      .getKabisSystems()
      .then(setKabisSystems)
      .catch(() => {});

  const loadAdmins = () =>
    Promise.all(
      STAFF_ROLES.map((role) =>
        services.user.getUsersByPage(0, 100, "firstName", "ASC", { role }).then((list) => list?.content || [])
      )
    )
      .then((lists) => {
        const byId = new Map(lists.flat().map((u) => [u.id, u]));
        const name = (u) => `${u.firstName || ""} ${u.lastName || ""}`;
        setAdmins([...byId.values()].sort((a, b) => name(a).localeCompare(name(b), "tr")));
      })
      .catch(() => {});

  useEffect(() => {
    Promise.all([
      services.settings.getSettings().then((data) => setForm(toForm(data))).catch(() => {}),
      services.telematics.getGpsStatus().then(setGpsStatus).catch(() => {}),
      loadKabisSystems(),
      loadAdmins(),
    ]).finally(() => setLoading(false));
  }, []);

  const setV = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }));

  const save = async () => {
    setSaving(true);
    try {
      const saved = await services.settings.updateSettings(form);
      setForm(toForm(saved));
      utils.functions.swalToast(c("saveSuccess"), "success");
    } catch (error) {
      // GPS fields are range-checked on the server; show its message.
      utils.functions.swalToast(error?.response?.data?.message || c("saveError"), "error");
    } finally {
      setSaving(false);
    }
  };

  const sendTestEmail = async () => {
    setTestingEmail(true);
    try {
      const res = await services.telematics.sendGpsTestEmail();
      utils.functions.swalToast(c("gpsAlerts.testEmailSent").replace("{{to}}", (res.to || []).join(", ")), "success");
    } catch (error) {
      utils.functions.swalToast(error?.response?.data?.message || c("gpsAlerts.testEmailError"), "error");
    } finally {
      setTestingEmail(false);
    }
  };

  const saveOnEnter = (e) => {
    if (e.key === "Enter" && !saving && e.target.tagName !== "TEXTAREA") {
      e.preventDefault();
      save();
    }
  };

  const gpsField = (f) => (
    <Form.Group key={f.name} className="admin-settings__field">
      <Form.Label>{c(`gpsAlerts.${f.name}`)}</Form.Label>
      <div className="admin-settings__input">
        <Form.Control
          type="number"
          min={f.min}
          max={f.max}
          step={f.step || "1"}
          value={form[f.name]}
          onChange={setV(f.name)}
          placeholder={gpsStatus?.defaults?.[f.defaultKey] != null ? String(gpsStatus.defaults[f.defaultKey]) : ""}
        />
        {f.unit && <span>{c(`gpsAlerts.units.${f.unit}`)}</span>}
      </div>
    </Form.Group>
  );

  const statusRow = (label, ok, okText) => (
    <li>
      <span>{label}</span>
      <strong className={ok ? "admin-settings__ok" : "admin-settings__missing"}>
        {ok ? okText || c("gpsAlerts.ok") : c("gpsAlerts.missing")}
      </strong>
    </li>
  );

  const addKabisSystem = async () => {
    const name = kabisName.trim();
    if (!name) return;
    setKabisAdding(true);
    try {
      await services.kabisSystem.addKabisSystem({ name });
      setKabisName("");
      await loadKabisSystems();
    } catch (error) {
      utils.functions.swalToast(
        error?.response?.data?.code === "KABIS_SYSTEM_NAME_TAKEN"
          ? c("kabisSystems.duplicate")
          : c("kabisSystems.addError"),
        "error"
      );
    } finally {
      setKabisAdding(false);
    }
  };

  const removeKabisSystem = (system) => {
    utils.functions
      .swalQuestion(c("kabisSystems.deleteConfirmTitle"), "", { danger: true })
      .then(async (result) => {
        if (!result.isConfirmed) return;
        setKabisRemovingId(system.id);
        try {
          await services.kabisSystem.deleteKabisSystem(system.id);
          await loadKabisSystems();
        } catch {
          utils.functions.swalToast(c("kabisSystems.deleteError"), "error");
        } finally {
          setKabisRemovingId(null);
        }
      });
  };

  const setAdminField = (name) => (e) => setAdminForm((f) => ({ ...f, [name]: e.target.value }));
  const isEditingAdmin = editingAdminId != null;
  // Password is mandatory to create a login, but optional on edit — leaving
  // it blank keeps the account's current password.
  const adminFormValid =
    adminForm.firstName.trim() &&
    adminForm.lastName.trim() &&
    adminForm.email.trim() &&
    (isEditingAdmin ? adminForm.password.length === 0 || adminForm.password.length >= 8 : adminForm.password.length >= 8);

  const startEditAdmin = (admin) => {
    setEditingAdminId(admin.id);
    setAdminForm({
      firstName: admin.firstName || "",
      lastName: admin.lastName || "",
      email: admin.email || "",
      phoneNumber: admin.phoneNumber || "",
      password: "",
      role: accountRole(admin),
    });
    setShowAdminPassword(false);
  };

  const cancelEditAdmin = () => {
    setEditingAdminId(null);
    setAdminForm(EMPTY_ADMIN);
    setShowAdminPassword(false);
  };

  const saveAdmin = async () => {
    if (!adminFormValid) return;
    setAdminAdding(true);
    try {
      const payload = {
        firstName: adminForm.firstName.trim(),
        lastName: adminForm.lastName.trim(),
        email: adminForm.email.trim(),
        phoneNumber: adminForm.phoneNumber.trim(),
      };
      if (isEditingAdmin) {
        if (adminForm.password) payload.password = adminForm.password;
        // Own role is never changed here (no locking yourself out of the panel).
        const target = admins.find((a) => a.id === editingAdminId);
        if (target && target.id !== currentUser?.id && accountRole(target) !== adminForm.role) {
          payload.roles = [...(target.roles || []).filter((r) => !STAFF_ROLES.includes(r)), adminForm.role];
        }
        await services.user.updateUserAdmin(editingAdminId, payload);
      } else {
        payload.password = adminForm.password;
        payload.roles = [adminForm.role];
        await services.user.createUserAdmin(payload);
      }
      setAdminForm(EMPTY_ADMIN);
      setEditingAdminId(null);
      setShowAdminPassword(false);
      await loadAdmins();
      utils.functions.swalToast(c(isEditingAdmin ? "admins.editSuccess" : "admins.addSuccess"), "success");
    } catch (error) {
      // Email isn't unique anywhere in this system, so a 409 here is never
      // actually "this email is taken" — show whatever the backend really
      // said instead of a hardcoded, wrong assumption.
      utils.functions.swalToast(
        error?.response?.data?.message || c(isEditingAdmin ? "admins.editError" : "admins.addError"),
        "error"
      );
    } finally {
      setAdminAdding(false);
    }
  };

  const removeAdmin = (admin) => {
    utils.functions
      .swalQuestion(
        c("admins.deleteConfirmTitle"),
        c("admins.deleteConfirmText", { name: `${admin.firstName} ${admin.lastName}` }),
        { danger: true }
      )
      .then(async (result) => {
        if (!result.isConfirmed) return;
        setAdminRemovingId(admin.id);
        try {
          await services.user.deleteUser(admin.id);
          await loadAdmins();
        } catch {
          utils.functions.swalToast(c("admins.deleteError"), "error");
        } finally {
          setAdminRemovingId(null);
        }
      });
  };

  if (loading) return <Loading height={320} />;

  return (
    <div className="admin-settings">
      <header className="admin-settings__head">
        <h2>{c("pageTitle")}</h2>
      </header>

      <div className="admin-settings__body">
        <nav className="admin-settings__nav" aria-label={c("pageTitle")}>
          {SECTIONS.map(({ key, icon: Icon }) => (
            <button
              key={key}
              type="button"
              className={`admin-settings__nav-item${activeSection === key ? " is-active" : ""}`}
              onClick={() => goToSection(key)}
            >
              <Icon /> {c(`${key}.title`)}
            </button>
          ))}
        </nav>

        <div className="admin-settings__content">
          {activeSection === "appearance" && (
            <section className="admin-settings__card">
              <div className="admin-settings__card-head">
                <h3>{c("appearance.title")}</h3>
                <p>{c("appearance.hint")}</p>
              </div>

              <div className="admin-settings__theme" role="group" aria-label={c("appearance.title")}>
                {THEME_OPTIONS.map(({ value, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    className={`admin-settings__theme-option${choice === value ? " is-active" : ""}`}
                    aria-pressed={choice === value}
                    onClick={() => setChoice(value)}
                  >
                    <Icon />
                    {c(`appearance.${value}`)}
                  </button>
                ))}
              </div>
            </section>
          )}

          {activeSection === "contractDefaults" && (
            <section className="admin-settings__card">
              <div className="admin-settings__card-head">
                <h3>{c("contractDefaults.title")}</h3>
                <p>{c("contractDefaults.hint")}</p>
              </div>

              <div
                className="admin-settings__grid"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !saving) {
                    e.preventDefault();
                    save();
                  }
                }}
              >
                {FIELDS.map((f) => (
                  <Form.Group key={f.name} className="admin-settings__field">
                    <Form.Label>{c(`contractDefaults.${f.name}`)}</Form.Label>
                    <div className="admin-settings__input">
                      <Form.Control
                        type="number"
                        min="0"
                        step={f.type === "money" ? "0.01" : "1"}
                        value={form[f.name]}
                        onChange={setV(f.name)}
                        placeholder={c("empty")}
                      />
                      <span>{f.suffix}</span>
                    </div>
                  </Form.Group>
                ))}
              </div>

              <div className="admin-settings__actions">
                <Button type="button" disabled={saving} onClick={save}>
                  {saving && <Spinner animation="border" size="sm" />} {c("save")}
                </Button>
              </div>
            </section>
          )}

          {activeSection === "alertWindows" && (
            <section className="admin-settings__card">
              <div className="admin-settings__card-head">
                <h3>{c("alertWindows.title")}</h3>
                <p>{c("alertWindows.hint")}</p>
              </div>

              <div
                className="admin-settings__grid"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !saving) {
                    e.preventDefault();
                    save();
                  }
                }}
              >
                {ALERT_FIELDS.map((f) => (
                  <Form.Group key={f.name} className="admin-settings__field">
                    <Form.Label>{c(`alertWindows.${f.name}`)}</Form.Label>
                    <div className="admin-settings__input">
                      <Form.Control
                        type="number"
                        min="1"
                        step="1"
                        value={form[f.name]}
                        onChange={setV(f.name)}
                        placeholder={f.placeholder}
                      />
                      <span>{c(f.unit === "km" ? "alertWindows.suffixKm" : "alertWindows.suffix")}</span>
                    </div>
                  </Form.Group>
                ))}
              </div>

              <div className="admin-settings__actions">
                <Button type="button" disabled={saving} onClick={save}>
                  {saving && <Spinner animation="border" size="sm" />} {c("save")}
                </Button>
              </div>
            </section>
          )}

          {activeSection === "gpsAlerts" && (
            <section className="admin-settings__card">
              <div className="admin-settings__card-head">
                <h3>{c("gpsAlerts.title")}</h3>
                <p>{c("gpsAlerts.hint")}</p>
              </div>

              {gpsStatus && (
                <ul className="admin-settings__status">
                  {statusRow(c("gpsAlerts.traccar"), gpsStatus.traccarConfigured)}
                  {statusRow(c("gpsAlerts.webhook"), gpsStatus.webhookConfigured)}
                  {statusRow(c("gpsAlerts.mail"), gpsStatus.mailConfigured)}
                  <li>
                    <span>{c("gpsAlerts.tick")}</span>
                    <strong className={gpsStatus.lastTickAt ? "admin-settings__ok" : "admin-settings__missing"}>
                      {gpsStatus.lastTickAt
                        ? new Date(gpsStatus.lastTickAt).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" })
                        : c("gpsAlerts.never")}
                    </strong>
                  </li>
                  <li>
                    <span>{c("gpsAlerts.tracked").replace("{{count}}", String(gpsStatus.trackedCount ?? 0))}</span>
                  </li>
                </ul>
              )}

              <div onKeyDown={saveOnEnter}>
                <Form.Group className="admin-settings__field mb-3">
                  <Form.Label>{c("gpsAlerts.emails")}</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    value={form.gpsAlertEmails}
                    onChange={setV("gpsAlertEmails")}
                    placeholder={c("gpsAlerts.emailsPlaceholder")}
                  />
                  <Form.Text muted>{c("gpsAlerts.emailsHelp")}</Form.Text>
                  {gpsStatus && !gpsStatus.mailConfigured && (
                    <Form.Text className="d-block admin-settings__warn">{c("gpsAlerts.mailNotConfigured")}</Form.Text>
                  )}
                </Form.Group>

                <h4 className="admin-settings__subhead">{c("gpsAlerts.thresholds")}</h4>
                <div className="admin-settings__grid">
                  {GPS_FIELDS.map(gpsField)}
                  <Form.Group className="admin-settings__field">
                    <Form.Label>{c("gpsAlerts.gpsOutOfRegionKm")}</Form.Label>
                    <div className="admin-settings__input">
                      <Form.Control
                        type="number"
                        min="10"
                        max="2000"
                        step="1"
                        value={form.gpsOutOfRegionKm}
                        onChange={setV("gpsOutOfRegionKm")}
                        placeholder={c("gpsAlerts.offPlaceholder")}
                      />
                      <span>{c("gpsAlerts.units.km")}</span>
                    </div>
                  </Form.Group>
                </div>
                <Form.Text muted className="d-block mb-3">{c("gpsAlerts.outOfRegionHelp")}</Form.Text>

                <h4 className="admin-settings__subhead">{c("gpsAlerts.office")}</h4>
                <div className="admin-settings__grid">{GPS_OFFICE_FIELDS.map(gpsField)}</div>
                <Form.Text muted className="d-block">{c("gpsAlerts.officeHelp")}</Form.Text>
              </div>

              <div className="admin-settings__actions">
                <Button
                  type="button"
                  variant="outline-secondary"
                  disabled={testingEmail || !gpsStatus?.mailConfigured}
                  onClick={sendTestEmail}
                >
                  {testingEmail ? <Spinner animation="border" size="sm" /> : <BsEnvelope />} {c("gpsAlerts.testEmail")}
                </Button>
                <Button type="button" disabled={saving} onClick={save}>
                  {saving && <Spinner animation="border" size="sm" />} {c("save")}
                </Button>
              </div>
            </section>
          )}

          {activeSection === "kabisSystems" && (
            <section className="admin-settings__card">
              <div className="admin-settings__card-head">
                <h3>{c("kabisSystems.title")}</h3>
                <p>{c("kabisSystems.hint")}</p>
              </div>

              <div className="admin-settings__list-actions">
                <Form.Control
                  type="text"
                  value={kabisName}
                  placeholder={c("kabisSystems.namePlaceholder")}
                  onChange={(e) => setKabisName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !kabisAdding) {
                      e.preventDefault();
                      addKabisSystem();
                    }
                  }}
                />
                <Button type="button" size="sm" disabled={kabisAdding || !kabisName.trim()} onClick={addKabisSystem}>
                  {kabisAdding && <Spinner animation="border" size="sm" />} {c("kabisSystems.add")}
                </Button>
              </div>

              {kabisSystems.length === 0 ? (
                <p className="admin-settings__list-empty">{c("kabisSystems.empty")}</p>
              ) : (
                <ul className="admin-settings__list">
                  {kabisSystems.map((system) => (
                    <li key={system.id}>
                      <span>{system.name}</span>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline-danger"
                        disabled={kabisRemovingId === system.id}
                        onClick={() => removeKabisSystem(system)}
                        title={c("kabisSystems.delete")}
                      >
                        {kabisRemovingId === system.id ? <Spinner animation="border" size="sm" /> : <BsTrash />}
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {activeSection === "admins" && (
            <section className="admin-settings__card">
              <div className="admin-settings__card-head">
                <h3>{c("admins.title")}</h3>
                <p>{c(isEditingAdmin ? "admins.editHint" : "admins.hint")}</p>
              </div>

              <div
                className="admin-settings__grid"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && adminFormValid && !adminAdding) {
                    e.preventDefault();
                    saveAdmin();
                  }
                }}
              >
                <Form.Group className="admin-settings__field">
                  <Form.Label>{c("admins.firstName")}</Form.Label>
                  <Form.Control type="text" value={adminForm.firstName} onChange={setAdminField("firstName")} />
                </Form.Group>
                <Form.Group className="admin-settings__field">
                  <Form.Label>{c("admins.lastName")}</Form.Label>
                  <Form.Control type="text" value={adminForm.lastName} onChange={setAdminField("lastName")} />
                </Form.Group>
                <Form.Group className="admin-settings__field">
                  <Form.Label>{c("admins.email")}</Form.Label>
                  <Form.Control type="email" value={adminForm.email} onChange={setAdminField("email")} />
                </Form.Group>
                <Form.Group className="admin-settings__field">
                  <Form.Label>{c("admins.phoneNumber")}</Form.Label>
                  <Form.Control type="text" value={adminForm.phoneNumber} onChange={setAdminField("phoneNumber")} />
                </Form.Group>
                <Form.Group className="admin-settings__field">
                  <Form.Label>{c("admins.role")}</Form.Label>
                  <Form.Select
                    value={adminForm.role}
                    onChange={setAdminField("role")}
                    disabled={isEditingAdmin && editingAdminId === currentUser?.id}
                  >
                    <option value="Administrator">{c("admins.roleAdmin")}</option>
                    <option value="Staff">{c("admins.roleStaff")}</option>
                  </Form.Select>
                  <Form.Text muted>
                    {c(adminForm.role === "Staff" ? "admins.roleStaffHint" : "admins.roleAdminHint")}
                  </Form.Text>
                </Form.Group>
                <Form.Group className="admin-settings__field">
                  <Form.Label>{c("admins.password")}</Form.Label>
                  <InputGroup>
                    <Form.Control
                      type={showAdminPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={adminForm.password}
                      onChange={setAdminField("password")}
                      placeholder={c(isEditingAdmin ? "admins.passwordEditPlaceholder" : "admins.passwordPlaceholder")}
                    />
                    <InputGroup.Text
                      role="button"
                      style={{ cursor: "pointer" }}
                      onClick={() => setShowAdminPassword((v) => !v)}
                      title={c(showAdminPassword ? "admins.hidePassword" : "admins.showPassword")}
                    >
                      {showAdminPassword ? <MdOutlineVisibilityOff /> : <MdOutlineVisibility />}
                    </InputGroup.Text>
                  </InputGroup>
                </Form.Group>
              </div>

              <div className="admin-settings__list-actions">
                <Button type="button" size="sm" disabled={adminAdding || !adminFormValid} onClick={saveAdmin}>
                  {adminAdding && <Spinner animation="border" size="sm" />} {c(isEditingAdmin ? "save" : "admins.add")}
                </Button>
                {isEditingAdmin && (
                  <Button type="button" size="sm" variant="outline-secondary" disabled={adminAdding} onClick={cancelEditAdmin}>
                    {c("admins.cancel")}
                  </Button>
                )}
              </div>

              {admins.length === 0 ? (
                <p className="admin-settings__list-empty">{c("admins.empty")}</p>
              ) : (
                <ul className="admin-settings__list">
                  {admins.map((admin) => {
                    const isSelf = admin.id === currentUser?.id;
                    const locked = admin.builtIn || isSelf;
                    return (
                      <li key={admin.id} className={editingAdminId === admin.id ? "is-editing" : ""}>
                        <span>
                          {admin.firstName} {admin.lastName}
                          {accountRole(admin) === "Staff" && (
                            <Badge bg="success" className="ms-2">
                              {c("admins.staffBadge")}
                            </Badge>
                          )}
                          <span className="admin-settings__list-sub"> · {admin.email}</span>
                          {admin.phoneNumber ? <span className="admin-settings__list-sub"> · {admin.phoneNumber}</span> : null}
                        </span>
                        <span className="admin-settings__list-actions-group">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline-secondary"
                            disabled={admin.builtIn || adminAdding}
                            onClick={() => startEditAdmin(admin)}
                            title={admin.builtIn ? c("admins.cannotEditBuiltIn") : c("admins.edit")}
                          >
                            <BsPencil />
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline-danger"
                            disabled={locked || adminRemovingId === admin.id}
                            onClick={() => removeAdmin(admin)}
                            title={isSelf ? c("admins.cannotDeleteSelf") : c("admins.delete")}
                          >
                            {adminRemovingId === admin.id ? <Spinner animation="border" size="sm" /> : <BsTrash />}
                          </Button>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminSettingsPage;
