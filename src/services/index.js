import { deleteMessage, getMessage, getMessagesByPage, sendMessage } from "./contact/contact-service";

import { cancelReservation, confirmReservation, convertReservationToContract, createReservation, createReservationAdmin, getReservationById, getReservationByIdAdmin, getReservationSchedule, getReservationsByPage, getReservationsByPageAdmin, isVehicleAvailable, updateReservationAdmin } from "./reservation/reservation-service";

import { cancelContract, changeVehicle, createContract, createInvoice, deleteContract, deleteExtension, deleteInvoice, deleteInvoicePdf, downloadContractReports, extendContract, getAdminSchedule, getAvailableCars, getContractByIdAdmin, getContractsByPage, getContractsByUser, getContractsByVehicle, getHgsPendingContracts, getInvoicePdfDownloadUrl, getInvoicePendingContracts, getInvoices, getKbsPendingContracts, getKbsReleasePendingContracts, getKbsSwapPendingChanges, getSignPendingContracts, reopenContract, returnContract, updateContract, updateInvoice, updateVehicleChangeKbs, uploadInvoicePdf, draftInvoiceWithAi } from "./contract/contract-service";

import { addContractRecord, deleteContractRecord, getContractRecords, updateContractRecord } from "./contract/contract-record-service";
import { getContractPhotos, deleteContractPhoto, getContractSignatures } from "./contract/contract-photo-service";

import { addUserDocument, createUserAdmin, deleteUser, deleteUserDocument, downloadUserReports, getCustomerScoreAdmin, getUser, getUserAdmin, getUserDocuments, getUsersByPage, login, register, renewSession, updatePassword, updateUser, updateUserAdmin } from "./user/user-service";

import { addVehicle, createInspectionAppointment, deleteVehicle, downloadVehicleReports, getExpiryAlerts, getFleetStats, getFleetStatusBoard, getInspectionAppointments, getPriceList, getVehicleById, getVehicleByIdAdmin, getVehicles, getVehiclesAdmin, getVehiclesByPage, getVehiclesByPageAdmin, markVehicleSold, unmarkVehicleSold, markVehiclePassive, unmarkVehiclePassive, updateInspectionAppointment, updateVehicleTracking, updateVehicle } from "./vehicle/vehicle-service";

import { addVehicleRecord, deleteVehicleRecord, getVehicleRecords, updateVehicleRecord } from "./vehicle/vehicle-records-service";
import { deleteModelImage, generateModelImage, listModelImages, renameModelGroup, uploadModelImage } from "./vehicle/vehicle-model-image-service";
import { addVehicleDocument, deleteVehicleDocument, getVehicleDocuments, addRecordDocument, getRecordDocuments } from "./vehicle/vehicle-document-service";

import { addBranch, deleteBranch, getBranches, getPublicBranches, updateBranch } from "./branch/branch-service";
import { addLocation, deleteLocation, getLocations, updateLocation, uploadLocationImage } from "./location/location-service";

import { addCorporate, deleteCorporate, getCorporate, getCorporates, updateCorporate } from "./corporate/corporate-service";

import { addExtra, deleteExtra, getExtras, updateExtra } from "./extra/extra-service";

import { addAnnouncement, deleteAnnouncement, getActiveAnnouncements, getAnnouncements, updateAnnouncement } from "./announcement/announcement-service";
import { addCampaign, deleteCampaign, getCampaigns, getCampaignsAdmin, updateCampaign, uploadCampaignImage } from "./campaign/campaign-service";
import { addBlogPost, deleteBlogPost, getBlogPostBySlug, getBlogPosts, getBlogPostsAdmin, updateBlogPost, uploadBlogImage } from "./blog/blog-service";
import {
  approveReview,
  clearGoogleReviewRequested,
  deleteReview,
  getGoogleReviewRequests,
  getReviews,
  getReviewsByPageAdmin,
  markGoogleReviewRequested,
  rejectReview,
  submitReview,
} from "./review/review-service";
import { getSettings, updateSettings } from "./settings/settings-service";
import { getKabisSystems, addKabisSystem, deleteKabisSystem } from "./kabis-system/kabis-system-service";
import { acknowledgeTelematicsAlerts, calibrateVehicleKm, getContractDriving, getContractRoute, getHgsReport, getFleetPositions, getGpsStatus, getTelematicsAccessLogs, getTelematicsAlerts, getVehicleDeviceKm, getVehicleRoute, getVehicleTelematics, grantLocationAccess, sendGpsTestEmail, setVehicleTracker } from "./telematics/telematics-service";

import { addLedgerEntry, deleteLedgerEntry, getUserLedger, updateLedgerEntry } from "./ledger/ledger-service";
import { extractDocument } from "./document-ai/document-ai-service";

import { encryptedLocalStorage } from "./encrypt-storage/encrypt-storage";
import { authHeader } from "./auth-header/auth-header";

