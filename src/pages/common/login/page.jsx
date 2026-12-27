import { useState } from "react";
import { Button, Form, Spinner } from "react-bootstrap";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import { loginFailure, loginSuccess } from "../../../store";
import { useFormik } from "formik";
import { services } from "../../../services/";
import { utils } from "../../../utils";
import { CustomForm, PasswordInput } from "../../../components";
import { constants } from "../../../constants";
import { safeReturnPath } from "../../../services/session-expiry/session-expiry";
import "./style.scss";

const { routes } = constants;

const LoginPage = () => {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const dispatch = useDispatch();
    const { t } = useTranslation("auth");

    const onSubmit = async (values) => {
        setLoading(true);
        try {
            // istegini endpointe gonder
            const data = await services.user.login(values);
            // token'i sifrelenmis localstorage'e kaydet
            services.encryptedLocalStorage.setItem(
                "rentwintoken",
                data.token
            );
            // token ile kullanici bilgilerini al
            const responseUser = await services.user.getUser();
            // kullanici bilgilerini merkezi state'e kaydet
            dispatch(loginSuccess(responseUser));
            await utils.functions.swalToast(
                t("login.successToast"),
                "success"
            );
            // ?next= is set when an expired session sent the user here.
            const isAdmin = responseUser?.roles?.includes("Administrator");
            const next = safeReturnPath(searchParams.get("next"));
            navigate(
                next && (isAdmin || !next.startsWith("/admin"))
                    ? next
                    : isAdmin
                        ? routes.adminDashboard
                        : routes.home
            );
        } catch (error) {
            dispatch(loginFailure());
            // The backend's own message (e.g. "Invalid email or password.") is
            // always English — show our localized copy for the one case we
            // expect (wrong credentials) instead of leaking it untranslated.
            utils.functions.swalToast(
                error?.response?.status === 401
                    ? t("errors.invalidCredentials")
                    : t("errors.generic"),
                "error"
            );
        } finally {
            setLoading(false);
        }
    };

    const formik = useFormik({
        initialValues: utils.initialValues.loginFormInitialValues,
        validationSchema: utils.validations.loginFormValidationSchema,
        onSubmit,
    });

    return (
        <Form noValidate onSubmit={formik.handleSubmit} className="login-form">
            <CustomForm
                formik={formik}
                name="email"
                label={t("login.emailLabel")}
                placeholder={t("login.emailPlaceholder")}
                type="email"
            />
            <PasswordInput
                formik={formik}
                name="password"
                label={t("login.passwordLabel")}
                placeholder={t("login.passwordPlaceholder")}
            />
            <Form.Check
                type="checkbox"
                id="login-remember"
                className="login-form__remember"
                label={t("login.remember")}
                {...formik.getFieldProps({ name: "remember", type: "checkbox" })}
            />
            <Button
                type="submit"
                disabled={!(formik.dirty && formik.isValid) || loading}>
                {loading && <Spinner animation="border" size="sm" />} {t("login.loginButton")}
            </Button>
            <p>{t("login.or")}</p>
            <Button
                variant="outline-primary"
                onClick={() => navigate(routes.register)}
                disabled={loading}>
                {t("login.registerButton")}
            </Button>
        </Form>
    );
};

export default LoginPage;
