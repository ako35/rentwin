import moment from "moment/moment";
import { constants } from "../../constants";

// LOGIN FORM
export const loginFormInitialValues = {
    email: "",
    password: "",
    remember: false,
};

// REGISTER FORM
export const registerFormInitialValues = {
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phoneNumber: "",
    address: "",
    zipCode: "",
    kvkkConsent: false,
};

// CONTACT FORM
export const contactFormInitialValues = {
    name: "",
    email: "",
    phone: "",
    subject: "",
    body: "",
    kvkk: false,
};

// REVIEW FORM (/yorumlar)
export const reviewFormInitialValues = {
    name: "",
    rating: 0,
    body: "",
    kvkkConsent: false,
    company: "", // honeypot — always sent, always empty for real users
};

// HOMEPAGE RESERVATION SEARCH
export const reservationSearchInitialValues = () => ({
    rentalType: "DAILY", // "DAILY" | "MONTHLY" — picks which tab/fields render
    pickUpLocation: "Aliağa",
    dropOffLocation: "Aliağa",
    differentDropOff: false,
    pickUpDate: moment().format("YYYY-MM-DD"),
    pickUpTime: "10:00",
    dropOffDate: moment().add(3, "days").format("YYYY-MM-DD"),
    dropOffTime: "10:00",
    months: 1, // MONTHLY only
});

// BOOKING FORM
export const bookingFormInitialValues = {
    pickUpLocation: "Aliağa",
    dropOffLocation: "Aliağa",
    pickUpDate: "",
    dropOffDate: "",
    pickUpTime: "",
    dropOffTime: "",
    terms: false,
};

/////////////// USER INITIAL VALUES ///////////////

// PASSWORD FORM
export const userPasswordFormInitialValues = {
    oldPassword: "",
    newPassword: "",
    confirmPassword: ""
};

/////////////// ADMIN INITIAL VALUES ///////////////

// NEW VEHICLE FORM
export const adminNewVehicleFormInitialValues = {
    brand: "",
    model: "",
    licensePlate: "",
    transmission: constants.transmissionTypes[0].value,
    fuelType: constants.fuelTypes[0].value,
    bodyType: constants.vehicleBodyTypes[0].value,
    outOfService: false,
    branchId: "",
    modelYear: "",
    chassisNo: "",
    engineNo: "",
    currentKm: "",
    maintenanceIntervalKm: "",
    currentFuelEighths: "",
    registrationSerialNo: "",
    registrationDate: "",
    color: "",
    notes: "",
};

// VEHICLE SUB-RECORD FORMS (insurance / tax / maintenance / inspection)
export const vehicleInsuranceInitialValues = {
    type: constants.insuranceTypes[0].value,
    company: "",
    policyNo: "",
    startDate: "",
    endDate: "",
    premium: "",
    notes: "",
};

export const vehicleTaxInitialValues = {
    period: new Date().getFullYear(),
    installment: constants.taxInstallments[0].value,
    amount: "",
    dueDate: "",
    paidDate: "",
    notes: "",
};

export const vehicleMaintenanceInitialValues = {
    type: constants.maintenanceTypes[0].value,
    date: "",
    odometer: "",
    vendor: "",
    description: "",
    cost: "",
    nextDate: "",
    nextOdometer: "",
};

export const vehicleInspectionInitialValues = {
    type: constants.inspectionTypes[0].value,
    date: "",
    result: constants.inspectionResults[0].value,
    expiryDate: "",
    station: "",
    cost: "",
    notes: "",
};
