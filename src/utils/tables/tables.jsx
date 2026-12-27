import { formatDateTime } from "../functions/functions";
const API_URL = import.meta.env.VITE_APP_API_URL;

export const getAdminReservationsColumns = (t) => [
    {
        name: t("table.reservation.vehicle"),
        selector: (row) => row?.car?.model,
    },
    {
        name: t("table.reservation.pickup"),
        selector: (row) => row?.pickUpLocation,
    },
    {
        name: t("table.reservation.dropoff"),
        selector: (row) => row?.dropOffLocation,
    },
    {
        name: t("table.reservation.price"),
        selector: (row) => `$ ${row?.totalPrice}`,
    },
];

export const getAdminContactMessagesColumns = (t) => [
    {
        name: t("table.contactMessage.date"),
        selector: (row) => row?.createdAt,
        format: (row) => formatDateTime(row?.createdAt),
        sortable: true,
    },
    {
        name: t("table.contactMessage.senderName"),
        selector: (row) => row?.name,
        sortable: true,
    },
    {
        name: t("table.contactMessage.senderEmail"),
        selector: (row) => row?.email,
        sortable: true,
    },
    {
        name: t("table.contactMessage.phone"),
        selector: (row) => row?.phone || "—",
    },
    {
        name: t("table.contactMessage.subject"),
        selector: (row) => row?.subject,
        sortable: true,
    },
];

export const getAdminVehiclesColumns = (t, tCommon, showSold = false) => {
    const STATUS_BADGE = {
        AVAILABLE: { label: t("vehicleStatus.AVAILABLE"), background: "#1b7a43" },
        RENTED: { label: t("vehicleStatus.RENTED"), background: "#c98a1f" },
        OUT_OF_SERVICE: { label: t("vehicleStatus.OUT_OF_SERVICE"), background: "#b93a3a" },
        SOLD: { label: t("vehicleStatus.SOLD"), background: "#6b7280" },
    };

    return [
        {
            name: t("table.vehicle.image"),
            width: "80px",
            // A vehicle saved without a photo has an empty image list; asking
            // for /files/display/undefined just 404s and shows a broken icon.
            selector: (row) =>
                row?.image?.[0] ? (
                    <img
                        src={`${API_URL}/files/display/${row.image[0]}`}
                        alt={row?.model}
                        title={row?.model}
                        width={60}
                        height={38}
                        style={{
                            objectFit: "contain",
                            pointerEvents: "none",
                        }}
                    />
                ) : (
                    <span
                        title={row?.model}
                        style={{ display: "inline-block", width: 60, textAlign: "center", color: "#9ca3af" }}
                    >
                        —
                    </span>
                ),
        },
        {
            name: t("table.vehicle.plate"),
            selector: (row) => row?.licensePlate,
        },
        {
            name: t("table.vehicle.brand"),
            selector: (row) => row?.brand,
        },
        {
            name: t("table.vehicle.model"),
            selector: (row) => row?.model,
        },
        {
            name: t("table.vehicle.branch"),
            selector: (row) => row?.branch?.name || "-",
        },
        {
            name: t("table.vehicle.transmission"),
            selector: (row) => (row?.transmission ? tCommon(`options.transmissionTypes.${row.transmission}`) : "-"),
        },
        {
            name: t("table.vehicle.fuel"),
            selector: (row) => (row?.fuelType ? tCommon(`options.fuelTypes.${row.fuelType}`) : "-"),
        },
        {
            name: t("table.vehicle.status"),
            selector: (row) => {
                const status = STATUS_BADGE[row?.status];
                if (!status) return null;
                return (
                    <span
                        style={{
                            backgroundColor: status.background,
                            color: "#fff",
                            padding: "0.25rem 0.6rem",
                            borderRadius: "4px",
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            whiteSpace: "nowrap",
                        }}
                    >
                        {status.label}
                    </span>
                );
            },
        },
        ...(showSold
            ? [
                  {
                      name: t("vehicles.saleDateColumn"),
                      selector: (row) =>
                          row?.soldAt ? new Date(row.soldAt).toLocaleDateString("tr-TR") : "-",
                  },
              ]
            : []),
    ];
};
