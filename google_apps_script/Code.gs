/**
 * FLEDX DELIVERY SERVICE — Google Apps Script Web App Entry Router
 */

function doGet(e) {
  return jsonOk_('FLEDX Delivery Service Apps Script API is active.', {
    service: 'FLEDX_API',
    timezone: 'Asia/Dubai'
  });
}

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var payload = JSON.parse(raw);
    var action = String(payload.action || '').trim();

    switch (action) {
      // Authentication
      case 'registerRider': return handleRegisterRider_(payload);
      case 'loginRider': return handleLoginRider_(payload);
      case 'validateSession': return handleValidateSession_(payload);
      case 'logoutRider': return handleLogoutRider_(payload);
      case 'adminLogin': return handleAdminLogin_(payload);
      case 'adminGoogleSignIn': return handleAdminGoogleSignIn_(payload);
      case 'validateAdminSession': return handleValidateAdminSession_(payload);
      case 'refreshAdminSession': return handleRefreshAdminSession_(payload);
      case 'adminLogout': return handleAdminLogout_(payload);
      case 'adminLogoutAllDevices': return handleAdminLogoutAllDevices_(payload);
      case 'adminGetSessionAudit': return handleAdminGetSessionAudit_(payload);

      // Rider
      case 'getDropdownData': return handleGetDropdownData_();
      case 'getRiderDashboard': return handleGetRiderDashboard_(payload);
      case 'getMyPenalties': return handleGetMyPenalties_(payload);
      case 'getRiderProfile': return handleGetRiderProfile_(payload);
      case 'updateRiderProfile': return handleUpdateRiderProfile_(payload);
      case 'uploadProfilePhoto': return handleUploadProfilePhoto_(payload);

      // Bike
      case 'getCurrentAssignedBike': return handleGetCurrentAssignedBike_(payload);
      case 'getBikeMulkiya': return handleGetBikeMulkiya_(payload);
      case 'getBikeHistory': return handleGetBikeHistory_(payload);

      // Documents
      case 'uploadDocument': return handleUploadDocument_(payload);
      case 'getMyDocuments': return handleGetMyDocuments_(payload);
      case 'getDocumentSecurely': return handleGetDocumentSecurely_(payload);

      // Oil Change
      case 'getOilChangeStatus': return handleGetOilChangeStatus_(payload);
      case 'submitOilChangeRequest': return handleSubmitOilChangeRequest_(payload);
      case 'getMyOilChangeRequests': return handleGetMyOilChangeRequests_(payload);

      // Requests & Notifications
      case 'submitRequest': return handleSubmitRequest_(payload);
      case 'getMyRequests': return handleGetMyRequests_(payload);
      case 'getMyNotifications': return handleGetMyNotifications_(payload);
      case 'markNotificationRead': return handleMarkNotificationRead_(payload);

      // Chat
      case 'getMyConversation': return handleGetMyConversation_(payload);
      case 'sendChatMessage': return handleSendChatMessage_(payload);
      case 'getUnreadMessageCount': return handleGetUnreadMessageCount_(payload);
      case 'getChatCounterparty': return handleGetChatCounterparty_(payload);

      // Admin & Forms Operations
      case 'getAdminDashboard': return handleGetAdminDashboard_(payload);
      case 'searchRiders': return handleSearchRiders_(payload);
      case 'getAvailableBikes': return handleGetAvailableBikes_(payload);
      case 'searchBikes': return handleSearchBikes_(payload);
      case 'getAllRiders': return handleGetAllRiders_(payload);
      case 'approveRider': return handleApproveRider_(payload);
      case 'rejectRider': return handleRejectRider_(payload);
      case 'suspendRider': return handleSuspendRider_(payload);
      case 'adminAddRider': return handleAdminAddRider_(payload);
      case 'adminUpdateRider': return handleAdminUpdateRider_(payload);
      case 'getAllBikes': return handleGetAllBikes_(payload);
      case 'getCompleteBikeInventory': return handleGetCompleteBikeInventory_(payload);
      case 'submitParkingTransfer': return handleSubmitParkingTransfer_(payload);
      case 'submitBikeDamageReport': return handleSubmitBikeDamageReport_(payload);
      case 'addBike': return handleAddBike_(payload);
      case 'updateBike': return handleUpdateBike_(payload);
      case 'createHandover': return handleCreateHandover_(payload);
      case 'createReceiving': return handleCreateReceiving_(payload);
      case 'createBikeInspection': return handleCreateBikeInspection_(payload);
      case 'getBikeInspections': return handleGetBikeInspections_(payload);
      case 'getMaintenanceHistory': return handleGetMaintenanceHistory_(payload);
      case 'resolveMaintenance': return handleResolveMaintenance_(payload);
      case 'getPenaltyRecords': return handleGetPenaltyRecords_(payload);
      case 'createPenalty': return handleCreatePenalty_(payload);
      case 'reviewPenalty': return handleReviewPenalty_(payload);
      case 'recordPenaltyPayment': return handleRecordPenaltyPayment_(payload);
      case 'updatePenaltyRecord': return handleUpdatePenaltyRecord_(payload);
      case 'getLiveAssignments': return handleGetLiveAssignments_(payload);
      case 'getAllDocuments': return handleGetAllDocuments_(payload);
      case 'getDriveFilesRegistry': return handleGetDriveFilesRegistry_(payload);
      case 'runMulkiyaExpiryCheck': return handleRunMulkiyaExpiryCheck_(payload);
      case 'replaceDocument': return handleReplaceDocument_(payload);
      case 'reviewDocument': return handleReviewDocument_(payload);
      case 'getAllRequests': return handleGetAllRequests_(payload);
      case 'reviewRequest': return handleReviewRequest_(payload);
      case 'getOilBaselines': return handleGetOilBaselines_(payload);
      case 'addOilBaseline': return handleAddOilBaseline_(payload);
      case 'deleteOilBaseline': return handleDeleteOilBaseline_(payload);
      case 'getOilChangeRequests': return handleGetOilChangeRequests_(payload);
      case 'adminReviewOilRequest': return handleAdminReviewOilRequest_(payload);
      case 'adminVerifyOilCompletion': return handleAdminVerifyOilCompletion_(payload);
      case 'approveOilChange': return handleApproveOilChange_(payload);
      case 'rejectOilChange': return handleRejectOilChange_(payload);
      case 'getAllConversations': return handleGetAllConversations_(payload);
      case 'markAdminConversationRead': return handleMarkAdminConversationRead_(payload);
      case 'sendAdminMessage': return handleSendAdminMessage_(payload);
      case 'getActivityLogs': return handleGetActivityLogs_(payload);
      case 'manageDropdowns': return handleManageDropdowns_(payload);
      case 'getAdminUsers': return handleGetAdminUsers_(payload);
      case 'manageAdminUser': return handleManageAdminUser_(payload);
      case 'getSettings': return handleGetSettings_(payload);
      case 'updateSettings': return handleUpdateSettings_(payload);
      case 'syncFromServer': return handleSyncFromServer_(payload);
      case 'syncIncrementalEvents': return handleSyncIncrementalEvents_(payload);
      case 'pullAllToServer': return handlePullAllToServer_(payload);
      case 'pullIncrementalChanges': return handlePullIncrementalChanges_(payload);
      case 'runDataReconciliation': return handleRunDataReconciliationGas_(payload);
      case 'uploadFileToDrive': return handleUploadFileToDrive_(payload);
      case 'verifyDriveFile': return handleVerifyDriveFile_(payload);
      case 'getDriveFile': return handleGetDriveFile_(payload);

      // Mechanic & Oil Change Mechanic Operations
      case 'registerMechanic': return handleRegisterMechanic_(payload);
      case 'loginMechanic': return handleLoginMechanic_(payload);
      case 'loginOilChangeMechanic': return handleLoginOilChangeMechanic_(payload);
      case 'validateOilMechanicSession': return handleValidateOilMechanicSession_(payload);
      case 'logoutOilMechanic': return handleLogoutOilMechanic_(payload);
      case 'getOilMechanicDashboard': return handleGetOilMechanicDashboard_(payload);
      case 'getMechanicDashboard': return handleGetMechanicDashboard_(payload);
      case 'getMechanicJobs': return handleGetMechanicJobs_(payload);
      case 'mechanicUpdateJob': return handleMechanicUpdateJob_(payload);
      case 'mechanicCheckIn': return handleMechanicCheckIn_(payload);
      case 'mechanicCheckOut': return handleMechanicCheckOut_(payload);
      case 'mechanicBreakToggle': return handleMechanicBreakToggle_(payload);
      case 'mechanicRequestOvertime': return handleMechanicRequestOvertime_(payload);
      case 'getMechanicAttendance': return handleGetMechanicAttendance_(payload);
      case 'getMechanicOvertime': return handleGetMechanicOvertime_(payload);
      case 'mechanicStartDuty': return handleMechanicStartDuty_(payload);
      case 'mechanicEndDuty': return handleMechanicEndDuty_(payload);
      case 'getMechanicDutyState': return handleGetMechanicDutyState_(payload);
      case 'adminGetAllMechanics': return handleAdminGetAllMechanics_(payload);
      case 'adminCreateMechanic': return handleAdminCreateMechanic_(payload);
      case 'adminToggleMechanicStatus': return handleAdminToggleMechanicStatus_(payload);
      case 'adminUpdateMechanicRole': return handleAdminUpdateMechanicRole_(payload);
      case 'adminResetMechanicPassword': return handleAdminResetMechanicPassword_(payload);
      case 'adminApproveMechanic': return handleAdminApproveMechanic_(payload);
      case 'adminAssignOilMechanic': return handleAdminAssignOilMechanic_(payload);
      case 'getMechanicAssignments': return handleGetMechanicAssignments_(payload);
      case 'adminAssignMechanicJob': return handleAdminAssignMechanicJob_(payload);
      case 'adminGetMechanicAttendance': return handleAdminGetMechanicAttendance_(payload);
      case 'adminGetMechanicDutyRecords': return handleAdminGetMechanicDutyRecords_(payload);
      case 'adminGetMechanicOvertime': return handleAdminGetMechanicOvertime_(payload);
      case 'adminReviewMechanicOvertime': return handleAdminReviewMechanicOvertime_(payload);
      case 'adminGetMechanicJobs': return handleAdminGetMechanicJobs_(payload);
      case 'getMechanicOilRequests': return handleGetMechanicOilRequests_(payload);
      case 'mechanicAcceptOilJob': return handleMechanicAcceptOilJob_(payload);
      case 'mechanicStartOilService': return handleMechanicStartOilService_(payload);
      case 'mechanicCompleteOilService': return handleMechanicCompleteOilService_(payload);

      // Team Contacts
      case 'getTeamContacts': return handleGetTeamContacts_(payload);
      case 'adminGetTeamContacts': return handleAdminGetTeamContacts_(payload);
      case 'adminSaveTeamContact': return handleAdminSaveTeamContact_(payload);
      case 'adminDeleteTeamContact': return handleAdminDeleteTeamContact_(payload);

      // Emergency Alerts & Admin Broadcast Notifications
      case 'getEmergencyAlerts': return handleGetEmergencyAlerts_(payload);
      case 'submitEmergencyAlert': return handleSubmitEmergencyAlert_(payload);
      case 'resolveEmergencyAlert': return handleResolveEmergencyAlert_(payload);
      case 'adminSendAlertNotification': return handleAdminSendAlertNotification_(payload);
      case 'adminGetSentAlerts': return handleAdminGetSentAlerts_(payload);
      case 'getMechanicNotifications': return handleGetMechanicNotifications_(payload);
      case 'markMechanicNotificationRead': return handleMarkMechanicNotificationRead_(payload);

      // Parts Catalogue, Rider Part/Repair Requests, Mechanic Unlisted Parts & Invoices
      case 'getPartsCatalogue': return handleGetPartsCatalogue_(payload);
      case 'getPartsPriceHistory': return handleGetPartsPriceHistory_(payload);
      case 'adminSavePart': return handleAdminSavePart_(payload);
      case 'adminTogglePartStatus': return handleAdminTogglePartStatus_(payload);
      case 'riderSubmitPartRequest': return handleRiderSubmitPartRequest_(payload);
      case 'riderSubmitRepairRequest': return handleRiderSubmitRepairRequest_(payload);
      case 'getMyPartsAndRepairRequests': return handleGetMyPartsAndRepairRequests_(payload);
      case 'adminGetPartsAndRepairRequests': return handleAdminGetPartsAndRepairRequests_(payload);
      case 'adminReviewRiderPartRequest': return handleAdminReviewRiderPartRequest_(payload);
      case 'adminReviewRepairRequest': return handleAdminReviewRepairRequest_(payload);
      case 'mechanicSubmitOtherPartRequest': return handleMechanicSubmitOtherPartRequest_(payload);
      case 'adminReviewOtherPartRequest': return handleAdminReviewOtherPartRequest_(payload);
      case 'getOilChangeInvoices': return handleGetOilChangeInvoices_(payload);
      case 'getAdminReports': return handleGetAdminReports_(payload);

      // Connection Health Check, Soft Delete & Bulk Import
      case 'healthCheck':
      case 'testConnection': return handleTestConnection_(payload);
      case 'softDeleteRecord':
      case 'bulkSoftDeleteRecords': return handleSoftDeleteRecord_(payload);
      case 'getRecycleBin': return handleGetRecycleBin_(payload);
      case 'restoreRecord': return handleRestoreRecord_(payload);
      case 'permanentDeleteRecord':
      case 'bulkPermanentDeleteRecords': return handlePermanentDeleteRecord_(payload);
      case 'emptyRecycleBin': return handleEmptyRecycleBin_(payload);
      case 'bulkImportData': return handleBulkImportData_(payload);
      case 'getSyncVersion': return handleGetSyncVersion_();
      case 'ensureCentralDriveFolders': return handleEnsureCentralDriveFolders_(payload);
      case 'shareAdminAccessGas': return handleShareAdminAccessGas_(payload);
      case 'getCentralResources': {
        requireAdminSession_(payload);
        var props = PropertiesService.getScriptProperties();
        var subMap = {};
        try { subMap = JSON.parse(props.getProperty('CENTRAL_DRIVE_SUBFOLDERS_JSON') || '{}'); } catch (e) {}
        var rootId =
          props.getProperty('CENTRAL_DRIVE_FOLDER_ID') ||
          props.getProperty(PROP_KEYS.ROOT_FOLDER_ID) ||
          '';
        var driveAccessible = false;
        if (rootId) {
          try {
            var rfCheck = DriveApp.getFolderById(rootId);
            driveAccessible = Boolean(rfCheck && !rfCheck.isTrashed());
          } catch (e) {
            driveAccessible = false;
          }
        }
        return jsonOk_('Central resources loaded.', {
          spreadsheetId: getSpreadsheet_().getId(),
          spreadsheetUrl: getSpreadsheet_().getUrl(),
          rootFolderId: driveAccessible ? rootId : '',
          rootFolderUrl: driveAccessible && rootId ? ('https://drive.google.com/drive/folders/' + rootId) : '',
          driveConnected: driveAccessible,
          subfolders: subMap
        });
      }
      case 'getPushConfig': return jsonOk_('Push configuration loaded.', { enabled: false, mode: 'GAS_IN_APP_POLLING' });

      // Fine Management, Matching, Invoices, Payments, Black Points & Disputes
      case 'adminPreviewFineImport': return handleAdminPreviewFineImport_(payload);
      case 'adminCommitFineImport': return handleAdminCommitFineImport_(payload);
      case 'adminGetFineDashboard': return handleAdminGetFineDashboard_(payload);
      case 'adminGetFines': return handleAdminGetFines_(payload);
      case 'adminGetMonthlyFineReports': return handleAdminGetMonthlyFineReports_(payload);
      case 'adminBulkFineAction': return handleAdminBulkFineAction_(payload);
      case 'adminRematchUnmatchedFines': return handleAdminRematchUnmatchedFines_(payload);
      case 'adminResolveUnmatchedFine': return handleAdminResolveUnmatchedFine_(payload);
      case 'adminGetFinePayments': return handleAdminGetFinePayments_(payload);
      case 'adminVerifyFinePayment': return handleAdminVerifyFinePayment_(payload);
      case 'adminUpdateBlackPoints': return handleAdminUpdateBlackPoints_(payload);
      case 'adminGetFineSettings': return handleAdminGetFineSettings_(payload);
      case 'adminSaveFineSettings': return handleAdminSaveFineSettings_(payload);
      case 'getFineInvoiceDetail': return handleGetFineInvoiceDetail_(payload);
      case 'riderGetMyFines': return handleRiderGetMyFines_(payload);
      case 'riderSubmitFinePayment': return handleRiderSubmitFinePayment_(payload);
      case 'riderSubmitFineDispute': return handleRiderSubmitFineDispute_(payload);
      case 'riderGetMyDisputes': return handleRiderGetMyDisputes_(payload);
      case 'adminGetFineDisputes': return handleAdminGetFineDisputes_(payload);
      case 'adminReviewFineDispute': return handleAdminReviewFineDispute_(payload);

      // Additional Oil Attachments, Rider Account Controls, Sync Controls & Utilities
      case 'attachOilChangeFiles': return handleAttachOilChangeFiles_(payload);
      case 'bulkUploadDocuments': return handleBulkUploadDocuments_(payload);
      case 'syncPendingDriveFiles': return handleSyncPendingDriveFiles_(payload);
      case 'adminGetSyncControlStatus': return handleAdminGetSyncControlStatus_(payload);
      case 'adminRetryFailedSyncEvents': return handleAdminRetryFailedSyncEvents_(payload);
      case 'adminResolveSyncConflict': return handleAdminResolveSyncConflict_(payload);
      case 'adminRunDataReconciliation': return handleAdminRunDataReconciliation_(payload);
      case 'adminGetRiderAccounts': return handleAdminGetRiderAccounts_(payload);
      case 'adminSetRiderAccountStatus': return handleAdminSetRiderAccountStatus_(payload);
      case 'adminLogoutRiderAllDevices': return handleAdminLogoutRiderAllDevices_(payload);
      case 'adminForceRiderPasswordReset': return handleAdminForceRiderPasswordReset_(payload);
      case 'adminApprovePasswordResetRequest': return handleAdminApprovePasswordResetRequest_(payload);
      case 'riderSelfResetPin': return handleRiderSelfResetPin_(payload);
      case 'riderRequestPasswordReset': return handleRiderRequestPasswordReset_(payload);
      case 'riderCompletePasswordReset': return handleRiderCompletePasswordReset_(payload);
      case 'logBulkExport': return handleLogBulkExport_(payload);
      case 'registerDeviceToken': return handleRegisterDeviceToken_(payload);
      case 'updateAppDownload': return handleUpdateAppDownload_(payload);

      // Document, Permit & Equipment Management System
      case 'getDocEquipmentDashboard': return handleGetDocEquipmentDashboard_(payload);
      case 'getRiderDocumentsList': return handleGetRiderDocumentsList_(payload);
      case 'saveRiderDocument': return handleSaveRiderDocument_(payload);
      case 'deleteRiderDocument': return handleDeleteRiderDocument_(payload);
      case 'getBikeDocumentsList': return handleGetBikeDocumentsList_(payload);
      case 'saveBikeDocument': return handleSaveBikeDocument_(payload);
      case 'deleteBikeDocument': return handleDeleteBikeDocument_(payload);
      case 'bulkUpdateDocuments': return handleBulkUpdateDocuments_(payload);
      case 'getEquipmentInventory': return handleGetEquipmentInventory_(payload);
      case 'saveEquipmentItem': return handleSaveEquipmentItem_(payload);
      case 'getEquipmentAssignments': return handleGetEquipmentAssignments_(payload);
      case 'assignEquipment': return handleAssignEquipment_(payload);
      case 'returnEquipment': return handleReturnEquipment_(payload);
      case 'transferEquipment': return handleTransferEquipment_(payload);
      case 'getDocumentAlerts': return handleGetDocumentAlerts_(payload);
      case 'runDocumentExpiryAlertsCheck': return handleRunDocumentExpiryAlertsCheck_(payload);
      case 'acknowledgeDocumentAlert': return handleAcknowledgeDocumentAlert_(payload);
      case 'riderGetMyDocsAndEquipment': return handleRiderGetMyDocsAndEquipment_(payload);
      case 'syncDriveDocuments': return handleSyncDriveDocuments_(payload);
      case 'riderSyncMyDriveDocuments': return handleRiderSyncMyDriveDocuments_(payload);
      case 'mechanicSyncBikeDriveDocuments': return handleMechanicSyncBikeDriveDocuments_(payload);

      // Live GPS Rider Tracking System
      case 'riderCompleteTrackingSetup': return handleRiderCompleteTrackingSetup_(payload);
      case 'riderStartDuty': return handleRiderStartDuty_(payload);
      case 'riderEndDuty': return handleRiderEndDuty_(payload);
      case 'riderUpdateLiveLocation': return handleRiderUpdateLiveLocation_(payload);
      case 'riderBatchSyncLocations': return handleRiderBatchSyncLocations_(payload);
      case 'riderSendHeartbeat': return handleRiderSendHeartbeat_(payload);
      case 'riderGetMyTrackingState': return handleRiderGetMyTrackingState_(payload);
      case 'adminGetLiveRiderTracking': return handleAdminGetLiveRiderTracking_(payload);
      case 'adminGetRiderTrackerProfile': return handleAdminGetRiderTrackerProfile_(payload);
      case 'adminGetRiderLocationHistory': return handleAdminGetRiderLocationHistory_(payload);
      case 'adminGetTrackingAlerts': return handleAdminGetTrackingAlerts_(payload);
      case 'adminAcknowledgeTrackingAlert': return handleAdminAcknowledgeTrackingAlert_(payload);
      case 'adminUpdateTrackingRetentionPolicy': return handleAdminUpdateTrackingRetentionPolicy_(payload);
      case 'adminRunTrackingHealthSweep': return handleAdminRunTrackingHealthSweep_(payload);

      default:
        return jsonErr_('Unknown API action: ' + action);
    }
  } catch (err) {
    return jsonErr_(err && err.message ? err.message : 'Internal server error.');
  }
}