export const services = {
    documentAi: {
        extractDocument,
    },
    contact: {
        // COMMON ENDPOINTS
        sendMessage,
        // ADMIN ENDPOINTS
        deleteMessage,
        getMessage,
        getMessagesByPage,
    },
    reservation: {
        // CUSTOMER BOOKING
        createReservation,
        getReservationById,
        getReservationsByPage,
        isVehicleAvailable,
        // ADMIN BOOKING
        getReservationsByPageAdmin,
        getReservationByIdAdmin,
        createReservationAdmin,
        updateReservationAdmin,
        confirmReservation,
        cancelReservation,
        convertReservationToContract,
        getReservationSchedule,
    },
    contract: {
        getContractsByPage,
        getContractsByUser,
        getContractsByVehicle,
        getContractByIdAdmin,
        createContract,
        updateContract,
        deleteContract,
        returnContract,
        cancelContract,
        reopenContract,
        extendContract,
        deleteExtension,
        changeVehicle,
        getInvoices,
        getInvoicePdfDownloadUrl,
        createInvoice,
        updateInvoice,
        deleteInvoice,
        uploadInvoicePdf,
        deleteInvoicePdf,
        getAvailableCars,
        getAdminSchedule,
        getHgsPendingContracts,
        getInvoicePendingContracts,
        getKbsPendingContracts,
        getKbsReleasePendingContracts,
        getKbsSwapPendingChanges,
        updateVehicleChangeKbs,
        draftInvoiceWithAi,
        getSignPendingContracts,
        downloadContractReports,
        getRecords: getContractRecords,
        addRecord: addContractRecord,
        updateRecord: updateContractRecord,
        deleteRecord: deleteContractRecord,
        getPhotos: getContractPhotos,
        deletePhoto: deleteContractPhoto,
        getSignatures: getContractSignatures,
    },
    user: {
        // COMMON ENDPOINTS
        login,
        register,
        renewSession,
        // USER ENDPOINTS
        getUser,
        updateUser,
        updatePassword,
        // ADMIN ENDPOINTS
        createUserAdmin,
        deleteUser,
        downloadUserReports,
        getUserAdmin,
        getCustomerScoreAdmin,
        getUsersByPage,
        updateUserAdmin,
        getUserDocuments,
        addUserDocument,
        deleteUserDocument,
    },
    vehicle: {
        // COMMON ENDPOINTS
        getVehicleById,
        getVehicles,
        getVehiclesByPage,
        // ADMIN ENDPOINTS
        getVehicleByIdAdmin,
        getVehiclesAdmin,
        addVehicle,
        deleteVehicle,
        markVehicleSold,
        unmarkVehicleSold,
        markVehiclePassive,
        unmarkVehiclePassive,
        updateVehicleTracking,
        downloadVehicleReports,
        getFleetStats,
        getExpiryAlerts,
        getInspectionAppointments,
        createInspectionAppointment,
        updateInspectionAppointment,
        getFleetStatusBoard,
        getVehiclesByPageAdmin,
        getPriceList,
        updateVehicle,
        // MODEL IMAGE LIBRARY (marka+model başına tek görsel)
        listModelImages,
        uploadModelImage,
        generateModelImage,
        deleteModelImage,
        renameModelGroup,
        // VEHICLE SUB-RECORDS (insurance / tax / maintenance / inspection)
        getVehicleRecords,
        addVehicleRecord,
        updateVehicleRecord,
        deleteVehicleRecord,
        // VEHICLE DOCUMENTS (ruhsat vb. genel evraklar)
        getVehicleDocuments,
        addVehicleDocument,
        deleteVehicleDocument,
        // RECORD DOCUMENTS (belirli sigorta/vergi/bakım/muayene kaydına bağlı evrak)
        getRecordDocuments,
        addRecordDocument,
    },
    branch: {
        getBranches,
        getPublicBranches,
        addBranch,
        updateBranch,
        deleteBranch,
    },
    location: {
        getLocations,
        addLocation,
        updateLocation,
        deleteLocation,
        uploadLocationImage,
    },
    corporate: {
        getCorporates,
        getCorporate,
        addCorporate,
        updateCorporate,
        deleteCorporate,
    },
    extra: {
        getExtras,
        addExtra,
        updateExtra,
        deleteExtra,
    },
    announcement: {
        getActiveAnnouncements,
        getAnnouncements,
        addAnnouncement,
        updateAnnouncement,
        deleteAnnouncement,
    },
    campaign: {
        getCampaigns,
        getCampaignsAdmin,
        addCampaign,
        updateCampaign,
        deleteCampaign,
        uploadCampaignImage,
    },
    blog: {
        getBlogPosts,
        getBlogPostBySlug,
        getBlogPostsAdmin,
        addBlogPost,
        updateBlogPost,
        deleteBlogPost,
        uploadBlogImage,
    },
    review: {
        getReviews,
        submitReview,
        getReviewsByPageAdmin,
        approveReview,
        rejectReview,
        deleteReview,
        getGoogleReviewRequests,
        markGoogleReviewRequested,
        clearGoogleReviewRequested,
    },
    ledger: {
        getUserLedger,
        addLedgerEntry,
        updateLedgerEntry,
        deleteLedgerEntry,
    },
    settings: {
        getSettings,
        updateSettings,
    },
    kabisSystem: {
        getKabisSystems,
        addKabisSystem,
        deleteKabisSystem,
    },
    telematics: {
        getFleetPositions,
        getVehicleTelematics,
        setVehicleTracker,
        grantLocationAccess,
        getVehicleRoute,
        getContractRoute,
        getTelematicsAccessLogs,
        getTelematicsAlerts,
        acknowledgeTelematicsAlerts,
        getVehicleDeviceKm,
        calibrateVehicleKm,
        getGpsStatus,
        sendGpsTestEmail,
        getContractDriving,
        getHgsReport,
    },
    encryptedLocalStorage,
    authHeader
}
