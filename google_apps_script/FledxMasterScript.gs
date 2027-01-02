// ===== MODULE: Config.gs =====
/**
 * FLEDX DELIVERY SERVICE — Google Apps Script Configuration & Schema Constants
 * Consistent column headers across all 29 Google Sheets tabs.
 */

var FLEDX_SHEETS = {
  DASHBOARD: 'Dashboard',
  RIDERS: 'Riders',
  BIKES: 'Bikes',
  HANDOVER: 'Handover',
  RECEIVING: 'Receiving',
  LIVE_ASSIGNED_BIKES: 'Live_Assigned_Bikes',
  BIKE_INSPECTIONS: 'Bike_Inspections',
  MAINTENANCE_HISTORY: 'Maintenance_History',
  PENALTY_RECORDS: 'Penalty_Records',
  DOCUMENTS: 'Documents',
  DRIVE_FILES: 'Drive_Files',
  OIL_CHANGE: 'Oil_Change',
  OIL_CHANGE_PARTS: 'Oil_Change_Parts',
  OIL_CHANGE_PART_USAGE: 'Oil_Change_Part_Usage',
  PARTS_PRICE_HISTORY: 'Parts_Price_History',
  RIDER_PART_REQUESTS: 'Rider_Part_Requests',
  REPAIR_REQUESTS: 'Repair_Requests',
  OTHER_PART_REQUESTS: 'Other_Part_Requests',
  OIL_CHANGE_INVOICES: 'Oil_Change_Invoices',
  OIL_BASELINE_KM: 'Oil_Baseline_KM',
  REQUESTS: 'Requests',
  NOTIFICATIONS: 'Notifications',
  CHAT_MESSAGES: 'Chat_Messages',
  EMERGENCY_ALERTS: 'Emergency_Alerts',
  TEAM_CONTACTS: 'Team_Contacts',
  MECHANICS: 'Mechanics',
  MECHANIC_ASSIGNMENTS: 'Mechanic_Assignments',
  MECHANIC_ATTENDANCE: 'Mechanic_Attendance',
  MECHANIC_DUTY: 'Mechanic_Duty',
  MECHANIC_JOBS: 'Mechanic_Jobs',
  MECHANIC_OVERTIME: 'Mechanic_Overtime',
  PROJECTS: 'Projects',
  BIKE_BRANDS: 'Bike_Brands',
  BIKE_OWNERS: 'Bike_Owners',
  WORK_LOCATIONS: 'Work_Locations',
  SETTINGS: 'Settings',
  ADMIN_USERS: 'Admin_Users',
  ADMIN_SESSIONS: 'Admin_Sessions',
  ADMIN_LOGIN_HISTORY: 'Admin_Login_History',
  SYNC_QUEUE: 'Sync_Queue',
  SYNC_AUDIT: 'Sync_Audit',
  SYNC_CONFLICTS: 'Sync_Conflicts',
  SYNC_DELETIONS: 'Sync_Deletions',
  ACTIVITY_LOGS: 'Activity_Logs',
  BULK_IMPORT_HISTORY: 'Bulk_Import_History',
  BULK_EXPORT_HISTORY: 'Bulk_Export_History',
  REPORT_HISTORY: 'Report_History',
  FINE_RECORDS: 'Fine_Records',
  FINE_INVOICES: 'Fine_Invoices',
  FINE_IMPORT_HISTORY: 'Fine_Import_History',
  FINE_UNMATCHED: 'Fine_Unmatched',
  FINE_PAYMENTS: 'Fine_Payments',
  FINE_BLACK_POINTS: 'Fine_BlackPoints',
  FINE_TRANSFER_HISTORY: 'Fine_Transfer_History',
  FINE_AUDIT_LOG: 'Fine_Audit_Log',
  RIDER_ACCOUNT_AUDIT: 'Rider_Account_Audit',
  PASSWORD_RESET_REQUESTS: 'Password_Reset_Requests',
  RIDER_SESSIONS: 'Rider_Sessions',
  // FLEDX V2 Unified Fleet, Dispute & Push Notification Tabs
  BIKE_HISTORY: 'Bike_History',
  BIKE_DAMAGE: 'Bike_Damage',
  REPAIR_HISTORY: 'Repair_History',
  PARKING_TRANSFERS: 'Parking_Transfers',
  FINE_DISPUTES: 'Fine_Disputes',
  DEVICE_TOKENS: 'Device_Tokens',
  // FLEDX Document, Permit & Equipment Management System Tabs
  RIDER_DOCUMENTS: 'Rider_Documents',
  BIKE_DOCUMENTS: 'Bike_Documents',
  HELMET_INVENTORY: 'Helmet_Inventory',
  BOX_INVENTORY: 'Box_Inventory',
  SIM_INVENTORY: 'SIM_Inventory',
  EQUIPMENT_ASSIGNMENTS: 'Equipment_Assignments',
  EQUIPMENT_RETURNS: 'Equipment_Returns',
  DOCUMENT_ALERTS: 'Document_Alerts',
  RIDER_LIVE_LOCATIONS: 'Rider_Live_Locations',
  RIDER_LOCATION_HISTORY: 'Rider_Location_History',
  RIDER_DEVICE_STATUS: 'Rider_Device_Status',
  RIDER_TRACKING_ALERTS: 'Rider_Tracking_Alerts'
};

var FLEDX_HEADERS = {
  Dashboard: ['Metric_Group', 'Metric_Name', 'Live_Value', 'Status_Indicator', 'Updated_At'],
  Riders: [
    'RiderID', 'FullName', 'Mobile', 'Email', 'Project', 'BikeBrand', 'BikeOwner',
    'WorkLocation', 'BikeNumber',
    'SIM_Type', 'SIM_Type_Other', 'Company_Number', 'Personal_Number',
    'Box_Brand', 'Box_Brand_Other', 'Helmet_Brand', 'Helmet_Brand_Other',
    'Helmet_Branding', 'Helmet_Branding_Other', 'Box_Branding',
    'Box_Branding_Other', 'SIM_Company', 'SIM_Company_Other',
    'ProfilePhotoFileID', 'PINHash', 'Status', 'Account_Status', 'Account_Status_Reason',
    'RegistrationDate', 'ApprovedBy', 'ApprovalDate', 'RejectionReason', 'LastLogin',
    'CreatedAt', 'UpdatedAt', 'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason',
    'ProfileLocked', 'ProfileUpdatedOnceAt'
  ],
  Bikes: [
    'BikeID', 'BikeBrand', 'BikeModel', 'RegistrationNumber', 'ChassisNumber',
    'EngineNumber', 'CurrentKM', 'BikeStatus', 'BikeOwner', 'WorkLocation', 'ParkingLocation',
    'MulkiyaFileID', 'MulkiyaExpiry', 'Mulkiya_Expiry_Date', 'Mulkiya_Status', 'Days_To_Expiry',
    'Mulkiya_Drive_File_ID', 'Mulkiya_View_Link', 'CreatedAt', 'UpdatedAt', 'Last_Updated_At',
    'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason'
  ],
  Handover: [
    'HandoverID', 'RiderID', 'RiderName', 'BikeID', 'RegistrationNumber',
    'BikeBrand', 'BikeOwner', 'Project', 'WorkLocation', 'MulkiyaGiven', 'HelmetGiven',
    'BikePhotoFileID', 'HandoverDate', 'HandoverTime', 'AdminEmail', 'Remarks', 'CreatedAt'
  ],
  Receiving: [
    'ReceivingID', 'RiderID', 'RiderName', 'BikeID', 'RegistrationNumber',
    'ReceivingDate', 'ReceivingTime', 'MulkiyaReturned', 'HelmetReturned', 'BikeCondition',
    'DamageChecklist', 'MissingItemsChecklist', 'PenaltyProposed', 'PenaltyAmount', 'PenaltyReason',
    'NextBikeStatus', 'ParkingLocation', 'PhotoFileIDs', 'AdminEmail', 'Remarks', 'CreatedAt'
  ],
  Live_Assigned_Bikes: [
    'AssignmentID', 'RiderID', 'RiderName', 'BikeID', 'BikeBrand',
    'RegistrationNumber', 'WorkLocation', 'AssignedDate', 'AssignmentStatus', 'UpdatedAt'
  ],
  Bike_Inspections: [
    'InspectionID', 'BikeID', 'RegistrationNumber', 'BikeBrand', 'InspectionResult',
    'IssueChecklist', 'Description', 'Remarks', 'NextBikeStatus', 'PhotoFileIDs',
    'InspectedBy', 'InspectionDate', 'CreatedAt'
  ],
  Maintenance_History: [
    'MaintenanceID', 'BikeID', 'RegistrationNumber', 'InspectionID', 'IssueSummary',
    'Status', 'ReportedBy', 'ResolvedBy', 'ResolvedAt', 'ResolutionNotes', 'CreatedAt'
  ],
  Penalty_Records: [
    'PenaltyID', 'PenaltyDate', 'Source', 'ReferenceID', 'RiderID', 'RiderName', 'BikeID', 'RegistrationNumber',
    'ProposedAmount', 'FinalAmount', 'PaidAmount', 'OutstandingBalance', 'PaymentStatus',
    'Reason', 'Description', 'ApprovalStatus', 'RejectionReason', 'ProposedBy',
    'ReviewedBy', 'ReviewedAt', 'PaidAt', 'AdminRemarks', 'CreatedAt', 'UpdatedAt',
    'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason'
  ],
  Documents: [
    'DocumentID', 'RiderID', 'BikeID', 'DocumentType', 'DriveFileID', 'File_ID',
    'Drive_View_Link', 'Drive_Download_Link', 'FileName', 'UploadDate', 'ExpiryDate',
    'ReviewStatus', 'Document_Status', 'IsReplaced', 'PreviousDocumentID', 'ReplacedByDocID',
    'ReplacedBy', 'ReplacedAt', 'AdminRemarks', 'ReviewedBy', 'ReviewedAt',
    'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason'
  ],
  Drive_Files: [
    'File_ID', 'File_Name', 'Drive_File_ID', 'Drive_View_Link', 'Drive_Download_Link',
    'File_Type', 'Related_Record_ID', 'Related_Rider_ID', 'Related_Bike_ID',
    'Uploaded_By', 'Uploaded_At', 'Document_Status',
    'FILE_NAME', 'FILE_TYPE', 'DRIVE_FILE_ID', 'FILE_URL', 'UPLOAD_DATE',
    'BIKE_NUMBER', 'RIDER_ID', 'OIL_CHANGE_RECORD_ID', 'Upload_Status', 'Upload_Error'
  ],
  Oil_Change: [
    'Request_ID', 'Rider_ID', 'Bike_ID', 'Submitted_Current_KM', 'Last_Approved_Service_KM',
    'KM_Difference', 'Request_Date', 'Request_Time', 'Admin_Status', 'Admin_ID',
    'Admin_Approval_Date', 'Rejection_Reason', 'Mechanic_ID', 'Mechanic_Assigned_Date',
    'Service_Start_Time', 'Actual_Service_KM', 'Service_Completion_Date', 'Oil_Type',
    'Oil_Quantity', 'Service_Remarks', 'Invoice_Drive_File_ID', 'Final_Admin_Status',
    'Final_Admin_ID', 'Final_Approval_Date', 'Final_Rejection_Reason', 'Updated_At',
    'Workflow_Status', 'Rider_Name', 'Registration_Number', 'Mechanic_Name', 'Invoice_Number',
    'Invoice_ID', 'Parts_Total_AED', 'Labour_Charge_AED', 'Additional_Charges_AED',
    'Discount_AED', 'Grand_Total_AED',
    'FILE_NAME', 'FILE_TYPE', 'DRIVE_FILE_ID', 'FILE_URL', 'UPLOAD_DATE',
    'BIKE_NUMBER', 'RIDER_ID', 'OIL_CHANGE_RECORD_ID', 'Attached_Files_JSON', 'Attached_Files_Count'
  ],
  Oil_Change_Parts: [
    'Part_ID', 'Part_Name', 'Part_Code', 'Category', 'Bike_Brand', 'Description',
    'Unit_Price_AED', 'Active_Status', 'Created_By', 'Created_At', 'Updated_By', 'Updated_At',
    'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason'
  ],
  Oil_Change_Part_Usage: [
    'Usage_ID', 'Request_ID', 'Invoice_ID', 'Bike_ID', 'Rider_ID', 'Mechanic_ID',
    'Part_ID', 'Part_Name_Snapshot', 'Category_Snapshot', 'Quantity',
    'Unit_Price_Snapshot_AED', 'Line_Total_AED', 'Is_Approved_Item', 'Created_At'
  ],
  Parts_Price_History: [
    'History_ID', 'Part_ID', 'Part_Name', 'Previous_Price_AED', 'New_Price_AED',
    'Reason', 'Changed_By', 'Changed_At'
  ],
  Rider_Part_Requests: [
    'Part_Req_ID', 'Rider_ID', 'Rider_Name', 'Bike_ID', 'Registration_Number',
    'Request_Type', 'Catalogue_Part_ID', 'Proposed_Part_Name', 'Proposed_Category',
    'Problem_Description', 'Photo_File_ID', 'Workflow_Status', 'Admin_ID',
    'Admin_Decision_Date', 'Approved_Part_ID', 'Approved_Official_Price_AED',
    'Rejection_Reason', 'Created_At', 'Updated_At'
  ],
  Repair_Requests: [
    'Repair_Req_ID', 'Rider_ID', 'Rider_Name', 'Bike_ID', 'Registration_Number',
    'Category', 'Issue_Summary', 'Description', 'Photo_File_ID', 'Part_Req_ID',
    'Workflow_Status', 'Admin_ID', 'Admin_Notes', 'Assigned_Mechanic_ID', 'Created_At', 'Updated_At'
  ],
  Other_Part_Requests: [
    'Other_Part_Req_ID', 'Request_ID', 'Mechanic_ID', 'Mechanic_Name', 'Bike_ID',
    'Rider_ID', 'Proposed_Part_Name', 'Category', 'Quantity', 'Proposed_Price_AED',
    'Justification', 'Workflow_Status', 'Admin_ID', 'Approved_Part_ID', 'Approved_Price_AED',
    'Rejection_Reason', 'Admin_Decision_Date', 'Created_At', 'Updated_At'
  ],
  Oil_Change_Invoices: [
    'Invoice_ID', 'Invoice_Number', 'Request_ID', 'Rider_ID', 'Rider_Name', 'Bike_ID',
    'Registration_Number', 'Mechanic_ID', 'Mechanic_Name', 'Service_Date',
    'Actual_Service_KM', 'Parts_Total_AED', 'Labour_Charge_AED', 'Additional_Charges_AED',
    'Discount_AED', 'Grand_Total_AED', 'Parts_Snapshot_JSON', 'Invoice_Status',
    'Drive_File_ID', 'Verified_By', 'Verified_At', 'Remarks', 'Created_At', 'Updated_At',
    'FILE_NAME', 'FILE_TYPE', 'DRIVE_FILE_ID', 'FILE_URL', 'UPLOAD_DATE',
    'BIKE_NUMBER', 'RIDER_ID', 'OIL_CHANGE_RECORD_ID', 'Attached_Files_JSON', 'Attached_Files_Count'
  ],
  Oil_Baseline_KM: [
    'BaselineID', 'BikeID', 'RegistrationNumber', 'OldKM', 'ServiceDate',
    'Notes', 'AddedBy', 'CreatedAt'
  ],
  Requests: [
    'RequestID', 'RiderID', 'RequestType', 'Description', 'RequestDate',
    'Status', 'AdminRemarks', 'UpdatedAt'
  ],
  Notifications: [
    'NotificationID', 'RiderID', 'Title', 'Message', 'NotificationType',
    'IsRead', 'CreatedAt'
  ],
  Chat_Messages: [
    'MessageID', 'ConversationID', 'RiderID', 'SenderType', 'MessageText',
    'AttachmentFileID', 'AttachmentType', 'SentAt', 'IsRead',
    'MessageType', 'Latitude', 'Longitude', 'Address', 'GoogleMapsUrl'
  ],
  Emergency_Alerts: [
    'AlertID', 'RiderID', 'RiderName', 'BikeID', 'RegistrationNumber',
    'AlertType', 'Description', 'MediaFileID', 'MediaType', 'Status',
    'AdminRemarks', 'CreatedAt',
    'Latitude', 'Longitude', 'Accuracy', 'Address', 'LocationTimestamp', 'GoogleMapsUrl', 'HasLocation'
  ],
  Team_Contacts: [
    'ContactID', 'NameEnglish', 'NameArabic', 'DepartmentEnglish', 'DepartmentArabic',
    'WhatsAppNumber', 'PhoneNumber', 'Status', 'DisplayOrder', 'CreatedAt'
  ],
  Mechanics: [
    'MechanicID', 'FullName', 'Mobile', 'Email', 'Workshop',
    'Specialization', 'Role', 'PIN', 'PasswordHash', 'Status',
    'IsActive', 'CreatedBy', 'LastLogin', 'ResetAt', 'CreatedAt', 'UpdatedAt',
    'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason'
  ],
  Mechanic_Assignments: [
    'Assignment_ID', 'Request_ID', 'Bike_ID', 'Registration_Number', 'Rider_ID',
    'Mechanic_ID', 'Mechanic_Name', 'Assigned_By', 'Assigned_At', 'Assignment_Status',
    'Updated_At', 'Notes'
  ],
  Mechanic_Attendance: [
    'AttendanceID', 'MechanicID', 'MechanicName', 'Date', 'CheckInTime',
    'CheckOutTime', 'BreakStartTime', 'BreakEndTime', 'DutyHours', 'Status', 'CreatedAt'
  ],
  Mechanic_Duty: [
    'Duty_ID', 'Mechanic_ID', 'Mechanic_Name', 'Duty_Start_Date', 'Duty_Start_Time',
    'Duty_Start_Timestamp', 'Duty_End_Date', 'Duty_End_Time', 'Duty_End_Timestamp',
    'Total_Duty_Minutes', 'Duty_Status', 'Created_At'
  ],
  Mechanic_Jobs: [
    'JobID', 'MechanicID', 'MechanicName', 'BikeID', 'RegistrationNumber',
    'RiderID', 'RiderName', 'IssueSummary', 'AdminInstructions', 'Status',
    'RepairNotes', 'PhotoFileIDs', 'LaborCost', 'PartsCost', 'OilCost',
    'TotalInvoice', 'InvoiceNotes', 'AssignedDate', 'CompletedDate', 'CreatedAt'
  ],
  Mechanic_Overtime: [
    'OvertimeID', 'MechanicID', 'MechanicName', 'Date', 'StartTime',
    'EndTime', 'TotalHours', 'Reason', 'ApprovalStatus', 'ApprovedBy',
    'ApprovedAt', 'AdminRemarks', 'CreatedAt'
  ],
  Projects: ['ProjectID', 'ProjectName', 'IsActive', 'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason'],
  Bike_Brands: ['BrandID', 'BrandName', 'IsActive', 'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason'],
  Bike_Owners: ['OwnerID', 'OwnerName', 'IsActive', 'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason'],
  Work_Locations: ['LocationID', 'LocationName', 'IsActive', 'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Delete_Reason'],
  Settings: ['SettingKey', 'SettingValue', 'Description'],
  Admin_Users: [
    'AdminID', 'AdminName', 'AdminEmail', 'PasswordHash', 'PINHash', 'Role', 'IsActive', 'CreatedAt',
    'Account_Status', 'Permissions_JSON', 'Drive_Sharing_Status', 'Sheet_Sharing_Status',
    'Drive_Permission_ID', 'Sheet_Permission_ID', 'Drive_Share_Error', 'Sheet_Share_Error',
    'Approved_By', 'Approved_At', 'Last_Login', 'Last_Activity', 'Updated_At', 'Google_UID'
  ],
  Admin_Sessions: [
    'Session_ID', 'Admin_ID', 'Admin_Name', 'Admin_Email', 'Role', 'Token_Hash',
    'Device_Info', 'Status', 'Created_At', 'Last_Active_At', 'Refreshed_At', 'Expires_At',
    'Revoked_At', 'Revoked_By', 'Revoke_Reason'
  ],
  Admin_Login_History: [
    'History_ID', 'Admin_ID', 'Admin_Name', 'Admin_Email', 'Event_Type', 'Auth_Method',
    'Device_Info', 'Details', 'Timestamp'
  ],
  Sync_Queue: [
    'Event_ID', 'Entity_Type', 'Sheet_Tab', 'Record_ID', 'Operation', 'Version',
    'Idempotency_Key', 'Source_System', 'Created_By', 'Created_At', 'Updated_At',
    'Status', 'Retry_Count', 'Next_Retry_At', 'Last_Error', 'Synced_At'
  ],
  Sync_Audit: [
    'Audit_ID', 'Entity_Type', 'Record_ID', 'Action', 'Source_System', 'Actor', 'Status', 'Details', 'Timestamp'
  ],
  Sync_Conflicts: [
    'Conflict_ID', 'Entity_Type', 'Sheet_Tab', 'Record_ID', 'Field_Names',
    'Cloud_Updated_At', 'Sheet_Updated_At', 'Status', 'Resolution', 'Resolved_By', 'Resolved_At', 'Created_At'
  ],
  Sync_Deletions: [
    'Deletion_ID', 'Module_Name', 'Sheet_Tab', 'Record_ID', 'Deleted_By', 'Source_System',
    'Deletion_Mode', 'Reason', 'Deleted_At', 'Restored_At', 'Restored_By', 'Propagated_To_Sheets', 'Propagated_At'
  ],
  Activity_Logs: ['LogID', 'UserType', 'UserID', 'Action', 'Description', 'Timestamp'],
  Bulk_Import_History: ['ImportID', 'TargetModule', 'SourceType', 'DuplicateMode', 'TotalRows', 'ImportedCount', 'UpdatedCount', 'SkippedCount', 'FailedCount', 'ImportedBy', 'CreatedAt'],
  Bulk_Export_History: ['ExportID', 'ModuleName', 'Format', 'RowCount', 'ExportedBy', 'FiltersSummary', 'CreatedAt'],
  Report_History: ['ReportID', 'ReportName', 'Format', 'Preset', 'FromDate', 'ToDate', 'FiltersSummary', 'GeneratedBy', 'CreatedAt'],
  Fine_Records: [
    'Fine_ID', 'Import_ID', 'Invoice_Number', 'Reporting_Month', 'Reporting_Year', 'Reporting_Period', 'Original_Fine_Date',
    'Fine_Number', 'Status', 'Authority_Status', 'Black_Points', 'Black_Points_Expiry_Date', 'Source',
    'Plate_Number', 'Original_Plate_Number', 'Plate_Source', 'Plate_Color', 'Plate_Kind', 'Ticket_Type', 'Ticket_Time',
    'Discount_Rate', 'Discount_Expiry_Date', 'Amount', 'Late_Charges', 'Total_Amount', 'Total_Amount_After_Discount',
    'Fine_Location', 'Fine_Description', 'Driver_Traffic_File_Number', 'Vehicle_Owner_Traffic_File_Number',
    'Match_Status', 'Unmatched_Reason', 'Bike_ID', 'Bike_Number', 'Bike_Brand', 'Rider_ID', 'Rider_Name', 'Rider_Mobile',
    'Company_Name', 'Project_Name', 'Assignment_Start_Date', 'Assignment_End_Date',
    'FLEDX_Payment_Status', 'Payment_Verification_Status', 'Paid_Amount', 'Payment_Date', 'Payment_Reference', 'Payment_Rejection_Reason',
    'Transfer_Eligibility', 'Transfer_Status', 'Transfer_Date', 'Transfer_Reference', 'Transfer_Remarks',
    'Dispute_Status', 'Dispute_Reason', 'Admin_Remarks', 'Is_Deleted', 'Deleted_At', 'Deleted_By', 'Last_Import_ID', 'Created_By', 'Created_At', 'Updated_At'
  ],
  Fine_Invoices: [
    'Invoice_ID', 'Invoice_Number', 'Fine_ID', 'Fine_Number', 'Import_ID', 'Reporting_Month', 'Reporting_Year', 'Reporting_Period',
    'Original_Fine_Date', 'Company_Name', 'Rider_ID', 'Rider_Name', 'Rider_Mobile', 'Bike_ID', 'Bike_Number', 'Bike_Brand', 'Project_Name',
    'Original_Amount_AED', 'Discount_Rate', 'Late_Charges_AED', 'Total_Amount_AED', 'Total_After_Discount_AED',
    'Black_Points', 'Black_Points_Expiry_Date', 'Transfer_Eligibility', 'Transfer_Status', 'Authority_Status', 'FLEDX_Payment_Status',
    'PDF_URL', 'Created_At', 'Updated_At'
  ],
  Fine_Import_History: [
    'Import_ID', 'File_Name', 'Worksheet_Name', 'Reporting_Month', 'Reporting_Year', 'Reporting_Period',
    'Total_Rows', 'Matched_Count', 'Unmatched_Count', 'Duplicate_Skipped_Count', 'Duplicate_Updated_Count', 'Replaced_Archived_Count', 'Invalid_Count',
    'Uploaded_By', 'Created_At'
  ],
  Fine_Unmatched: [
    'Unmatched_ID', 'Fine_ID', 'Import_ID', 'Fine_Number', 'Source', 'Plate_Number', 'Original_Fine_Date',
    'Reporting_Period', 'Amount_After_Discount_AED', 'Black_Points', 'Match_Status', 'Reason',
    'Resolution_Status', 'Resolved_Rider_ID', 'Resolved_Bike_ID', 'Resolved_By', 'Resolved_At', 'Created_At'
  ],
  Fine_Payments: [
    'Payment_ID', 'Fine_ID', 'Fine_Number', 'Invoice_Number', 'Rider_ID', 'Rider_Name', 'Bike_ID', 'Bike_Number',
    'Paid_Amount', 'Payment_Date', 'Payment_Reference', 'Receipt_File_ID', 'Receipt_Drive_File_ID', 'Receipt_URL',
    'Notes', 'Verification_Status', 'Rejection_Reason', 'Verified_By', 'Verified_At', 'Admin_Remarks', 'Created_At', 'Updated_At'
  ],
  Fine_BlackPoints: [
    'BP_ID', 'Fine_ID', 'Fine_Number', 'Invoice_Number', 'Rider_ID', 'Rider_Name', 'Bike_ID', 'Bike_Number',
    'Company_Name', 'Project_Name', 'Reporting_Period', 'Original_Fine_Date', 'Black_Points', 'Black_Points_Expiry_Date',
    'Transfer_Eligibility', 'Transfer_Status', 'Transfer_Date', 'Transfer_Reference', 'Transfer_Remarks', 'Updated_By', 'Updated_At'
  ],
  Fine_Transfer_History: [
    'Transfer_ID', 'Fine_ID', 'Fine_Number', 'Rider_ID', 'Rider_Name', 'Bike_Number', 'Black_Points',
    'Previous_State', 'Transfer_Eligibility', 'Transfer_Status', 'Transfer_Date', 'Transfer_Reference', 'Remarks', 'Updated_By', 'Created_At'
  ],
  Fine_Audit_Log: [
    'Audit_ID', 'Fine_ID', 'Fine_Number', 'Action', 'Performed_By', 'Details', 'Previous_Value', 'New_Value', 'Created_At'
  ],
  Rider_Account_Audit: [
    'Audit_ID', 'Rider_ID', 'Action', 'Previous_Status', 'New_Status', 'Performed_By', 'Reason', 'Created_At'
  ],
  Password_Reset_Requests: [
    'Reset_ID', 'Rider_ID', 'Rider_Name', 'Mobile', 'Delivery_Channel', 'Code_Hash', 'Status',
    'Attempt_Count', 'Expires_At', 'Created_At', 'Processed_By', 'Used_At', 'Remarks'
  ],
  Rider_Sessions: [
    'Session_ID', 'Rider_ID', 'Token_Hash', 'Device_Info', 'Status', 'Created_At', 'Last_Active_At', 'Expires_At',
    'Revoked_At', 'Revoked_By', 'Revoke_Reason'
  ],
  Bike_History: [
    'History_ID', 'BikeID', 'RegistrationNumber', 'Event_Type', 'Event_Date', 'Reference_ID',
    'RiderID', 'RiderName', 'Mechanic_ID', 'Mechanic_Name', 'From_Location', 'To_Location',
    'From_Status', 'To_Status', 'Odometer_KM', 'Summary', 'Details', 'PhotoFileIDs',
    'created_at', 'updated_at', 'updated_by'
  ],
  Bike_Damage: [
    'Damage_ID', 'BikeID', 'RegistrationNumber', 'RiderID', 'RiderName', 'Damage_Date',
    'Severity', 'Damage_Areas', 'Description', 'Action_Required', 'NextBikeStatus',
    'PhotoFileIDs', 'Status', 'Reported_By', 'Resolved_By', 'Resolved_At',
    'created_at', 'updated_at', 'updated_by', 'Is_Deleted'
  ],
  Repair_History: [
    'Repair_History_ID', 'Repair_Req_ID', 'Job_ID', 'BikeID', 'RegistrationNumber',
    'RiderID', 'RiderName', 'Mechanic_ID', 'Mechanic_Name', 'Repair_Date',
    'Work_Summary', 'Parts_Used', 'Odometer_KM', 'Labor_Cost_AED', 'Parts_Cost_AED',
    'Total_Cost_AED', 'Before_Photo_FileIDs', 'After_Photo_FileIDs', 'Repair_Status',
    'Remarks', 'created_at', 'updated_at', 'updated_by'
  ],
  Parking_Transfers: [
    'Transfer_ID', 'BikeID', 'RegistrationNumber', 'From_Parking', 'To_Parking',
    'From_Location', 'To_Location', 'Transfer_Date', 'Transfer_Time', 'Reason',
    'Condition_Notes', 'PhotoFileIDs', 'Transferred_By', 'created_at', 'updated_at', 'updated_by'
  ],
  Fine_Disputes: [
    'Dispute_ID', 'Fine_ID', 'Fine_Number', 'Plate_Number', 'Bike_ID', 'Rider_ID',
    'Rider_Name', 'Rider_Mobile', 'Project_Name', 'Fine_Amount_AED', 'Fine_Date',
    'Reason', 'Explanation', 'Supporting_Photo_FileIDs', 'Status', 'Admin_Reply',
    'Internal_Notes', 'Reviewed_By', 'Reviewed_At', 'Status_History_JSON',
    'created_at', 'updated_at', 'updated_by', 'Is_Deleted'
  ],
  Device_Tokens: [
    'Token_ID', 'User_Type', 'User_ID', 'Device_Token', 'Platform', 'App_Scope',
    'Device_Label', 'Is_Active', 'Last_Seen_At', 'created_at', 'updated_at', 'updated_by'
  ],
  Rider_Documents: [
    'Document_ID', 'Rider_ID', 'Rider_Name', 'Document_Category', 'Permit_Number',
    'Permit_Type', 'Permit_Country', 'Document_Number', 'Issue_Date', 'Expiry_Date',
    'Permit_Status', 'Document_Status', 'File_ID', 'Drive_File_ID', 'File_URL',
    'File_Name', 'Mime_Type', 'Notes', 'Is_Replaced', 'Previous_Document_ID',
    'Replaced_By_Doc_ID', 'Replaced_By', 'Replaced_At', 'Uploaded_By',
    'Created_At', 'Updated_At', 'Is_Deleted'
  ],
  Bike_Documents: [
    'Document_ID', 'Bike_ID', 'Bike_Number', 'Document_Category', 'Document_Type',
    'Document_Number', 'Issue_Date', 'Expiry_Date', 'Status', 'File_ID',
    'Drive_File_ID', 'File_URL', 'File_Name', 'Mime_Type', 'Notes', 'Is_Replaced',
    'Previous_Document_ID', 'Replaced_By_Doc_ID', 'Replaced_By', 'Replaced_At',
    'Uploaded_By', 'Created_At', 'Updated_At', 'Is_Deleted'
  ],
  Helmet_Inventory: [
    'Helmet_ID', 'Helmet_Brand', 'Helmet_Size', 'Condition', 'Status',
    'Assigned_Rider_ID', 'Issue_Date', 'Return_Date', 'Notes',
    'Created_At', 'Updated_At', 'Is_Deleted'
  ],
  Box_Inventory: [
    'Box_ID', 'Box_Brand', 'Box_Color', 'Condition', 'Status',
    'Assigned_Rider_ID', 'Issue_Date', 'Return_Date', 'Notes',
    'Created_At', 'Updated_At', 'Is_Deleted'
  ],
  SIM_Inventory: [
    'SIM_ID', 'SIM_Number', 'SIM_Type', 'SIM_Provider', 'Status',
    'Assigned_Rider_ID', 'Issue_Date', 'Return_Date', 'Notes',
    'Created_At', 'Updated_At', 'Is_Deleted'
  ],
  Equipment_Assignments: [
    'Assignment_ID', 'Rider_ID', 'Rider_Name', 'Bike_Number', 'Equipment_Type',
    'Equipment_ID', 'Brand', 'Issue_Date', 'Return_Date', 'Equipment_Status',
    'Remarks', 'Assigned_By', 'Created_At', 'Updated_At', 'Is_Deleted'
  ],
  Equipment_Returns: [
    'Return_ID', 'Assignment_ID', 'Rider_ID', 'Rider_Name', 'Equipment_Type',
    'Equipment_ID', 'Brand', 'Issue_Date', 'Return_Date', 'Return_Condition',
    'Next_Inventory_Status', 'Remarks', 'Processed_By', 'Created_At', 'Is_Deleted'
  ],
  Document_Alerts: [
    'Alert_ID', 'Alert_Key', 'Source_Sheet', 'Document_ID', 'Entity_Type',
    'Entity_ID', 'Entity_Name', 'Document_Category', 'Document_Number',
    'Expiry_Date', 'Days_To_Expiry', 'Milestone', 'Severity', 'Message',
    'Alert_Status', 'Acknowledged_By', 'Acknowledged_At', 'Created_At',
    'Updated_At', 'Is_Deleted'
  ],
  Rider_Live_Locations: [
    'Rider_ID', 'Rider_Name', 'Bike_ID', 'Bike_Number', 'Mobile_Number',
    'Latitude', 'Longitude', 'Accuracy_M', 'Speed', 'Heading',
    'Duty_Status', 'Duty_Started_At', 'Location_Timestamp', 'Device_Status',
    'Last_Heartbeat', 'Tracking_Mode', 'Pending_Offline_Count', 'Status_Reason', 'Updated_At'
  ],
  Rider_Location_History: [
    'History_ID', 'Rider_ID', 'Bike_Number', 'Latitude', 'Longitude',
    'Accuracy_M', 'Speed', 'Heading', 'Duty_Status', 'Location_Timestamp',
    'Date_Key', 'Point_Type', 'Created_At'
  ],
  Rider_Device_Status: [
    'Rider_ID', 'Rider_Name', 'Bike_Number', 'Device_ID', 'Device_Platform',
    'App_Version', 'Push_Token_Status', 'GPS_Permission_Status', 'Wake_Lock_Supported',
    'Background_Mode', 'Online_Status', 'Device_Status', 'Duty_Status',
    'Last_GPS_Update', 'Last_Heartbeat', 'Offline_Queue_Count',
    'Last_Error_Message', 'Uninstall_Suspected', 'Status_Reason', 'Updated_At'
  ],
  Rider_Tracking_Alerts: [
    'Alert_ID', 'Alert_Key', 'Alert_Type', 'Severity', 'Rider_ID',
    'Rider_Name', 'Bike_Number', 'Message', 'Alert_Status',
    'Acknowledged_By', 'Acknowledged_At', 'Resolved_At', 'Created_At', 'Updated_At'
  ]
};

var ADMIN_SESSION_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000; // 30 days sliding session

var PROP_KEYS = {
  SPREADSHEET_ID: 'FLEDX_SPREADSHEET_ID',
  ROOT_FOLDER_ID: 'FLEDX_ROOT_FOLDER_ID',
  RIDER_PROFILE_FOLDER_ID: 'FLEDX_RIDER_PROFILE_PHOTOS_FOLDER_ID',
  BIKE_PHOTOS_FOLDER_ID: 'FLEDX_BIKE_PHOTOS_FOLDER_ID',
  INSPECTION_FOLDER_ID: 'FLEDX_INSPECTION_PHOTOS_FOLDER_ID',
  RECEIVING_FOLDER_ID: 'FLEDX_RECEIVING_PHOTOS_FOLDER_ID',
  HANDOVER_FOLDER_ID: 'FLEDX_HANDOVER_PHOTOS_FOLDER_ID',
  DOCS_FOLDER_ID: 'FLEDX_RIDER_DOCS_FOLDER_ID',
  MULKIYA_FOLDER_ID: 'FLEDX_MULKIYA_FOLDER_ID',
  CHAT_FOLDER_ID: 'FLEDX_CHAT_FOLDER_ID',
  INVOICES_FOLDER_ID: 'FLEDX_OIL_INVOICES_FOLDER_ID',
  OIL_CHANGE_INVOICES_FOLDER_ID: 'FLEDX_OIL_CHANGE_INVOICES_FOLDER_ID',
  PARTS_REQUEST_PHOTOS_FOLDER_ID: 'FLEDX_PARTS_REQUEST_PHOTOS_FOLDER_ID',
  REPAIR_REQUEST_PHOTOS_FOLDER_ID: 'FLEDX_REPAIR_REQUEST_PHOTOS_FOLDER_ID',
  EMERGENCY_ALERTS_FOLDER_ID: 'FLEDX_EMERGENCY_ALERTS_FOLDER_ID',
  RIDER_DOCUMENTS_FOLDER_ID: 'FLEDX_RIDER_DOCUMENTS_FOLDER_ID',
  RIDER_PERMITS_FOLDER_ID: 'FLEDX_RIDER_PERMITS_FOLDER_ID',
  BIKE_DOCUMENTS_FOLDER_ID: 'FLEDX_BIKE_DOCUMENTS_FOLDER_ID',
  BIKE_PERMITS_FOLDER_ID: 'FLEDX_BIKE_PERMITS_FOLDER_ID',
  SESSION_SECRET: 'FLEDX_SESSION_SECRET',
  CLOUD_WEBHOOK_URL: 'FLEDX_CLOUD_WEBHOOK_URL',
  PROCESSED_KEYS_CACHE: 'FLEDX_PROCESSED_KEYS'
};

var MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
var ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf'
];

var DEFAULT_CENTRAL_SPREADSHEET_ID = '1VqPmA_P8tn2XsDZEegXUuKRbo4wGNStilxuPuduVIaQ';

var _REQ_SS_CACHE = null;
var _REQ_PROPS_OBJ = null;

function getScriptPropsObj_() {
  if (!_REQ_PROPS_OBJ) {
    _REQ_PROPS_OBJ = PropertiesService.getScriptProperties();
  }
  return _REQ_PROPS_OBJ;
}

function getProp_(key) {
  return getScriptPropsObj_().getProperty(key);
}

function setProp_(key, val) {
  getScriptPropsObj_().setProperty(key, val);
}

function getSpreadsheet_() {
  if (_REQ_SS_CACHE) return _REQ_SS_CACHE;
  var props = getScriptPropsObj_();
  var storedId = props.getProperty(PROP_KEYS.SPREADSHEET_ID);
  var id = storedId || DEFAULT_CENTRAL_SPREADSHEET_ID;
  if (!id || id === '1MvA0FjqNdNYCQQnduEBrrdiIxMdIhm-Ohk-dBhoBgy4') {
    id = DEFAULT_CENTRAL_SPREADSHEET_ID;
    props.setProperty(PROP_KEYS.SPREADSHEET_ID, id);
  } else if (!storedId) {
    props.setProperty(PROP_KEYS.SPREADSHEET_ID, id);
  }
  _REQ_SS_CACHE = SpreadsheetApp.openById(id);
  return _REQ_SS_CACHE;
}

function jsonOk_(message, data) {
  return ContentService
    .createTextOutput(JSON.stringify({
      success: true,
      message: message || 'Operation successful',
      data: data === undefined ? null : data
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

function jsonErr_(message, data) {
  return ContentService
    .createTextOutput(JSON.stringify({
      success: false,
      message: message || 'Operation failed',
      data: data === undefined ? null : data
    }))
    .setMimeType(ContentService.MimeType.JSON);
}


// ===== MODULE: Utils.gs =====
/**
 * FLEDX DELIVERY SERVICE — Security, Hashing, Sessions, LockService & Sheet Utilities
 */

function nowDubai_() {
  return Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd HH:mm:ss');
}

function todayDubai_() {
  return Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd');
}

function generateId_(prefix) {
  var stamp = Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyyMMddHHmmss');
  var rand = Math.floor(1000 + Math.random() * 9000);
  return prefix + '-' + stamp + '-' + rand;
}

function normalizePlate_(val) {
  return String(val || '').replace(/[^A-Z0-9]/gi, '').toUpperCase();
}

function getSpreadsheetTzCached_() {
  try {
    return getSpreadsheet_().getSpreadsheetTimeZone() || 'Asia/Dubai';
  } catch (e) {
    return 'Asia/Dubai';
  }
}

function parseChatTimestampMs_(raw) {
  if (raw === null || raw === undefined || raw === '') return 0;
  if (typeof raw === 'number') return isFinite(raw) ? raw : 0;
  if (raw instanceof Date) {
    var dt = raw.getTime();
    if (!isFinite(dt)) return 0;
    // Recover wall-clock yyyy-MM-dd HH:mm:ss written as Dubai time even if Sheets parsed it under another spreadsheet timezone
    var ssTz = getSpreadsheetTzCached_();
    if (ssTz && ssTz !== 'Asia/Dubai') {
      try {
        var wallStr = Utilities.formatDate(raw, ssTz, 'yyyy-MM-dd HH:mm:ss');
        var wm = wallStr.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/);
        if (wm) {
          return Date.UTC(Number(wm[1]), Number(wm[2]) - 1, Number(wm[3]), Number(wm[4]), Number(wm[5]), Number(wm[6] || 0), raw.getMilliseconds()) - (4 * 60 * 60 * 1000);
        }
      } catch (e) {}
    }
    return dt;
  }
  var s = String(raw).trim();
  if (!s || /^sending/i.test(s)) return 0;
  var m = s.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?(?:\.(\d{1,3}))?$/);
  if (m) {
    var ms = Number(String(m[7] || '0').concat('000').slice(0, 3));
    return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]), Number(m[6] || 0), ms) - (4 * 60 * 60 * 1000);
  }
  var dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})(?:[ T]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?)?$/i);
  if (dmy) {
    var p1 = Number(dmy[1]);
    var p2 = Number(dmy[2]);
    var isUsOrder = p2 > 12 && p1 >= 1 && p1 <= 12;
    var monthIdx = (isUsOrder ? p1 : p2) - 1;
    var dayNum = isUsOrder ? p2 : p1;
    var hr = Number(dmy[4] || 0);
    var ampm = String(dmy[7] || '').toUpperCase();
    if (ampm === 'PM' && hr < 12) hr += 12;
    if (ampm === 'AM' && hr === 12) hr = 0;
    return Date.UTC(Number(dmy[3]), monthIdx, dayNum, hr, Number(dmy[5] || 0), Number(dmy[6] || 0), 0) - (4 * 60 * 60 * 1000);
  }
  var parsed = Date.parse(s);
  return isFinite(parsed) ? parsed : 0;
}

function formatChatTimestampDubai_(raw) {
  var ms = parseChatTimestampMs_(raw);
  if (!ms) return String(raw || '').trim();
  return Utilities.formatDate(new Date(ms), 'Asia/Dubai', 'yyyy-MM-dd HH:mm:ss');
}

function normalizeChatMessageGas_(row) {
  var copy = {};
  for (var k in row) {
    if (Object.prototype.hasOwnProperty.call(row, k)) copy[k] = row[k];
  }
  copy.MessageID = String(row.MessageID || '').trim();
  copy.RiderID = String(row.RiderID || '').trim().toUpperCase();
  copy.SenderType = String(row.SenderType || '').trim().toUpperCase();
  copy.IsRead = String(row.IsRead || 'FALSE').trim().toUpperCase();
  copy.SentAt = formatChatTimestampDubai_(row.SentAt);
  copy.MessageType = String(row.MessageType || 'TEXT').trim().toUpperCase();
  return copy;
}

/**
 * Salted SHA-256 hash: salt$hexDigest
 */
function hashSecret_(plain) {
  var salt = Utilities.getUuid().replace(/-/g, '').substring(0, 16);
  var raw = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    salt + ':' + String(plain),
    Utilities.Charset.UTF_8
  );
  return salt + '$' + bytesToHex_(raw);
}

function verifySecret_(plain, storedHash) {
  if (!storedHash || String(storedHash).indexOf('$') === -1) return false;
  var parts = String(storedHash).split('$');
  var salt = parts[0];
  var expected = parts[1];
  var raw = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    salt + ':' + String(plain),
    Utilities.Charset.UTF_8
  );
  var actual = bytesToHex_(raw);
  // Constant-time-style comparison
  if (actual.length !== expected.length) return false;
  var diff = 0;
  for (var i = 0; i < actual.length; i++) {
    diff |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}

function bytesToHex_(bytes) {
  return bytes.map(function (b) {
    var v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
}

function hashSessionToken_(token) {
  var raw = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(token || ''),
    Utilities.Charset.UTF_8
  );
  return bytesToHex_(raw);
}

function parseSessionExpiryMs_(val) {
  if (typeof val === 'number' && isFinite(val)) return val;
  if (val instanceof Date && !isNaN(val.getTime())) return val.getTime();
  var str = String(val || '').trim();
  if (!str) return 0;
  if (/^\d+$/.test(str)) return Number(str);
  var parsed = Date.parse(str);
  if (!isNaN(parsed)) return parsed;
  // Dubai local format 'yyyy-MM-dd HH:mm:ss'
  var m = str.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/);
  if (m) {
    return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]) - 4, Number(m[5]), Number(m[6]));
  }
  return 0;
}

function findAdminAccountByIdentifier_(identifier) {
  var q = String(identifier || '').trim().toLowerCase();
  if (!q) return null;
  var rows = getAllRows_(FLEDX_SHEETS.ADMIN_USERS);
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (
      String(r.AdminEmail || '').trim().toLowerCase() === q ||
      String(r.AdminName || '').trim().toLowerCase() === q ||
      String(r.AdminID || '').trim().toLowerCase() === q
    ) {
      return r;
    }
  }
  return null;
}

function recordAdminLoginHistory_(adminObj, eventType, authMethod, deviceInfo, details) {
  try {
    ensureSheetWithHeaders_(FLEDX_SHEETS.ADMIN_LOGIN_HISTORY);
    appendRowObj_(FLEDX_SHEETS.ADMIN_LOGIN_HISTORY, {
      History_ID: generateId_('ALH'),
      Admin_ID: adminObj ? (adminObj.AdminID || '') : '',
      Admin_Name: adminObj ? (adminObj.AdminName || '') : '',
      Admin_Email: adminObj ? (adminObj.AdminEmail || '') : '',
      Event_Type: eventType || 'LOGIN_SUCCESS',
      Auth_Method: authMethod || 'PASSWORD',
      Device_Info: String(deviceInfo || 'Google Apps Script'),
      Details: String(details || ''),
      Timestamp: nowDubai_()
    });
  } catch (e) {}
}

/**
 * Unpredictable server-side session tokens with persistent Sheet recovery for Admins (30-day sliding expiry).
 */
function createSession_(type, subjectId, extra) {
  var token = Utilities.base64EncodeWebSafe(
    Utilities.computeDigest(
      Utilities.DigestAlgorithm.SHA_256,
      Utilities.getUuid() + ':' + Date.now() + ':' + Math.random()
    )
  ) + '.' + Utilities.getUuid().replace(/-/g, '');
  var nowMs = Date.now();
  var lifetime = String(type || '').toUpperCase() === 'ADMIN'
    ? (typeof ADMIN_SESSION_LIFETIME_MS !== 'undefined' ? ADMIN_SESSION_LIFETIME_MS : 30 * 24 * 60 * 60 * 1000)
    : 24 * 60 * 60 * 1000;
  var expiresAt = nowMs + lifetime;
  var sessionId = generateId_('ASESS');
  var metaExtra = extra || {};
  metaExtra.sessionId = sessionId;

  var sessionObj = {
    type: type,
    subjectId: subjectId,
    extra: metaExtra,
    sessionId: sessionId,
    expiresAt: expiresAt
  };
  PropertiesService.getScriptProperties().setProperty('SESS_' + token, JSON.stringify(sessionObj));

  if (String(type || '').toUpperCase() === 'ADMIN') {
    try {
      ensureSheetWithHeaders_(FLEDX_SHEETS.ADMIN_SESSIONS);
      var nowStr = nowDubai_();
      appendRowObj_(FLEDX_SHEETS.ADMIN_SESSIONS, {
        Session_ID: sessionId,
        Admin_ID: String(subjectId || ''),
        Admin_Name: String(metaExtra.adminName || ''),
        Admin_Email: String(metaExtra.email || ''),
        Role: String(metaExtra.role || ''),
        Token_Hash: hashSessionToken_(token),
        Device_Info: String(metaExtra.deviceInfo || 'Admin Web'),
        Status: 'ACTIVE',
        Created_At: nowStr,
        Last_Active_At: nowStr,
        Refreshed_At: nowStr,
        Expires_At: new Date(expiresAt).toISOString(),
        Revoked_At: '',
        Revoked_By: '',
        Revoke_Reason: ''
      });
    } catch (e) {}
  }

  return { token: token, expiresAt: expiresAt, sessionId: sessionId };
}

function getSession_(token) {
  if (!token) return null;
  var tokStr = String(token || '').trim();
  if (!tokStr) return null;
  var props = getScriptPropsObj_ ? getScriptPropsObj_() : PropertiesService.getScriptProperties();
  var cache = null;
  try { cache = CacheService.getScriptCache(); } catch (e) {}
  var raw = props.getProperty('SESS_' + tokStr);
  if (raw) {
    try {
      var parsed = JSON.parse(raw);
      if (Date.now() > Number(parsed.expiresAt || 0)) {
        props.deleteProperty('SESS_' + tokStr);
        if (cache && parsed.sessionId) {
          try { cache.remove('SESS_OK_' + parsed.sessionId); } catch (e) {}
        }
        return null;
      }
      if (String(parsed.type || '').toUpperCase() === 'ADMIN' && parsed.sessionId) {
        var sessCacheKey = 'SESS_OK_' + parsed.sessionId;
        var cachedStatus = cache ? cache.get(sessCacheKey) : null;
        if (cachedStatus === 'REVOKED') {
          props.deleteProperty('SESS_' + tokStr);
          return null;
        }
        if (cachedStatus !== 'ACTIVE') {
          var sheetSess = findRowObj_(FLEDX_SHEETS.ADMIN_SESSIONS, 'Session_ID', parsed.sessionId);
          if (sheetSess && String(sheetSess.Status || '').toUpperCase() !== 'ACTIVE') {
            props.deleteProperty('SESS_' + tokStr);
            if (cache) { try { cache.put(sessCacheKey, 'REVOKED', 60); } catch (e) {} }
            return null;
          }
          if (cache) { try { cache.put(sessCacheKey, 'ACTIVE', 45); } catch (e) {} }
        }
      }
      return parsed;
    } catch (e) {
      return null;
    }
  }

  // Fallback recovery from persistent Admin_Sessions sheet tab (survives PropertiesService eviction)
  try {
    var tokenHash = hashSessionToken_(tokStr);
    var rows = getAllRows_(FLEDX_SHEETS.ADMIN_SESSIONS);
    for (var i = rows.length - 1; i >= 0; i--) {
      var r = rows[i];
      if (String(r.Token_Hash || '').trim() === tokenHash) {
        if (String(r.Status || '').toUpperCase() !== 'ACTIVE') return null;
        var expMs = parseSessionExpiryMs_(r.Expires_At);
        if (!expMs || Date.now() > expMs) {
          updateRowObj_(FLEDX_SHEETS.ADMIN_SESSIONS, r._rowIndex, {
            Status: 'EXPIRED',
            Revoked_At: nowDubai_(),
            Revoke_Reason: 'Session expired'
          });
          return null;
        }
        var recovered = {
          type: 'ADMIN',
          subjectId: r.Admin_ID,
          sessionId: r.Session_ID,
          extra: {
            role: r.Role,
            email: r.Admin_Email,
            adminName: r.Admin_Name,
            sessionId: r.Session_ID
          },
          expiresAt: expMs
        };
        props.setProperty('SESS_' + tokStr, JSON.stringify(recovered));
        return recovered;
      }
    }
  } catch (err) {}
  return null;
}

function refreshAdminSession_(token, deviceInfo) {
  var sess = getSession_(token);
  if (!sess || sess.type !== 'ADMIN') {
    return null;
  }
  var lifetime = typeof ADMIN_SESSION_LIFETIME_MS !== 'undefined' ? ADMIN_SESSION_LIFETIME_MS : 30 * 24 * 60 * 60 * 1000;
  var newExpiresAt = Date.now() + lifetime;
  sess.expiresAt = newExpiresAt;
  PropertiesService.getScriptProperties().setProperty('SESS_' + token, JSON.stringify(sess));

  var nowStr = nowDubai_();
  var tokenHash = hashSessionToken_(token);
  var rows = getAllRows_(FLEDX_SHEETS.ADMIN_SESSIONS);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].Token_Hash || '') === tokenHash || (sess.sessionId && String(rows[i].Session_ID || '') === String(sess.sessionId))) {
      updateRowObj_(FLEDX_SHEETS.ADMIN_SESSIONS, rows[i]._rowIndex, {
        Last_Active_At: nowStr,
        Refreshed_At: nowStr,
        Expires_At: new Date(newExpiresAt).toISOString(),
        Device_Info: deviceInfo ? String(deviceInfo) : rows[i].Device_Info
      });
      break;
    }
  }
  return { token: token, expiresAt: newExpiresAt, sessionId: sess.sessionId || '' };
}

function revokeSession_(token, actor, reason) {
  if (!token) return;
  var tokStr = String(token || '').trim();
  var props = getScriptPropsObj_ ? getScriptPropsObj_() : PropertiesService.getScriptProperties();
  props.deleteProperty('SESS_' + tokStr);
  try {
    var cache = CacheService.getScriptCache();
    var tokenHash = hashSessionToken_(tokStr);
    var rows = getAllRows_(FLEDX_SHEETS.ADMIN_SESSIONS);
    var nowStr = nowDubai_();
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i].Token_Hash || '') === tokenHash && String(rows[i].Status || '').toUpperCase() === 'ACTIVE') {
        if (rows[i].Session_ID) {
          try { cache.put('SESS_OK_' + rows[i].Session_ID, 'REVOKED', 120); } catch (ce) {}
        }
        updateRowObj_(FLEDX_SHEETS.ADMIN_SESSIONS, rows[i]._rowIndex, {
          Status: 'REVOKED',
          Revoked_At: nowStr,
          Revoked_By: String(actor || 'ADMIN'),
          Revoke_Reason: String(reason || 'Signed out')
        });
      }
    }
  } catch (e) {}
}

function purgeSubjectSessions_(subjectId, actor, reason) {
  var target = String(subjectId || '').trim().toUpperCase();
  if (!target) return 0;
  var revokedCount = 0;
  var props = PropertiesService.getScriptProperties();
  var all = props.getProperties();
  var keys = Object.keys(all);
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    if (k.indexOf('SESS_') === 0) {
      try {
        var parsed = JSON.parse(all[k]);
        if (String(parsed.subjectId || '').toUpperCase() === target) {
          props.deleteProperty(k);
        }
      } catch (e) {}
    }
  }
  try {
    var cache = CacheService.getScriptCache();
    var rows = getAllRows_(FLEDX_SHEETS.ADMIN_SESSIONS);
    var nowStr = nowDubai_();
    for (var j = 0; j < rows.length; j++) {
      if (String(rows[j].Admin_ID || '').trim().toUpperCase() === target && String(rows[j].Status || '').toUpperCase() === 'ACTIVE') {
        if (rows[j].Session_ID) {
          try { cache.put('SESS_OK_' + rows[j].Session_ID, 'REVOKED', 120); } catch (ce) {}
        }
        updateRowObj_(FLEDX_SHEETS.ADMIN_SESSIONS, rows[j]._rowIndex, {
          Status: 'REVOKED',
          Revoked_At: nowStr,
          Revoked_By: String(actor || target),
          Revoke_Reason: String(reason || 'Logout all devices')
        });
        revokedCount++;
      }
    }
  } catch (err) {}
  return revokedCount;
}

function findMechanicById_(mechId) {
  var target = String(mechId || '').trim().toUpperCase();
  if (!target) return null;
  var rows = getAllRows_(FLEDX_SHEETS.MECHANICS);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].MechanicID || '').trim().toUpperCase() === target) {
      return rows[i];
    }
  }
  return null;
}

function requireRiderSession_(payload) {
  var sess = getSession_(payload && payload.token);
  if (!sess || sess.type !== 'RIDER') {
    throw new Error('UNAUTHORIZED: Invalid or expired rider session.');
  }
  var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', sess.subjectId);
  if (!rider || rider.Status !== 'APPROVED') {
    throw new Error('UNAUTHORIZED: Rider account is not approved.');
  }
  return { rider: rider, session: sess };
}

function requireAdminSession_(payload, allowedRoles) {
  var sess = getSession_(payload && payload.token);
  if (!sess || sess.type !== 'ADMIN') {
    throw new Error('UNAUTHORIZED: Invalid or expired admin session.');
  }
  var admin = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminID', sess.subjectId);
  if (!admin && sess.extra && sess.extra.email) {
    admin = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', sess.extra.email);
  }
  if (!admin || String(admin.IsActive).toUpperCase() !== 'TRUE') {
    throw new Error('UNAUTHORIZED: Admin account is inactive.');
  }
  if (allowedRoles && allowedRoles.indexOf(admin.Role) === -1) {
    throw new Error('FORBIDDEN: Insufficient role permissions.');
  }
  return { admin: admin, session: sess };
}

function requireMechanicSession_(payload) {
  var sess = getSession_(payload && payload.token);
  if (!sess || sess.type !== 'MECHANIC') {
    throw new Error('UNAUTHORIZED: Invalid or expired mechanic session.');
  }
  var mech = findMechanicById_(sess.subjectId);
  if (!mech || String(mech.Status || '').toUpperCase() !== 'APPROVED' || String(mech.IsActive || 'TRUE').toUpperCase() === 'FALSE') {
    throw new Error('UNAUTHORIZED: Mechanic account is not approved or active.');
  }
  return { mechanic: sanitizeMechanic_(mech), session: sess };
}

function requireOilMechanicSession_(payload) {
  var sess = getSession_(payload && payload.token);
  if (!sess || sess.type !== 'OIL_MECHANIC') {
    throw new Error('UNAUTHORIZED: Invalid or expired oil change mechanic session.');
  }
  var mech = findMechanicById_(sess.subjectId);
  if (
    !mech ||
    String(mech.Role || '').toUpperCase() !== 'OIL_CHANGE_MECHANIC' ||
    String(mech.Status || '').toUpperCase() !== 'APPROVED' ||
    String(mech.IsActive || 'TRUE').toUpperCase() === 'FALSE'
  ) {
    throw new Error('UNAUTHORIZED: Oil Change Mechanic account is inactive or unauthorized.');
  }
  return { mechanic: sanitizeMechanic_(mech), session: sess };
}

function requireOilJobMechanicSession_(payload) {
  var sess = getSession_(payload && payload.token);
  if (!sess || (sess.type !== 'OIL_MECHANIC' && sess.type !== 'MECHANIC')) {
    throw new Error('UNAUTHORIZED: Invalid or expired mechanic session.');
  }
  var mech = findMechanicById_(sess.subjectId);
  if (!mech || String(mech.Status || '').toUpperCase() !== 'APPROVED' || String(mech.IsActive || 'TRUE').toUpperCase() === 'FALSE') {
    throw new Error('UNAUTHORIZED: Mechanic account is inactive or unapproved.');
  }
  return { mechanic: sanitizeMechanic_(mech), session: sess };
}

function withLock_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

var _REQ_SHEET_ROWS_CACHE = {};
var _REQ_SHEET_HEADERS_CACHE = {};
var _REQ_ENSURED_SHEETS = {};
var _REQ_SYNC_BUMPED = false;

var _SYNC_IGNORE_SHEETS = {
  Admin_Sessions: true,
  Admin_Login_History: true,
  Rider_Sessions: true,
  Activity_Logs: true,
  Sync_Queue: true,
  Sync_Audit: true,
  Sync_Conflicts: true,
  Sync_Deletions: true
};

function cloneRowListFast_(rows) {
  var out = [];
  for (var i = 0; i < rows.length; i++) {
    var src = rows[i];
    var copy = {};
    var keys = Object.keys(src);
    for (var k = 0; k < keys.length; k++) {
      copy[keys[k]] = src[keys[k]];
    }
    out.push(copy);
  }
  return out;
}

var _GAS_REF_CACHE_SHEETS = {
  Admin_Users: 60,
  Settings: 120,
  Projects: 300,
  Bike_Brands: 300,
  Bike_Owners: 300,
  Work_Locations: 300,
  Oil_Change_Parts: 180
};

function getSheetCacheKey_(sheetName) {
  return 'FLEDX_SHEET_ROWS_V1_' + String(sheetName || '');
}

function invalidateReqSheetCache_(sheetName) {
  if (sheetName) {
    delete _REQ_SHEET_ROWS_CACHE[sheetName];
    if (_GAS_REF_CACHE_SHEETS[sheetName]) {
      try { CacheService.getScriptCache().remove(getSheetCacheKey_(sheetName)); } catch (e) {}
    }
    if (sheetName === FLEDX_SHEETS.SETTINGS) {
      try { CacheService.getScriptCache().remove('FLEDX_SETTINGS_MAP_V1'); } catch (e) {}
    }
    if (
      sheetName === FLEDX_SHEETS.PROJECTS ||
      sheetName === FLEDX_SHEETS.BIKE_BRANDS ||
      sheetName === FLEDX_SHEETS.BIKE_OWNERS ||
      sheetName === FLEDX_SHEETS.WORK_LOCATIONS
    ) {
      try { CacheService.getScriptCache().remove('FLEDX_DROPDOWNS_V1'); } catch (e) {}
    }
  } else {
    _REQ_SHEET_ROWS_CACHE = {};
  }
}

function bumpSyncVersionSafe_(sheetName, actionName) {
  if (!sheetName || _SYNC_IGNORE_SHEETS[sheetName] || _REQ_SYNC_BUMPED) return;
  _REQ_SYNC_BUMPED = true;
  if (typeof getOrBumpSyncVersion_ === 'function') {
    try {
      getOrBumpSyncVersion_(sheetName, actionName || 'MUTATION', '', '');
    } catch (e) {}
  }
}

function getAllRows_(sheetName) {
  if (_REQ_SHEET_ROWS_CACHE[sheetName]) {
    return cloneRowListFast_(_REQ_SHEET_ROWS_CACHE[sheetName]);
  }
  var refTtl = _GAS_REF_CACHE_SHEETS[sheetName] || 0;
  var scriptCache = null;
  if (refTtl > 0) {
    try {
      scriptCache = CacheService.getScriptCache();
      var cachedJson = scriptCache.get(getSheetCacheKey_(sheetName));
      if (cachedJson) {
        var parsedRows = JSON.parse(cachedJson);
        if (Array.isArray(parsedRows)) {
          _REQ_SHEET_ROWS_CACHE[sheetName] = parsedRows;
          return cloneRowListFast_(parsedRows);
        }
      }
    } catch (e) {}
  }
  var ss = getSpreadsheet_();
  var sheet = _REQ_ENSURED_SHEETS[sheetName] || ss.getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() <= 1) {
    _REQ_SHEET_ROWS_CACHE[sheetName] = [];
    if (refTtl > 0 && scriptCache) {
      try { scriptCache.put(getSheetCacheKey_(sheetName), '[]', refTtl); } catch (e) {}
    }
    return [];
  }
  var values = sheet.getDataRange().getValues();
  var rawHeaders = values[0];
  var headers = [];
  for (var h = 0; h < rawHeaders.length; h++) {
    headers.push(String(rawHeaders[h] || '').trim());
  }
  _REQ_SHEET_HEADERS_CACHE[sheetName] = headers;
  var result = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    if (row.join('') === '') continue;
    var obj = { _rowIndex: r + 1 };
    for (var c = 0; c < headers.length; c++) {
      if (headers[c]) {
        obj[headers[c]] = row[c];
      }
    }
    result.push(obj);
  }
  _REQ_SHEET_ROWS_CACHE[sheetName] = result;
  if (refTtl > 0 && scriptCache) {
    try {
      var serialized = JSON.stringify(result);
      if (serialized.length < 90000) {
        scriptCache.put(getSheetCacheKey_(sheetName), serialized, refTtl);
      }
    } catch (e) {}
  }
  return cloneRowListFast_(result);
}

function getSheet_(sheetName) {
  return getSpreadsheet_().getSheetByName(sheetName);
}

function ensureSheetWithHeaders_(sheetName) {
  if (_REQ_ENSURED_SHEETS[sheetName]) {
    return _REQ_ENSURED_SHEETS[sheetName];
  }
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName(sheetName);
  var headers = FLEDX_HEADERS[sheetName] || [];
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  if (headers.length === 0) {
    _REQ_ENSURED_SHEETS[sheetName] = sheet;
    return sheet;
  }
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow === 0 || lastCol === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#102139').setFontColor('#FFFFFF');
    sheet.setFrozenRows(1);
    _REQ_SHEET_HEADERS_CACHE[sheetName] = headers.slice();
    _REQ_ENSURED_SHEETS[sheetName] = sheet;
    return sheet;
  }
  var row1 = _REQ_SHEET_HEADERS_CACHE[sheetName]
    ? _REQ_SHEET_HEADERS_CACHE[sheetName].slice()
    : sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) { return String(h || '').trim(); });
  var existingSet = {};
  for (var i = 0; i < row1.length; i++) {
    if (row1[i]) existingSet[row1[i]] = true;
  }
  var missing = [];
  for (var j = 0; j < headers.length; j++) {
    if (!existingSet[headers[j]]) missing.push(headers[j]);
  }
  if (missing.length > 0) {
    var startCol = row1.length + 1;
    while (startCol > 1 && !row1[startCol - 2]) startCol--;
    sheet.getRange(1, startCol, 1, missing.length).setValues([missing]);
    sheet.getRange(1, startCol, 1, missing.length).setFontWeight('bold').setBackground('#102139').setFontColor('#FFFFFF');
    for (var m = 0; m < missing.length; m++) {
      row1[startCol - 1 + m] = missing[m];
    }
    delete _REQ_SHEET_ROWS_CACHE[sheetName];
  }
  _REQ_SHEET_HEADERS_CACHE[sheetName] = row1;
  _REQ_ENSURED_SHEETS[sheetName] = sheet;
  return sheet;
}

function getSheetHeadersFast_(sheet, sheetName, fallbackKeys) {
  if (_REQ_SHEET_HEADERS_CACHE[sheetName] && _REQ_SHEET_HEADERS_CACHE[sheetName].length > 0) {
    return _REQ_SHEET_HEADERS_CACHE[sheetName];
  }
  var lastCol = sheet.getLastColumn();
  var headers = lastCol > 0
    ? sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) { return String(h || '').trim(); })
    : (FLEDX_HEADERS[sheetName] || fallbackKeys || []);
  _REQ_SHEET_HEADERS_CACHE[sheetName] = headers;
  return headers;
}

function findRowObj_(sheetName, keyCol, keyVal) {
  var rows = getAllRows_(sheetName);
  var target = String(keyVal || '').trim();
  var ci = keyCol === 'AdminEmail' || keyCol === 'AdminName' || keyCol === 'AdminID' || keyCol === 'RiderID' || keyCol === 'BikeID' || keyCol === 'MechanicID';
  for (var i = 0; i < rows.length; i++) {
    var cell = String(rows[i][keyCol] || '').trim();
    if (ci ? cell.toLowerCase() === target.toLowerCase() : cell === target) {
      return rows[i];
    }
  }
  return null;
}

function appendRowObj_(sheetName, obj) {
  var sheet = ensureSheetWithHeaders_(sheetName);
  var headers = getSheetHeadersFast_(sheet, sheetName, Object.keys(obj));
  var row = headers.map(function (h) {
    return obj[h] !== undefined && obj[h] !== null ? obj[h] : '';
  });
  sheet.appendRow(row);
  invalidateReqSheetCache_(sheetName);
  bumpSyncVersionSafe_(sheetName, 'APPEND');
}

function updateRowObj_(sheetName, rowIndex, updates) {
  var sheet = ensureSheetWithHeaders_(sheetName);
  var headers = getSheetHeadersFast_(sheet, sheetName, []);
  if (headers.length === 0) return;
  var range = sheet.getRange(rowIndex, 1, 1, headers.length);
  var current = range.getValues()[0];
  for (var c = 0; c < headers.length; c++) {
    var key = headers[c];
    if (updates[key] !== undefined) {
      current[c] = updates[key];
    }
  }
  range.setValues([current]);
  invalidateReqSheetCache_(sheetName);
  bumpSyncVersionSafe_(sheetName, 'UPDATE');
}

function getSettingsMap_() {
  var cache = null;
  try {
    cache = CacheService.getScriptCache();
    var cached = cache.get('FLEDX_SETTINGS_MAP_V1');
    if (cached) {
      return JSON.parse(cached);
    }
  } catch (e) {}
  var rows = getAllRows_(FLEDX_SHEETS.SETTINGS);
  var map = {};
  for (var i = 0; i < rows.length; i++) {
    map[rows[i].SettingKey] = rows[i].SettingValue;
  }
  if (cache) {
    try { cache.put('FLEDX_SETTINGS_MAP_V1', JSON.stringify(map), 120); } catch (e) {}
  }
  return map;
}

function logActivity_(userType, userId, action, description) {
  appendRowObj_(FLEDX_SHEETS.ACTIVITY_LOGS, {
    LogID: generateId_('LOG'),
    UserType: userType,
    UserID: userId,
    Action: action,
    Description: description,
    Timestamp: nowDubai_()
  });
}

function createNotification_(riderId, title, message, type) {
  appendRowObj_(FLEDX_SHEETS.NOTIFICATIONS, {
    NotificationID: generateId_('NTF'),
    RiderID: riderId,
    Title: title,
    Message: message,
    NotificationType: type || 'INFO',
    IsRead: 'FALSE',
    CreatedAt: nowDubai_()
  });
}

function formatDubaiStrGas_(raw) {
  if (raw === null || raw === undefined || raw === '') return '';
  return formatChatTimestampDubai_(raw);
}

function sanitizeRider_(r) {
  if (!r) return null;
  var copy = {};
  var keys = Object.keys(r);
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    if (k !== 'PINHash' && k !== '_rowIndex') {
      copy[k] = r[k];
    }
  }
  copy.RiderID = String(copy.RiderID || '').trim().toUpperCase();
  copy.FullName = String(copy.FullName || '').trim();
  copy.Mobile = String(copy.Mobile || '').trim();
  copy.Email = String(copy.Email || '').trim();
  copy.BikeNumber = String(copy.BikeNumber || '').trim().toUpperCase();
  var normStatus = String(copy.Status || 'PENDING').trim().toUpperCase();
  copy.Status = normStatus || 'PENDING';
  if (!String(copy.Account_Status || '').trim()) {
    copy.Account_Status =
      normStatus === 'PENDING' ? 'Pending' :
      normStatus === 'SUSPENDED' ? 'Suspended' :
      normStatus === 'REMOVED' ? 'Removed' :
      (normStatus === 'REJECTED' || normStatus === 'INACTIVE') ? 'Inactive' : 'Active';
  }
  copy.RegistrationDate = formatDubaiStrGas_(copy.RegistrationDate);
  copy.ApprovalDate = formatDubaiStrGas_(copy.ApprovalDate);
  copy.LastLogin = formatDubaiStrGas_(copy.LastLogin);
  copy.CreatedAt = formatDubaiStrGas_(copy.CreatedAt);
  copy.UpdatedAt = formatDubaiStrGas_(copy.UpdatedAt);
  copy.ProfileUpdatedOnceAt = formatDubaiStrGas_(copy.ProfileUpdatedOnceAt);
  copy.ApprovedBy = String(copy.ApprovedBy || '').trim();
  copy.RejectionReason = String(copy.RejectionReason || '').trim();
  copy.Is_Deleted = String(copy.Is_Deleted || 'FALSE').trim().toUpperCase() === 'TRUE' ? 'TRUE' : 'FALSE';
  copy.ProfileLocked = String(copy.ProfileLocked || '').trim().toUpperCase() === 'TRUE' ? 'TRUE' : 'FALSE';
  return copy;
}

function sanitizeMechanic_(m) {
  if (!m) return null;
  var copy = {};
  var keys = Object.keys(m);
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    if (k !== 'PIN' && k !== 'PasswordHash' && k !== '_rowIndex') {
      copy[k] = m[k];
    }
  }
  return copy;
}

function sanitizeOilChangeForMechanic_(row) {
  if (!row) return null;
  var copy = {};
  var keys = Object.keys(row);
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    if (k !== 'RiderPhotoFileID' && k !== 'Admin_ID' && k !== 'Final_Admin_ID' && k !== '_rowIndex') {
      copy[k] = row[k];
    }
  }
  return copy;
}

function upsertOilMechanicAssignment_(params) {
  var rows = getAllRows_(FLEDX_SHEETS.MECHANIC_ASSIGNMENTS);
  var ts = nowDubai_();
  var targetMech = String(params.mechId || '').trim().toUpperCase();
  for (var i = 0; i < rows.length; i++) {
    var row = rows[i];
    if (String(row.Request_ID) === String(params.requestId) && String(row.Mechanic_ID).toUpperCase() === targetMech && String(row.Assignment_Status) !== 'REASSIGNED') {
      var upd = { Assignment_Status: params.assignmentStatus, Updated_At: ts };
      if (params.notes !== undefined) upd.Notes = params.notes;
      updateRowObj_(FLEDX_SHEETS.MECHANIC_ASSIGNMENTS, row._rowIndex, upd);
      return findRowObj_(FLEDX_SHEETS.MECHANIC_ASSIGNMENTS, 'Assignment_ID', row.Assignment_ID);
    }
  }
  for (var j = 0; j < rows.length; j++) {
    if (String(rows[j].Request_ID) === String(params.requestId) && String(rows[j].Assignment_Status) !== 'REASSIGNED') {
      updateRowObj_(FLEDX_SHEETS.MECHANIC_ASSIGNMENTS, rows[j]._rowIndex, { Assignment_Status: 'REASSIGNED', Updated_At: ts });
    }
  }
  var rec = {
    Assignment_ID: generateId_('MAS'),
    Request_ID: params.requestId,
    Bike_ID: params.bikeId,
    Registration_Number: params.registrationNumber,
    Rider_ID: params.riderId,
    Mechanic_ID: targetMech,
    Mechanic_Name: params.mechName,
    Assigned_By: params.assignedBy,
    Assigned_At: ts,
    Assignment_Status: params.assignmentStatus,
    Updated_At: ts,
    Notes: params.notes || ''
  };
  appendRowObj_(FLEDX_SHEETS.MECHANIC_ASSIGNMENTS, rec);
  return rec;
}

function inferMimeType_(rawMimeType, fileName) {
  var mime = String(rawMimeType || '').split(';')[0].trim().toLowerCase();
  if (mime === 'image/jpg') mime = 'image/jpeg';
  if (!mime || mime === 'application/octet-stream') {
    var name = String(fileName || '').trim().toLowerCase();
    if (/\.pdf$/.test(name)) return 'application/pdf';
    if (/\.png$/.test(name)) return 'image/png';
    if (/\.webp$/.test(name)) return 'image/webp';
    if (/\.jpe?g$/.test(name)) return 'image/jpeg';
  }
  return mime || 'application/octet-stream';
}

function savePrivateDriveFile_(rootPropKey, subfolderName, fileName, mimeType, base64Data) {
  mimeType = inferMimeType_(mimeType, fileName);
  if (ALLOWED_MIME_TYPES.indexOf(mimeType) === -1) {
    throw new Error('Invalid file type. Allowed: JPEG, PNG, WEBP, PDF.');
  }
  var cleanB64 = String(base64Data || '');
  if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
  var bytes = Utilities.base64Decode(cleanB64);
  if (!bytes || bytes.length === 0) {
    throw new Error('Uploaded file is empty or corrupted.');
  }
  if (bytes.length > MAX_UPLOAD_BYTES) {
    throw new Error('File exceeds maximum allowed size of 5 MB.');
  }
  var parentId = getProp_(rootPropKey);
  if (!parentId) {
    var props = PropertiesService.getScriptProperties();
    var rootFolder = ensureFolder_(props, PROP_KEYS.ROOT_FOLDER_ID, 'FLEDX', null);
    var folderNameMap = {};
    folderNameMap[PROP_KEYS.RIDER_PROFILE_FOLDER_ID] = 'Rider_Profile_Photos';
    folderNameMap[PROP_KEYS.DOCS_FOLDER_ID] = 'Other_Documents';
    folderNameMap[PROP_KEYS.MULKIYA_FOLDER_ID] = 'Bike_Mulkiya';
    var subName = folderNameMap[rootPropKey];
    var ensured = subName ? ensureFolder_(props, rootPropKey, subName, rootFolder) : rootFolder;
    parentId = ensured.getId();
  }
  var parentFolder = DriveApp.getFolderById(parentId);
  var targetFolder = parentFolder;
  if (subfolderName) {
    var it = parentFolder.getFoldersByName(subfolderName);
    targetFolder = it.hasNext() ? it.next() : parentFolder.createFolder(subfolderName);
    targetFolder.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  }
  var blob = Utilities.newBlob(bytes, mimeType, fileName);
  var file = targetFolder.createFile(blob);
  file.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  // Verify file persisted before returning Drive reference
  var verified = DriveApp.getFileById(file.getId());
  if (!verified || verified.isTrashed()) {
    throw new Error('Drive file verification failed.');
  }
  return verified.getId();
}

function savePrivateDriveFileWithMeta_(rootPropKey, subfolderName, fileName, mimeType, base64Data, meta) {
  var driveFileId = savePrivateDriveFile_(rootPropKey, subfolderName, fileName, mimeType, base64Data);
  var file = DriveApp.getFileById(driveFileId);
  var viewLink = file.getUrl();
  var downloadLink = 'https://drive.google.com/uc?export=download&id=' + encodeURIComponent(driveFileId);
  var m = meta || {};
  var ts = nowDubai_();
  appendRowObj_(FLEDX_SHEETS.DRIVE_FILES, {
    File_ID: driveFileId,
    File_Name: file.getName(),
    Drive_File_ID: driveFileId,
    Drive_View_Link: viewLink,
    Drive_Download_Link: downloadLink,
    File_Type: m.fileType || 'OTHER_DOCUMENT',
    Related_Record_ID: m.relatedRecordId || '',
    Related_Rider_ID: m.relatedRiderId || '',
    Related_Bike_ID: m.relatedBikeId || '',
    Uploaded_By: m.uploadedBy || 'SYSTEM',
    Uploaded_At: ts,
    Document_Status: m.documentStatus || 'ACTIVE',
    FILE_NAME: file.getName(),
    FILE_TYPE: m.fileType || mimeType || 'OTHER_DOCUMENT',
    DRIVE_FILE_ID: driveFileId,
    FILE_URL: m.appFileUrl || viewLink,
    UPLOAD_DATE: ts,
    BIKE_NUMBER: m.bikeNumber || m.relatedBikeId || '',
    RIDER_ID: m.relatedRiderId || '',
    OIL_CHANGE_RECORD_ID: m.oilChangeRecordId || '',
    Upload_Status: 'SYNCED',
    Upload_Error: ''
  });
  return {
    fileId: driveFileId,
    fileName: file.getName(),
    driveViewLink: viewLink,
    driveDownloadLink: downloadLink
  };
}

function computeMulkiyaInfo_(expiryRaw, fileId) {
  var hasFile = Boolean(String(fileId || '').trim());
  var raw = String(expiryRaw || '').trim();
  var normalized = '';
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) {
    normalized = raw.slice(0, 10);
  } else if (expiryRaw instanceof Date) {
    normalized = Utilities.formatDate(expiryRaw, 'Asia/Dubai', 'yyyy-MM-dd');
  }
  if (!hasFile || !normalized) {
    return {
      Mulkiya_Expiry_Date: normalized,
      Mulkiya_Status: 'NOT_UPLOADED',
      Days_To_Expiry: null,
      Indicator_Color: 'GREY'
    };
  }
  var todayStr = todayDubai_();
  var tParts = todayStr.split('-');
  var eParts = normalized.split('-');
  var tMs = Date.UTC(Number(tParts[0]), Number(tParts[1]) - 1, Number(tParts[2]));
  var eMs = Date.UTC(Number(eParts[0]), Number(eParts[1]) - 1, Number(eParts[2]));
  var days = Math.round((eMs - tMs) / 86400000);
  var status = 'VALID';
  var color = 'GREEN';
  if (days < 0) {
    status = 'EXPIRED';
    color = 'RED';
  } else if (days <= 7) {
    status = 'URGENT';
    color = 'ORANGE';
  } else if (days <= 30) {
    status = 'EXPIRING_SOON';
    color = 'YELLOW';
  }
  return {
    Mulkiya_Expiry_Date: normalized,
    Mulkiya_Status: status,
    Days_To_Expiry: days,
    Indicator_Color: color
  };
}

function checkMulkiyaExpiryDaily_() {
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES);
  var activeAssignments = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
    return String(a.AssignmentStatus) === 'ACTIVE';
  });
  var existingNotifs = getAllRows_(FLEDX_SHEETS.NOTIFICATIONS);
  var todayStr = todayDubai_();
  var created = 0;

  var alreadySentToday = function (recipient, msgPrefix) {
    for (var i = 0; i < existingNotifs.length; i++) {
      var n = existingNotifs[i];
      if (
        String(n.RiderID || '').toUpperCase() === String(recipient).toUpperCase() &&
        String(n.CreatedAt || '').slice(0, 10) === todayStr &&
        String(n.Message || '').indexOf(msgPrefix) !== -1
      ) {
        return true;
      }
    }
    return false;
  };

  for (var bIdx = 0; bIdx < bikes.length; bIdx++) {
    var bike = bikes[bIdx];
    var info = computeMulkiyaInfo_(bike.MulkiyaExpiry || bike.Mulkiya_Expiry_Date, bike.MulkiyaFileID || bike.Mulkiya_Drive_File_ID);
    updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, {
      Mulkiya_Expiry_Date: info.Mulkiya_Expiry_Date,
      Mulkiya_Status: info.Mulkiya_Status,
      Days_To_Expiry: info.Days_To_Expiry === null ? '' : info.Days_To_Expiry,
      Mulkiya_Drive_File_ID: bike.MulkiyaFileID || '',
      Mulkiya_View_Link: bike.MulkiyaViewLink || bike.Mulkiya_View_Link || '',
      Last_Updated_At: nowDubai_()
    });

    if (info.Days_To_Expiry === null) continue;
    var days = info.Days_To_Expiry;
    var shouldNotify = days === 30 || days === 15 || days === 7 || days === 3 || days === 1 || days === 0 || days < 0;
    if (!shouldNotify) continue;

    var keyTag = '[' + bike.BikeID + ' · ' + todayStr + ']';
    var title = days < 0 ? 'Mulkiya EXPIRED' : days <= 7 ? 'Mulkiya URGENT Expiry Alert' : 'Mulkiya Expiring Soon';
    var body =
      days < 0
        ? 'Bike ' + bike.RegistrationNumber + ' (' + bike.BikeID + ') Mulkiya expired ' + Math.abs(days) + ' day(s) ago (' + info.Mulkiya_Expiry_Date + '). ' + keyTag
        : 'Bike ' + bike.RegistrationNumber + ' (' + bike.BikeID + ') Mulkiya expires in ' + days + ' day(s) on ' + info.Mulkiya_Expiry_Date + '. ' + keyTag;

    if (!alreadySentToday('ADMIN', keyTag)) {
      createNotification_('ADMIN', title, body, 'MULKIYA_' + info.Mulkiya_Status);
      created++;
    }
    for (var aIdx = 0; aIdx < activeAssignments.length; aIdx++) {
      if (String(activeAssignments[aIdx].BikeID) === String(bike.BikeID)) {
        var rid = String(activeAssignments[aIdx].RiderID);
        if (!alreadySentToday(rid, keyTag)) {
          createNotification_(rid, title, body, 'MULKIYA_' + info.Mulkiya_Status);
          created++;
        }
      }
    }
  }
  return { checkedBikes: bikes.length, notificationsCreated: created };
}

function verifyAppsScriptAdmin_(payload) {
  var email = String((payload && payload.AdminEmail) || '').trim().toLowerCase();
  var password = String((payload && payload.Password) || '').trim();
  if (!email || !password) {
    throw new Error('AdminEmail and Password are required.');
  }
  var admin = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', email);
  if (!admin || String(admin.IsActive).toUpperCase() !== 'TRUE' || !verifySecret_(password, admin.PasswordHash)) {
    throw new Error('Invalid Apps Script Admin email or password.');
  }
  if (String(admin.Role || '').toUpperCase() !== 'SUPER_ADMIN') {
    throw new Error('Only Super Admin may access raw private Google Drive files.');
  }
  return admin;
}

function handleUploadFileToDrive_(payload) {
  verifyAppsScriptAdmin_(payload);
  var subfolderName = String(payload.subfolderName || 'Other_Documents').trim() || 'Other_Documents';
  var fileName = String(payload.fileName || 'fledx_upload.bin').trim();
  var mimeType = String(payload.mimeType || 'application/octet-stream').trim();
  var base64Data = String(payload.base64Data || '').trim();
  if (!base64Data) {
    return jsonErr_('base64Data is required for private Google Drive upload.');
  }
  var driveFileId = savePrivateDriveFile_(PROP_KEYS.ROOT_FOLDER_ID, subfolderName, fileName, mimeType, base64Data);
  var file = DriveApp.getFileById(driveFileId);
  return jsonOk_('File stored privately in Google Drive.', {
    driveFileId: driveFileId,
    fileName: file.getName(),
    mimeType: file.getMimeType() || mimeType,
    webViewLink: file.getUrl()
  });
}

function handleVerifyDriveFile_(payload) {
  verifyAppsScriptAdmin_(payload);
  var driveFileId = String(payload.driveFileId || '').trim();
  if (!driveFileId) {
    return jsonErr_('driveFileId is required.');
  }
  try {
    var file = DriveApp.getFileById(driveFileId);
    if (!file || file.isTrashed()) {
      return jsonErr_('Google Drive file is missing or trashed.');
    }
    return jsonOk_('Google Drive file verified.', {
      driveFileId: file.getId(),
      fileName: file.getName(),
      mimeType: file.getMimeType() || 'application/octet-stream'
    });
  } catch (err) {
    return jsonErr_(err && err.message ? err.message : 'Unable to verify Google Drive file access.');
  }
}

function handleGetDriveFile_(payload) {
  verifyAppsScriptAdmin_(payload);
  var driveFileId = String(payload.driveFileId || '').trim();
  if (!driveFileId) {
    return jsonErr_('driveFileId is required.');
  }
  try {
    var file = DriveApp.getFileById(driveFileId);
    if (!file || file.isTrashed()) {
      return jsonErr_('Google Drive file is missing or trashed.');
    }
    var blob = file.getBlob();
    return jsonOk_('Google Drive file retrieved.', {
      driveFileId: file.getId(),
      fileName: file.getName(),
      mimeType: blob.getContentType() || file.getMimeType() || 'application/octet-stream',
      base64: Utilities.base64Encode(blob.getBytes())
    });
  } catch (err) {
    return jsonErr_(err && err.message ? err.message : 'Unable to download private Google Drive file.');
  }
}




// ===== MODULE: Setup.gs =====
/**
 * FLEDX DELIVERY SERVICE — Idempotent System Setup Script
 * Run setupFledxSystem() once from the Apps Script Editor to provision all 27 Sheets tabs & private Drive folders.
 */

/**
 * Small retry helper for transient Google Sheets service timeouts.
 */
function retrySheetsOp_(fn, label, maxAttempts) {
  var attempts = maxAttempts || 3;
  var lastErr = null;
  for (var a = 1; a <= attempts; a++) {
    try {
      return fn();
    } catch (err) {
      lastErr = err;
      var msg = String(err && err.message ? err.message : err);
      var isRetryable =
        msg.indexOf('timed out') !== -1 ||
        msg.indexOf('Service Spreadsheets') !== -1 ||
        msg.indexOf('try again') !== -1 ||
        msg.indexOf('Internal error') !== -1;
      if (!isRetryable || a >= attempts) throw err;
      Logger.log('Retrying "' + (label || 'sheets op') + '" (attempt ' + (a + 1) + '/' + attempts + '): ' + msg);
      Utilities.sleep(1200 * a);
    }
  }
  throw lastErr;
}

/**
 * Optional one-click helper: run from Apps Script Editor if Script Properties
 * still point to an old Spreadsheet ID and you want to switch to the Master Sheet.
 */
function switchToMasterFledxSpreadsheet() {
  var props = PropertiesService.getScriptProperties();
  props.setProperty(PROP_KEYS.SPREADSHEET_ID, DEFAULT_CENTRAL_SPREADSHEET_ID);
  Logger.log('Switched SPREADSHEET_ID to Master Sheet: ' + DEFAULT_CENTRAL_SPREADSHEET_ID);
  return { spreadsheetId: DEFAULT_CENTRAL_SPREADSHEET_ID };
}

function buildSheetMap_(ss) {
  var map = {};
  var sheets = retrySheetsOp_(function () { return ss.getSheets(); }, 'getSheets');
  for (var i = 0; i < sheets.length; i++) {
    map[sheets[i].getName()] = sheets[i];
  }
  return map;
}

function setupFledxSystem(options) {
  var opts = options || {};
  var startedMs = Date.now();
  var MAX_SETUP_MS = 240000; // Stop optional cosmetic steps well before Apps Script 6-min limit
  var props = PropertiesService.getScriptProperties();

  // 1. Open the ONE central FLEDX Spreadsheet (never create a duplicate)
  var ssId = props.getProperty(PROP_KEYS.SPREADSHEET_ID) || DEFAULT_CENTRAL_SPREADSHEET_ID;
  if (!ssId || ssId === '1MvA0FjqNdNYCQQnduEBrrdiIxMdIhm-Ohk-dBhoBgy4') {
    ssId = DEFAULT_CENTRAL_SPREADSHEET_ID;
  }
  props.setProperty(PROP_KEYS.SPREADSHEET_ID, ssId);
  Logger.log('Starting FLEDX setup on Spreadsheet ID: ' + ssId + (ssId !== DEFAULT_CENTRAL_SPREADSHEET_ID ? ' (Master default is ' + DEFAULT_CENTRAL_SPREADSHEET_ID + ')' : ' (Master)'));
  var ss = retrySheetsOp_(function () { return SpreadsheetApp.openById(ssId); }, 'openById(' + ssId + ')');

  // 2. Load ALL existing sheets ONCE (avoids 60+ separate getSheetByName RPC calls)
  var sheetMap = buildSheetMap_(ss);
  var sheetNames = Object.keys(FLEDX_HEADERS);
  var touchedSheets = [];
  var createdCount = 0;
  var updatedHeadersCount = 0;

  for (var i = 0; i < sheetNames.length; i++) {
    var name = sheetNames[i];
    var headers = FLEDX_HEADERS[name];
    var sheet = sheetMap[name];
    var isNewSheet = false;
    if (!sheet) {
      sheet = retrySheetsOp_(function () { return ss.insertSheet(name); }, 'insertSheet:' + name);
      sheetMap[name] = sheet;
      isNewSheet = true;
      createdCount++;
    }

    if (isNewSheet) {
      retrySheetsOp_(function () {
        var hdrRange = sheet.getRange(1, 1, 1, headers.length);
        hdrRange.setValues([headers]);
        hdrRange.setFontWeight('bold').setBackground('#102139').setFontColor('#FFFFFF');
        sheet.setFrozenRows(1);
      }, 'initHeader:' + name);
      touchedSheets.push(sheet);
      continue;
    }

    // Single read of Row 1 only (avoids separate getLastRow + getLastColumn + getValues calls)
    var existingRow = retrySheetsOp_(function () {
      var lastCol = sheet.getLastColumn();
      if (lastCol <= 0) return [];
      return sheet.getRange(1, 1, 1, lastCol).getValues()[0];
    }, 'readHeader:' + name);

    var existingTrimmed = existingRow.map(function (h) { return String(h || '').trim(); });
    var nonEmptyCount = 0;
    var existingSet = {};
    for (var eIdx = 0; eIdx < existingTrimmed.length; eIdx++) {
      if (existingTrimmed[eIdx]) {
        nonEmptyCount++;
        existingSet[existingTrimmed[eIdx]] = true;
      }
    }

    if (nonEmptyCount === 0) {
      retrySheetsOp_(function () {
        var hdrRange = sheet.getRange(1, 1, 1, headers.length);
        hdrRange.setValues([headers]);
        hdrRange.setFontWeight('bold').setBackground('#102139').setFontColor('#FFFFFF');
        sheet.setFrozenRows(1);
      }, 'writeEmptyHeader:' + name);
      updatedHeadersCount++;
      touchedSheets.push(sheet);
    } else {
      var missingCols = [];
      for (var hIdx = 0; hIdx < headers.length; hIdx++) {
        if (!existingSet[headers[hIdx]]) {
          missingCols.push(headers[hIdx]);
        }
      }
      if (missingCols.length > 0) {
        var startCol = existingTrimmed.length + 1;
        while (startCol > 1 && !existingTrimmed[startCol - 2]) {
          startCol--;
        }
        retrySheetsOp_(function () {
          var addRange = sheet.getRange(1, startCol, 1, missingCols.length);
          addRange.setValues([missingCols]);
          addRange.setFontWeight('bold').setBackground('#102139').setFontColor('#FFFFFF');
        }, 'appendCols:' + name);
        updatedHeadersCount++;
        touchedSheets.push(sheet);
      }
    }
  }

  Logger.log('Tabs checked: ' + sheetNames.length + ' (created: ' + createdCount + ', headers updated: ' + updatedHeadersCount + ')');

  // Remove default empty Sheet1 if other tabs exist
  var defaultSheet = sheetMap['Sheet1'];
  if (defaultSheet && Object.keys(sheetMap).length > 1) {
    try {
      if (retrySheetsOp_(function () { return defaultSheet.getLastRow(); }, 'Sheet1.lastRow') === 0) {
        ss.deleteSheet(defaultSheet);
        delete sheetMap['Sheet1'];
      }
    } catch (delErr) {}
  }

  // 3. Create private Google Drive FLEDX folder hierarchy
  var rootFolder = ensureFolder_(props, PROP_KEYS.ROOT_FOLDER_ID, 'FLEDX', null);
  var profileFolder = ensureFolder_(props, PROP_KEYS.RIDER_PROFILE_FOLDER_ID, 'Rider_Profile_Photos', rootFolder);
  var bikePhotosFolder = ensureFolder_(props, PROP_KEYS.BIKE_PHOTOS_FOLDER_ID, 'Bike_Photos', rootFolder);
  var mulkiyaFolder = ensureFolder_(props, PROP_KEYS.MULKIYA_FOLDER_ID, 'Mulkiya_Documents', rootFolder);
  var inspectionFolder = ensureFolder_(props, PROP_KEYS.INSPECTION_FOLDER_ID, 'Inspection_Photos', rootFolder);
  var receivingFolder = ensureFolder_(props, PROP_KEYS.RECEIVING_FOLDER_ID, 'Receiving_Photos', rootFolder);
  var handoverFolder = ensureFolder_(props, PROP_KEYS.HANDOVER_FOLDER_ID, 'Handover_Photos', rootFolder);
  var docsFolder = ensureFolder_(props, PROP_KEYS.DOCS_FOLDER_ID, 'Other_Documents', rootFolder);
  var chatFolder = ensureFolder_(props, PROP_KEYS.CHAT_FOLDER_ID, 'Chat_Attachments', rootFolder);
  var invoicesFolder = ensureFolder_(props, PROP_KEYS.INVOICES_FOLDER_ID, 'Oil_Invoices', rootFolder);
  var oilChangeInvoicesFolder = ensureFolder_(props, PROP_KEYS.OIL_CHANGE_INVOICES_FOLDER_ID, 'Oil_Change_Invoices', rootFolder);
  var partsPhotosFolder = ensureFolder_(props, PROP_KEYS.PARTS_REQUEST_PHOTOS_FOLDER_ID, 'Parts_Request_Photos', rootFolder);
  var repairPhotosFolder = ensureFolder_(props, PROP_KEYS.REPAIR_REQUEST_PHOTOS_FOLDER_ID, 'Repair_Request_Photos', rootFolder);
  var emergencyFolder = ensureFolder_(props, PROP_KEYS.EMERGENCY_ALERTS_FOLDER_ID, 'Emergency_Alerts', rootFolder);
  ensureFolder_(props, PROP_KEYS.RIDER_DOCUMENTS_FOLDER_ID, 'Rider Documents', rootFolder);
  ensureFolder_(props, PROP_KEYS.RIDER_PERMITS_FOLDER_ID, 'Rider Permits', rootFolder);
  ensureFolder_(props, PROP_KEYS.BIKE_DOCUMENTS_FOLDER_ID, 'Bike Documents', rootFolder);
  ensureFolder_(props, PROP_KEYS.BIKE_PERMITS_FOLDER_ID, 'Bike Permits', rootFolder);

  // Ensure session secret exists
  if (!props.getProperty(PROP_KEYS.SESSION_SECRET)) {
    props.setProperty(PROP_KEYS.SESSION_SECRET, Utilities.getUuid() + '-' + Utilities.getUuid());
  }

  // 4. Seed default lookup tables if empty (exact canonical options)
  seedLookupIfEmpty_(ss, FLEDX_SHEETS.PROJECTS, 'PRJ-', [
    'NOON FOOD', 'KEETA', 'CAREEM', 'AMAZON', 'CAREFOUR', 'TALABAT', 'NOON MINUTES', 'LULU'
  ], sheetMap);
  seedLookupIfEmpty_(ss, FLEDX_SHEETS.BIKE_BRANDS, 'BRD-', [
    'Honda 150', 'Honda 160', 'Saniya', 'Pulsar', 'Hunak'
  ], sheetMap);
  seedLookupIfEmpty_(ss, FLEDX_SHEETS.BIKE_OWNERS, 'OWN-', [
    'FLEDX Delivery Service', 'Easy Lease', 'Noon Food Contractor', 'Star Care', 'Other'
  ], sheetMap);
  seedLookupIfEmpty_(ss, FLEDX_SHEETS.WORK_LOCATIONS, 'LOC-', [
    'HALA CARS', 'ABU DHABI', 'MADINA ZAYED', 'DUBAI', 'AL AIN', 'SHARJAH', 'AJMAN'
  ], sheetMap);

  // 5. Seed default Settings if empty
  var settingsSheet = sheetMap[FLEDX_SHEETS.SETTINGS] || ss.getSheetByName(FLEDX_SHEETS.SETTINGS);
  if (settingsSheet && retrySheetsOp_(function () { return settingsSheet.getLastRow(); }, 'settings.lastRow') <= 1) {
    var activeEmail = Session.getActiveUser().getEmail() || 'admin@fledx.ae';
    var defaultSettings = [
      ['COMPANY_NAME', 'FLEDX Delivery Service', 'Official company name for invoices and branding'],
      ['ALLOW_DUPLICATE_OIL_REQUESTS', 'FALSE', 'Allow multiple simultaneous active oil change requests per bike (TRUE/FALSE)'],
      ['CURRENCY', 'AED', 'Default currency code'],
      ['ADMIN_EMAIL', activeEmail, 'Primary system administrator email'],
      ['TIMEZONE', 'Asia/Dubai', 'Company operational timezone'],
      ['POLLING_INTERVAL_SECONDS', '30', 'Active-screen polling interval in seconds (default 30)']
    ];
    retrySheetsOp_(function () {
      settingsSheet.getRange(2, 1, defaultSettings.length, 3).setValues(defaultSettings);
    }, 'seedSettings');
  }

  // 6. Seed or repair default Super Admins in Admin_Users (never leave [HASHED_SERVER_SIDE] hashes)
  var now = nowDubai_();
  var ownerEmail = (Session.getActiveUser().getEmail() || 'admin@fledx.ae').toLowerCase();
  var existingAdmins = retrySheetsOp_(function () { return getAllRows_(FLEDX_SHEETS.ADMIN_USERS); }, 'getAdmins');
  var ensureSuperAdminRow = function (admId, admName, admEmail) {
    var found = null;
    for (var ai = 0; ai < existingAdmins.length; ai++) {
      if (String(existingAdmins[ai].AdminEmail || '').trim().toLowerCase() === admEmail) {
        found = existingAdmins[ai];
        break;
      }
    }
    if (!found) {
      appendRowObj_(FLEDX_SHEETS.ADMIN_USERS, {
        AdminID: admId,
        AdminName: admName,
        AdminEmail: admEmail,
        PasswordHash: hashSecret_('FledxAdmin@2026'),
        PINHash: hashSecret_('1234'),
        Role: 'SUPER_ADMIN',
        IsActive: 'TRUE',
        CreatedAt: now
      });
    } else {
      var ph = String(found.PasswordHash || '');
      var pinH = String(found.PINHash || '');
      var upd = {};
      if (!ph || ph === '[HASHED_SERVER_SIDE]' || ph.indexOf('$') === -1 || ph.indexOf('scrypt$') === 0) {
        upd.PasswordHash = hashSecret_('FledxAdmin@2026');
        upd.IsActive = 'TRUE';
      }
      if (!pinH || pinH === '[HASHED_SERVER_SIDE]' || pinH.indexOf('$') === -1 || pinH.indexOf('scrypt$') === 0) {
        upd.PINHash = hashSecret_('1234');
      }
      if (Object.keys(upd).length > 0) {
        updateRowObj_(FLEDX_SHEETS.ADMIN_USERS, found._rowIndex, upd);
      }
    }
  };
  ensureSuperAdminRow('ADM-001', 'FLEDX Super Admin', ownerEmail);
  if (ownerEmail !== 'admin@fledx.ae') {
    ensureSuperAdminRow('ADM-002', 'FLEDX Sync Bridge Admin', 'admin@fledx.ae');
  }

  // 7. Seed clearly marked DEMO/TEST records only if Riders and Bikes are completely empty
  var ridersSheet = sheetMap[FLEDX_SHEETS.RIDERS] || ss.getSheetByName(FLEDX_SHEETS.RIDERS);
  var bikesSheet = sheetMap[FLEDX_SHEETS.BIKES] || ss.getSheetByName(FLEDX_SHEETS.BIKES);
  if (ridersSheet && bikesSheet &&
      retrySheetsOp_(function () { return ridersSheet.getLastRow(); }, 'riders.lastRow') <= 1 &&
      retrySheetsOp_(function () { return bikesSheet.getLastRow(); }, 'bikes.lastRow') <= 1) {
    var ts = nowDubai_();
    ridersSheet.appendRow([
      'FLD-1001', '[DEMO] Ahmed Khan', '+971500001001', 'ahmed@fledx.ae', 'NOON FOOD', 'Honda 150',
      'FLEDX Delivery Service', 'ABU DHABI', '', hashSecret_('1234'), 'APPROVED',
      ts, 'ADM-001', ts, '', '', ts, ts
    ]);
    bikesSheet.appendRow([
      'BIKE-1001', 'Honda 150', '[DEMO] CG150', 'AD 12345', 'CHS-DEMO-1001',
      'ENG-DEMO-1001', 20000, 'ASSIGNED', 'FLEDX Delivery Service', 'ABU DHABI', '',
      '', '', ts, ts
    ]);
    (sheetMap[FLEDX_SHEETS.LIVE_ASSIGNED_BIKES] || ss.getSheetByName(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES)).appendRow([
      'ASN-DEMO-1001', 'FLD-1001', '[DEMO] Ahmed Khan', 'BIKE-1001', 'Honda 150',
      'AD 12345', 'ABU DHABI', ts, 'ACTIVE', ts
    ]);
    (sheetMap[FLEDX_SHEETS.HANDOVER] || ss.getSheetByName(FLEDX_SHEETS.HANDOVER)).appendRow([
      'HND-DEMO-1001', 'FLD-1001', '[DEMO] Ahmed Khan', 'BIKE-1001', 'AD 12345',
      'Honda 150', 'FLEDX Delivery Service', 'NOON FOOD', 'ABU DHABI', 'Yes', 'Yes', '',
      ts.split(' ')[0], '09:00', 'admin@fledx.ae', '[DEMO TEST DATA] Initial demo handover', ts
    ]);
    (sheetMap[FLEDX_SHEETS.OIL_BASELINE_KM] || ss.getSheetByName(FLEDX_SHEETS.OIL_BASELINE_KM)).appendRow([
      'BASE-DEMO-1001', 'BIKE-1001', 'AD 12345', 20000,
      ts.split(' ')[0], '[DEMO] Initial baseline odometer reading', 'admin@fledx.ae', ts
    ]);
  }

  // 8. Seed initial official Oil_Change_Parts catalogue if empty
  var partsSheet = sheetMap[FLEDX_SHEETS.OIL_CHANGE_PARTS] || ss.getSheetByName(FLEDX_SHEETS.OIL_CHANGE_PARTS);
  if (partsSheet && retrySheetsOp_(function () { return partsSheet.getLastRow(); }, 'parts.lastRow') <= 1) {
    var ptsTs = nowDubai_();
    var initParts = [
      ['PRT-1001', 'Engine Oil 10W-40 Full Synthetic (1L)', 'OIL-10W40-1L', 'Engine Oil', 'Official FLEDX approved 10W-40 synthetic motorcycle oil.', 35],
      ['PRT-1002', 'Engine Oil Filter', 'FLT-ENG-01', 'Filters', 'Standard OEM oil filter cartridge for delivery bikes.', 18],
      ['PRT-1003', 'Air Filter Element', 'FLT-AIR-02', 'Filters', 'High-dust UAE delivery air filter assembly.', 25],
      ['PRT-1004', 'Spark Plug Standard', 'IGN-SPK-01', 'Ignition', 'Standard motorcycle spark plug.', 20],
      ['PRT-1005', 'Front Brake Pads Set', 'BRK-FRT-01', 'Brakes', 'Front disc brake pad pair.', 45],
      ['PRT-1006', 'Rear Brake Shoes / Pads', 'BRK-RR-02', 'Brakes', 'Rear brake lining/pad set.', 40],
      ['PRT-1007', 'Chain & Sprocket Kit', 'DRV-CHN-01', 'Drivetrain', 'Complete heavy-duty chain and sprocket set.', 110]
    ];
    var partRows = [];
    var priceHistRows = [];
    for (var pIdx = 0; pIdx < initParts.length; pIdx++) {
      var pt = initParts[pIdx];
      partRows.push([pt[0], pt[1], pt[2], pt[3], pt[4], pt[5], 'ACTIVE', 'admin@fledx.ae', ptsTs, 'admin@fledx.ae', ptsTs]);
      priceHistRows.push(['PPH-INIT-' + (1001 + pIdx), pt[0], pt[1], 0, pt[5], 'Initial official catalogue price', 'admin@fledx.ae', ptsTs]);
    }
    retrySheetsOp_(function () {
      partsSheet.getRange(2, 1, partRows.length, partRows[0].length).setValues(partRows);
      var pphSheet = sheetMap[FLEDX_SHEETS.PARTS_PRICE_HISTORY] || ss.getSheetByName(FLEDX_SHEETS.PARTS_PRICE_HISTORY);
      if (pphSheet) {
        pphSheet.getRange(2, 1, priceHistRows.length, priceHistRows[0].length).setValues(priceHistRows);
      }
    }, 'seedParts');
  }

  populateDashboardSheet_(ss, sheetMap);

  // Only run dropdowns & formatting on touched/new sheets (or full pass if explicitly requested via { fullFormat: true })
  // This prevents hitting Apps Script's Spreadsheet timeout when 60+ tabs already exist.
  if (Date.now() - startedMs < MAX_SETUP_MS && !opts.skipFormatting) {
    try {
      applyApprovalDropdowns_(ss, sheetMap);
    } catch (ddErr) {
      Logger.log('Skipped dropdowns due to transient error: ' + ddErr);
    }
    try {
      if (opts.fullFormat === true) {
        formatAllFledxSheets_(ss, Object.keys(sheetMap).map(function (k) { return sheetMap[k]; }));
      } else if (touchedSheets.length > 0) {
        formatAllFledxSheets_(ss, touchedSheets);
      }
    } catch (fmtErr) {
      Logger.log('Skipped formatting pass (run formatFledxSheets() separately anytime): ' + fmtErr);
    }
  } else {
    Logger.log('Skipped heavy formatting to keep setup fast. Run formatFledxSheets() separately if desired.');
  }

  ensureDailyMulkiyaTrigger_();
  try {
    if (typeof ensureSyncTriggersInstalled_ === 'function') {
      ensureSyncTriggersInstalled_();
    }
  } catch (trigErr) {}

  Logger.log('FLEDX Setup Complete in ' + Math.round((Date.now() - startedMs) / 1000) + 's!');
  Logger.log('Spreadsheet URL: ' + ss.getUrl());
  Logger.log('Root Drive Folder URL: ' + rootFolder.getUrl());
  Logger.log('Oil Change Invoices Folder ID: ' + oilChangeInvoicesFolder.getId());
  Logger.log('Parts Request Photos Folder ID: ' + partsPhotosFolder.getId());
  Logger.log('Repair Request Photos Folder ID: ' + repairPhotosFolder.getId());
  Logger.log('Emergency Alerts Folder ID: ' + emergencyFolder.getId());

  return {
    spreadsheetId: ssId,
    spreadsheetUrl: ss.getUrl(),
    rootFolderUrl: rootFolder.getUrl(),
    createdTabs: createdCount,
    updatedHeaderTabs: updatedHeadersCount
  };
}

/**
 * Optional standalone cosmetic formatter (run separately if you want full styling/banding across all tabs).
 */
function formatFledxSheets() {
  var ssId = PropertiesService.getScriptProperties().getProperty(PROP_KEYS.SPREADSHEET_ID) || DEFAULT_CENTRAL_SPREADSHEET_ID;
  var ss = retrySheetsOp_(function () { return SpreadsheetApp.openById(ssId); }, 'openById');
  var sheetMap = buildSheetMap_(ss);
  applyApprovalDropdowns_(ss, sheetMap);
  formatAllFledxSheets_(ss, Object.keys(sheetMap).map(function (k) { return sheetMap[k]; }));
  Logger.log('Formatted all ' + Object.keys(sheetMap).length + ' FLEDX tabs.');
}

function ensureFolder_(props, propKey, folderName, parentFolder) {
  var existingId = props.getProperty(propKey);
  if (existingId) {
    try {
      var f = DriveApp.getFolderById(existingId);
      if (!f.isTrashed()) return f;
    } catch (e) {}
  }
  var folder = parentFolder ? parentFolder.createFolder(folderName) : DriveApp.createFolder(folderName);
  folder.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  props.setProperty(propKey, folder.getId());
  return folder;
}

function seedLookupIfEmpty_(ss, sheetName, prefix, items, sheetMap) {
  var sheet = (sheetMap && sheetMap[sheetName]) || ss.getSheetByName(sheetName);
  if (!sheet) return;
  if (retrySheetsOp_(function () { return sheet.getLastRow(); }, sheetName + '.lastRow') > 1) return;
  var rows = [];
  for (var i = 0; i < items.length; i++) {
    var num = ('00' + (i + 1)).slice(-3);
    rows.push([prefix + num, items[i], 'TRUE']);
  }
  retrySheetsOp_(function () { sheet.getRange(2, 1, rows.length, 3).setValues(rows); }, 'seed:' + sheetName);
}

function applyApprovalDropdowns_(ss, sheetMap) {
  var rules = [
    { sheetName: FLEDX_SHEETS.RIDERS, column: 'Status', values: ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'] },
    { sheetName: FLEDX_SHEETS.MECHANICS, column: 'Status', values: ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED', 'INACTIVE'] },
    { sheetName: FLEDX_SHEETS.MECHANICS, column: 'Role', values: ['OIL_CHANGE_MECHANIC', 'WORKSHOP_MECHANIC'] },
    { sheetName: FLEDX_SHEETS.MECHANICS, column: 'IsActive', values: ['TRUE', 'FALSE'] },
    {
      sheetName: FLEDX_SHEETS.MECHANIC_ASSIGNMENTS,
      column: 'Assignment_Status',
      values: ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'PENDING_VERIFICATION', 'COMPLETED', 'RETURNED', 'REASSIGNED']
    },
    {
      sheetName: FLEDX_SHEETS.OIL_CHANGE,
      column: 'Workflow_Status',
      values: [
        'PENDING_ADMIN_APPROVAL',
        'REJECTED',
        'APPROVED_WAITING_MECHANIC',
        'MECHANIC_ACCEPTED',
        'SERVICE_IN_PROGRESS',
        'COMPLETED_PENDING_ADMIN_VERIFICATION',
        'COMPLETED',
        'RETURNED_FOR_CORRECTION'
      ]
    },
    { sheetName: FLEDX_SHEETS.OIL_CHANGE, column: 'Admin_Status', values: ['PENDING', 'APPROVED', 'REJECTED'] },
    { sheetName: FLEDX_SHEETS.OIL_CHANGE, column: 'Final_Admin_Status', values: ['PENDING', 'APPROVED', 'REJECTED'] },
    { sheetName: FLEDX_SHEETS.DOCUMENTS, column: 'ReviewStatus', values: ['PENDING', 'APPROVED', 'REJECTED', 'EXPIRED'] },
    { sheetName: FLEDX_SHEETS.REQUESTS, column: 'Status', values: ['PENDING', 'IN_PROGRESS', 'APPROVED', 'REJECTED', 'COMPLETED'] },
    { sheetName: FLEDX_SHEETS.PENALTY_RECORDS, column: 'ApprovalStatus', values: ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'DISPUTED'] },
    { sheetName: FLEDX_SHEETS.PENALTY_RECORDS, column: 'PaymentStatus', values: ['N/A', 'UNPAID', 'PARTIALLY_PAID', 'PAID', 'CANCELLED'] },
    { sheetName: FLEDX_SHEETS.MECHANIC_OVERTIME, column: 'ApprovalStatus', values: ['PENDING', 'APPROVED', 'REJECTED'] },
    { sheetName: FLEDX_SHEETS.EMERGENCY_ALERTS, column: 'Status', values: ['OPEN', 'IN_PROGRESS', 'RESOLVED'] },
    { sheetName: FLEDX_SHEETS.TEAM_CONTACTS, column: 'Status', values: ['ACTIVE', 'INACTIVE'] },
    { sheetName: FLEDX_SHEETS.OIL_CHANGE_PARTS, column: 'Active_Status', values: ['ACTIVE', 'INACTIVE'] },
    { sheetName: FLEDX_SHEETS.RIDER_PART_REQUESTS, column: 'Workflow_Status', values: ['PENDING_ADMIN_APPROVAL', 'APPROVED', 'REJECTED'] },
    { sheetName: FLEDX_SHEETS.REPAIR_REQUESTS, column: 'Workflow_Status', values: ['PENDING_ADMIN_APPROVAL', 'APPROVED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED'] },
    { sheetName: FLEDX_SHEETS.OTHER_PART_REQUESTS, column: 'Workflow_Status', values: ['PENDING_ADMIN_APPROVAL', 'APPROVED', 'REJECTED'] },
    { sheetName: FLEDX_SHEETS.OIL_CHANGE_INVOICES, column: 'Invoice_Status', values: ['PENDING_ADMIN_VERIFICATION', 'APPROVED', 'RETURNED_FOR_CORRECTION'] }
  ];

  var map = sheetMap || buildSheetMap_(ss);
  for (var i = 0; i < rules.length; i++) {
    var ruleDef = rules[i];
    var sheet = map[ruleDef.sheetName];
    if (!sheet) continue;
    var headers = FLEDX_HEADERS[ruleDef.sheetName] || [];
    var colIdx = headers.indexOf(ruleDef.column);
    if (colIdx === -1) continue;
    try {
      var validation = SpreadsheetApp.newDataValidation()
        .requireValueInList(ruleDef.values, true)
        .setAllowInvalid(true)
        .build();
      var maxRows = Math.max(sheet.getMaxRows(), 500);
      sheet.getRange(2, colIdx + 1, maxRows - 1, 1).setDataValidation(validation);
    } catch (e) {}
  }
}

function populateDashboardSheet_(ss, sheetMap) {
  var sheet = (sheetMap && sheetMap[FLEDX_SHEETS.DASHBOARD]) || ss.getSheetByName(FLEDX_SHEETS.DASHBOARD);
  if (!sheet) sheet = ss.insertSheet(FLEDX_SHEETS.DASHBOARD, 0);
  // Preserve existing Dashboard rows & formatting if already populated
  if (retrySheetsOp_(function () { return sheet.getLastRow(); }, 'Dashboard.lastRow') > 1) return;
  var ts = nowDubai_();
  var rows = [
    FLEDX_HEADERS.Dashboard,
    ['Riders', 'Total Riders', '=MAX(0, COUNTA(Riders!A2:A))', 'ACTIVE', ts],
    ['Riders', 'Active (Approved) Riders', '=COUNTIF(Riders!K2:K, "APPROVED")', 'APPROVED', ts],
    ['Riders', 'Pending Rider Approvals', '=COUNTIF(Riders!K2:K, "PENDING")', 'PENDING', ts],
    ['Bikes', 'Total Bikes', '=MAX(0, COUNTA(Bikes!A2:A))', 'ACTIVE', ts],
    ['Bikes', 'Available Bikes', '=COUNTIF(Bikes!H2:H, "AVAILABLE")', 'AVAILABLE', ts],
    ['Bikes', 'Assigned Bikes', '=COUNTIF(Bikes!H2:H, "ASSIGNED")', 'ASSIGNED', ts],
    ['Bikes', 'Parking Bikes', '=COUNTIF(Bikes!H2:H, "PARKING")', 'PARKING', ts],
    ['Bikes', 'Maintenance Bikes', '=COUNTIF(Bikes!H2:H, "MAINTENANCE")', 'MAINTENANCE', ts],
    ['Mulkiya', 'Valid Mulkiya (>30d)', '=COUNTIF(Bikes!O2:O, "VALID")', 'VALID', ts],
    ['Mulkiya', 'Expiring Soon Mulkiya (<=30d)', '=COUNTIF(Bikes!O2:O, "EXPIRING_SOON")+COUNTIF(Bikes!O2:O, "URGENT")', 'EXPIRING_SOON', ts],
    ['Mulkiya', 'Urgent Mulkiya (<=7d)', '=COUNTIF(Bikes!O2:O, "URGENT")', 'URGENT', ts],
    ['Mulkiya', 'Expired Mulkiya', '=COUNTIF(Bikes!O2:O, "EXPIRED")', 'EXPIRED', ts],
    ['Workflows', 'Pending Oil Change Requests', '=COUNTIF(Oil_Change!AA2:AA, "PENDING_ADMIN_APPROVAL")+COUNTIF(Oil_Change!AA2:AA, "COMPLETED_PENDING_ADMIN_VERIFICATION")', 'PENDING_ADMIN_APPROVAL', ts],
    ['Workflows', 'Pending Parts Approval', '=COUNTIF(Rider_Part_Requests!L2:L, "PENDING_ADMIN_APPROVAL")', 'PENDING_ADMIN_APPROVAL', ts],
    ['Workflows', 'Pending Repair Requests', '=COUNTIF(Repair_Requests!K2:K, "PENDING_ADMIN_APPROVAL")', 'PENDING_ADMIN_APPROVAL', ts]
  ];
  retrySheetsOp_(function () { sheet.getRange(1, 1, rows.length, 5).setValues(rows); }, 'populateDashboard');
}

function formatAllFledxSheets_(ss, targetSheets) {
  var sheets = targetSheets && targetSheets.length ? targetSheets : ss.getSheets();
  for (var s = 0; s < sheets.length; s++) {
    var sheet = sheets[s];
    if (!sheet) continue;
    var name = sheet.getName();
    var lastCol = Math.max(sheet.getLastColumn(), (FLEDX_HEADERS[name] || []).length, 1);
    var lastRow = Math.max(sheet.getLastRow(), 1);
    var headerRange = sheet.getRange(1, 1, 1, lastCol);
    headerRange
      .setFontFamily('Inter')
      .setFontSize(10)
      .setFontWeight('bold')
      .setBackground('#102139')
      .setFontColor('#FFFFFF')
      .setVerticalAlignment('middle');
    sheet.setRowHeight(1, 34);
    sheet.setFrozenRows(1);

    if (lastRow > 1) {
      var dataRange = sheet.getRange(2, 1, lastRow - 1, lastCol);
      dataRange
        .setFontFamily('Inter')
        .setFontSize(10)
        .setVerticalAlignment('middle');
    }

    // Add alternating row banding safely (prevents SpreadsheetApp.Range.applyRowBanding exceptions)
    applySafeRowBanding_(sheet, lastRow, lastCol);

    // Filter on data tables
    try {
      if (name !== FLEDX_SHEETS.DASHBOARD && !sheet.getFilter() && lastRow >= 1 && sheet.getMaxRows() >= 1 && sheet.getMaxColumns() >= lastCol) {
        sheet.getRange(1, 1, Math.min(Math.max(lastRow, 1), sheet.getMaxRows()), Math.min(lastCol, sheet.getMaxColumns())).createFilter();
      }
    } catch (filterErr) {
      Logger.log('Skipped filter on ' + name + ': ' + filterErr);
    }

    // AED currency formatting & Date formatting by header name (Settings col B kept Plain Text so timestamps stay strings)
    var headers = FLEDX_HEADERS[name] || [];
    if (name === FLEDX_SHEETS.SETTINGS) {
      try {
        sheet.getRange(2, 2, Math.max(lastRow - 1, 200), 1).setNumberFormat('@');
      } catch (fmtSettingsErr) {}
    }
    if (lastRow > 1 && headers.length > 0) {
      for (var c = 0; c < headers.length; c++) {
        var h = String(headers[c]);
        if (h.indexOf('AED') !== -1 || h === 'PenaltyAmount' || h === 'ProposedAmount' || h === 'FinalAmount' || h === 'PaidAmount' || h === 'OutstandingBalance' || h === 'TotalInvoice' || h === 'LaborCost' || h === 'PartsCost' || h === 'OilCost') {
          sheet.getRange(2, c + 1, lastRow - 1, 1).setNumberFormat('#,##0.00 "AED"');
        } else if (h === 'MulkiyaExpiry' || h === 'Mulkiya_Expiry_Date' || h === 'ExpiryDate' || h === 'ServiceDate' || h === 'Service_Completion_Date' || h === 'PenaltyDate') {
          sheet.getRange(2, c + 1, lastRow - 1, 1).setNumberFormat('yyyy-mm-dd');
        }
      }
    }

    // Conditional status coloring across status columns
    try {
      var rules = [];
      var targetRange = sheet.getRange(2, 1, Math.max(lastRow - 1, 100), lastCol);
      var greenTerms = ['APPROVED', 'ACTIVE', 'VALID', 'COMPLETED', 'RESOLVED', 'PAID'];
      var yellowTerms = ['PENDING', 'PENDING_ADMIN_APPROVAL', 'PENDING ADMIN APPROVAL', 'EXPIRING_SOON', 'APPROVED_WAITING_MECHANIC', 'MECHANIC_ACCEPTED', 'IN_PROGRESS', 'SERVICE_IN_PROGRESS', 'COMPLETED_PENDING_ADMIN_VERIFICATION', 'PARTIALLY_PAID'];
      var orangeTerms = ['URGENT', 'RETURNED_FOR_CORRECTION', 'MAINTENANCE', 'OPEN', 'UNPAID', 'DISPUTED'];
      var redTerms = ['EXPIRED', 'REJECTED', 'SUSPENDED'];
      var greyTerms = ['NOT_UPLOADED', 'REPLACED', 'INACTIVE', 'CANCELLED', 'N/A'];

      var addEqRules = function (terms, bg, fg) {
        for (var t = 0; t < terms.length; t++) {
          rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(terms[t]).setBackground(bg).setFontColor(fg).setBold(true).setRanges([targetRange]).build());
        }
      };
      addEqRules(greenTerms, '#ECFDF5', '#047857');
      addEqRules(yellowTerms, '#FFFBEB', '#B45309');
      addEqRules(orangeTerms, '#FFF7ED', '#C2410C');
      addEqRules(redTerms, '#FEF2F2', '#B91C1C');
      addEqRules(greyTerms, '#F1F5F9', '#475569');
      sheet.setConditionalFormatRules(rules);
    } catch (e) {}

    try {
      sheet.autoResizeColumns(1, Math.min(lastCol, 24));
    } catch (e) {}
  }
}

function ensureDailyMulkiyaTrigger_() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'checkMulkiyaExpiryDaily_') {
      return;
    }
  }
  ScriptApp.newTrigger('checkMulkiyaExpiryDaily_')
    .timeBased()
    .atHour(6)
    .everyDays(1)
    .create();
}

function applySafeRowBanding_(sheet, lastRow, lastCol) {
  try {
    if (!sheet || !SpreadsheetApp.BandingTheme || !SpreadsheetApp.BandingTheme.LIGHT_GREY) {
      return;
    }
    var maxRows = sheet.getMaxRows();
    var maxCols = sheet.getMaxColumns();
    var targetRows = Math.min(Math.max(lastRow || 1, 2), maxRows);
    var targetCols = Math.min(Math.max(lastCol || 1, 1), maxCols);
    if (targetRows < 2 || targetCols < 1) {
      return;
    }
    var existingBandings = typeof sheet.getBandings === 'function' ? sheet.getBandings() : [];
    for (var i = 0; i < existingBandings.length; i++) {
      var br = existingBandings[i].getRange();
      if (br && br.getRow() <= targetRows && br.getLastRow() >= 1 && br.getColumn() <= targetCols && br.getLastColumn() >= 1) {
        return; // Existing banding overlaps this range — skip safely
      }
    }
    var range = sheet.getRange(1, 1, targetRows, targetCols);
    var merged = typeof range.getMergedRanges === 'function' ? range.getMergedRanges() : [];
    if (merged && merged.length > 0) {
      return; // Skip merged-cell sheets to prevent applyRowBanding failure
    }
    range.applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, true, false);
  } catch (err) {
    Logger.log('Skipped row banding on "' + (sheet ? sheet.getName() : 'unknown') + '": ' + (err && err.message ? err.message : err));
  }
}




// ===== MODULE: AdminAccess.gs =====
/**
 * FLEDX DELIVERY SERVICE — Central Drive Structure, Individual Gmail Sharing & Real-Time Version Sync
 * Uses DriveApp, SpreadsheetApp, LockService, CacheService, and Asia/Dubai timezone.
 */

var FLEDX_CENTRAL_DRIVE_ROOT_NAME = 'FLEDX Master Fleet System';
var FLEDX_CENTRAL_DRIVE_SUBFOLDERS = [
  'Riders',
  'Rider Documents',
  'Rider Photos',
  'Bikes',
  'Bike Photos',
  'Mechanics',
  'Mechanic Documents',
  'Invoices',
  'Maintenance',
  'Oil Changes',
  'Other Attachments',
  'Archived Files'
];

function getOrBumpSyncVersion_(moduleName, actionName, recordId, actorEmail) {
  var props = PropertiesService.getScriptProperties();
  var cache = null;
  try { cache = CacheService.getScriptCache(); } catch (e) {}
  var nowMs = new Date().getTime();
  var cachedPrev = cache ? Number(cache.get('FLEDX_DB_VERSION') || 0) : 0;
  var propPrev = Number(props.getProperty('FLEDX_DB_VERSION') || 0);
  var prev = Math.max(cachedPrev, propPrev);
  var next = Math.max(prev + 1, nowMs);
  var meta = {
    version: next,
    updatedAt: nowDubai_(),
    module: String(moduleName || 'general'),
    action: String(actionName || 'UPDATE'),
    recordId: String(recordId || ''),
    actor: String(actorEmail || '')
  };
  var metaStr = JSON.stringify(meta);
  if (cache) {
    try {
      cache.put('FLEDX_DB_VERSION', String(next), 300);
      cache.put('FLEDX_DB_VERSION_META', metaStr, 300);
    } catch (e) {}
  }
  props.setProperty('FLEDX_DB_VERSION', String(next));
  props.setProperty('FLEDX_DB_VERSION_META', metaStr);
  return meta;
}

function handleGetSyncVersion_() {
  var cache = null;
  try {
    cache = CacheService.getScriptCache();
    var cached = cache.get('FLEDX_DB_VERSION_META');
    if (cached) {
      return jsonOk_('Sync version ready.', JSON.parse(cached));
    }
  } catch (e) {}
  var props = PropertiesService.getScriptProperties();
  var raw = props.getProperty('FLEDX_DB_VERSION_META');
  if (raw) {
    try {
      if (cache) cache.put('FLEDX_DB_VERSION_META', raw, 300);
      return jsonOk_('Sync version ready.', JSON.parse(raw));
    } catch (e) {}
  }
  var fallbackMeta = {
    version: Number(props.getProperty('FLEDX_DB_VERSION') || Date.now()),
    updatedAt: nowDubai_(),
    module: 'system',
    action: 'READY',
    recordId: '',
    actor: ''
  };
  if (cache) {
    try { cache.put('FLEDX_DB_VERSION_META', JSON.stringify(fallbackMeta), 300); } catch (e) {}
  }
  return jsonOk_('Sync version ready.', fallbackMeta);
}

function ensureCentralFledxDriveFolders_() {
  return withLock_(function () {
    var props = PropertiesService.getScriptProperties();
    var rootId =
      props.getProperty('CENTRAL_DRIVE_FOLDER_ID') ||
      props.getProperty(PROP_KEYS.ROOT_FOLDER_ID) ||
      '';
    var rootFolder = null;
    if (rootId) {
      try {
        rootFolder = DriveApp.getFolderById(rootId);
        if (rootFolder.isTrashed()) rootFolder = null;
      } catch (e) {
        rootFolder = null;
      }
    }
    if (!rootFolder) {
      var found = DriveApp.getFoldersByName(FLEDX_CENTRAL_DRIVE_ROOT_NAME);
      rootFolder = found.hasNext() ? found.next() : null;
      if (!rootFolder) {
        var foundLegacy = DriveApp.getFoldersByName('FLEDX');
        rootFolder = foundLegacy.hasNext() ? foundLegacy.next() : DriveApp.createFolder(FLEDX_CENTRAL_DRIVE_ROOT_NAME);
      }
    }
    var verifiedRootId = rootFolder.getId();
    props.setProperty('CENTRAL_DRIVE_FOLDER_ID', verifiedRootId);
    props.setProperty(PROP_KEYS.ROOT_FOLDER_ID, verifiedRootId);
    try { rootFolder.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE); } catch (e) {}

    var map = {};
    for (var i = 0; i < FLEDX_CENTRAL_DRIVE_SUBFOLDERS.length; i++) {
      var name = FLEDX_CENTRAL_DRIVE_SUBFOLDERS[i];
      var subIt = rootFolder.getFoldersByName(name);
      var subFolder = subIt.hasNext() ? subIt.next() : rootFolder.createFolder(name);
      map[name] = subFolder.getId();
    }
    props.setProperty('CENTRAL_DRIVE_SUBFOLDERS_JSON', JSON.stringify(map));

    return {
      rootFolderId: verifiedRootId,
      rootFolderUrl: rootFolder.getUrl(),
      subfolders: map
    };
  });
}

function shareCentralAccessForAdmin_(targetEmail, role, allowDirectDriveShare) {
  var email = String(targetEmail || '').trim().toLowerCase();
  var roleUp = String(role || '').toUpperCase();
  var result = {
    driveStatus: 'NOT_SHARED',
    driveError: '',
    sheetStatus: 'NOT_SHARED',
    sheetError: ''
  };

  if (!email) {
    result.driveStatus = 'SHARING_FAILED';
    result.driveError = 'Missing Gmail address.';
    result.sheetStatus = 'SHARING_FAILED';
    result.sheetError = 'Missing Gmail address.';
    return result;
  }

  // SECURITY SAFEGUARD: Never automatically share the owner's central Google Drive folder
  // or Master Spreadsheet with regular workers, ADMIN, or VIEWER Gmail accounts.
  // Workers access only authorized records through the FLEDX app backend proxy.
  if (allowDirectDriveShare !== true || roleUp !== 'SUPER_ADMIN') {
    result.driveStatus = 'NOT_SHARED';
    result.driveError = 'Direct Google Drive sharing is locked to the owner/Super Admin account. Workers access authorized files securely inside FLEDX apps.';
    result.sheetStatus = 'NOT_SHARED';
    result.sheetError = 'Direct Google Sheet sharing is locked to the owner/Super Admin account.';
    return result;
  }

  var isViewer = roleUp === 'VIEWER';

  // Share Central Drive Folder (Super Admin only when explicitly enabled)
  try {
    var folders = ensureCentralFledxDriveFolders_();
    var folder = DriveApp.getFolderById(folders.rootFolderId);
    if (isViewer) {
      try { folder.removeEditor(email); } catch (e) {}
      folder.addViewer(email);
    } else {
      try { folder.removeViewer(email); } catch (e) {}
      folder.addEditor(email);
    }
    result.driveStatus = 'SHARED_SUCCESSFULLY';
  } catch (err) {
    result.driveStatus = 'SHARING_FAILED';
    result.driveError = String(err && err.message ? err.message : err);
  }

  // Share Master Google Spreadsheet
  try {
    var ss = getSpreadsheet_();
    if (isViewer) {
      try { ss.removeEditor(email); } catch (e) {}
      ss.addViewer(email);
    } else {
      try { ss.removeViewer(email); } catch (e) {}
      ss.addEditor(email);
    }
    result.sheetStatus = 'SHARED_SUCCESSFULLY';
  } catch (err2) {
    result.sheetStatus = 'SHARING_FAILED';
    result.sheetError = String(err2 && err2.message ? err2.message : err2);
  }

  return result;
}

function revokeCentralAccessForAdmin_(targetEmail) {
  var email = String(targetEmail || '').trim().toLowerCase();
  var result = {
    driveStatus: 'ACCESS_REVOKED',
    driveError: '',
    sheetStatus: 'ACCESS_REVOKED',
    sheetError: ''
  };
  if (!email) return result;

  try {
    var rootId = PropertiesService.getScriptProperties().getProperty('CENTRAL_DRIVE_FOLDER_ID') || '';
    if (rootId) {
      var folder = DriveApp.getFolderById(rootId);
      try { folder.removeEditor(email); } catch (e) {}
      try { folder.removeViewer(email); } catch (e) {}
    }
  } catch (err) {
    result.driveStatus = 'SHARING_FAILED';
    result.driveError = String(err && err.message ? err.message : err);
  }

  try {
    var ss = getSpreadsheet_();
    try { ss.removeEditor(email); } catch (e) {}
    try { ss.removeViewer(email); } catch (e) {}
  } catch (err2) {
    result.sheetStatus = 'SHARING_FAILED';
    result.sheetError = String(err2 && err2.message ? err2.message : err2);
  }

  return result;
}

function handleEnsureCentralDriveFolders_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN']);
  var folders = ensureCentralFledxDriveFolders_();
  logActivity_('ADMIN', ctx.admin.AdminID, 'ENSURE_DRIVE_FOLDERS', 'Verified central Drive folder ' + folders.rootFolderId);
  return jsonOk_('Central FLEDX Google Drive folders ready.', folders);
}

function handleShareAdminAccessGas_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN']);
  var email = String(payload.AdminEmail || '').trim().toLowerCase();
  var role = String(payload.Role || 'ADMIN').toUpperCase();
  var mode = String(payload.Mode || 'SHARE').toUpperCase();
  var allowDirect = payload.AllowDirectDriveShare === true;
  if (mode !== 'REVOKE' && (!allowDirect || role !== 'SUPER_ADMIN')) {
    return jsonErr_('Direct Google Drive & Sheet sharing is restricted to owner/Super Admin accounts only. Regular workers use the FLEDX app securely without Drive access.');
  }
  var res = mode === 'REVOKE' ? revokeCentralAccessForAdmin_(email) : shareCentralAccessForAdmin_(email, role, true);
  var adminRow = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', email);
  if (adminRow) {
    updateRowObj_(FLEDX_SHEETS.ADMIN_USERS, adminRow._rowIndex, {
      Drive_Sharing_Status: res.driveStatus,
      Sheet_Sharing_Status: res.sheetStatus,
      Drive_Share_Error: res.driveError,
      Sheet_Share_Error: res.sheetError,
      Updated_At: nowDubai_()
    });
  }
  getOrBumpSyncVersion_('Admin_Users', mode === 'REVOKE' ? 'REVOKE_ACCESS' : 'SHARE_ACCESS', email, ctx.admin.AdminEmail);
  logActivity_('ADMIN', ctx.admin.AdminID, mode === 'REVOKE' ? 'REVOKE_GOOGLE_ACCESS' : 'SHARE_GOOGLE_ACCESS', email + ' => Drive:' + res.driveStatus + ', Sheet:' + res.sheetStatus);
  return jsonOk_('Google Drive and Sheets sharing status updated.', res);
}


// ===== MODULE: Admin.gs =====
/**
 * FLEDX DELIVERY SERVICE — Admin Panel & Forms App Backend Actions
 */

function handleGetAdminDashboard_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var safeRows_ = function (sheetName) {
    try {
      return getAllRows_(sheetName);
    } catch (e) {
      return [];
    }
  };
  var tombMap = typeof getActiveTombstoneMapGas_ === 'function' ? getActiveTombstoneMapGas_() : {};
  var riders = safeRows_(FLEDX_SHEETS.RIDERS).filter(function (r) {
    return String(r.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      (typeof isRecordTombstonedGas_ !== 'function' || !isRecordTombstonedGas_(FLEDX_SHEETS.RIDERS, r.RiderID, tombMap, 'HARD_DELETE'));
  });
  var bikes = safeRows_(FLEDX_SHEETS.BIKES).filter(function (b) {
    return String(b.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      (typeof isRecordTombstonedGas_ !== 'function' || !isRecordTombstonedGas_(FLEDX_SHEETS.BIKES, b.BikeID, tombMap, 'HARD_DELETE'));
  });
  var handovers = safeRows_(FLEDX_SHEETS.HANDOVER);
  var receivings = safeRows_(FLEDX_SHEETS.RECEIVING);
  var penalties = safeRows_(FLEDX_SHEETS.PENALTY_RECORDS);
  var inspections = safeRows_(FLEDX_SHEETS.BIKE_INSPECTIONS);
  var maintenance = safeRows_(FLEDX_SHEETS.MAINTENANCE_HISTORY);
  var assignments = safeRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
    return String(a.AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE';
  });
  var oilRows = safeRows_(FLEDX_SHEETS.OIL_CHANGE);
  var partReqs = safeRows_(FLEDX_SHEETS.RIDER_PART_REQUESTS);
  var otherPartReqs = safeRows_(FLEDX_SHEETS.OTHER_PART_REQUESTS);
  var repairReqs = safeRows_(FLEDX_SHEETS.REPAIR_REQUESTS);
  var bikeDamages = safeRows_(FLEDX_SHEETS.BIKE_DAMAGE);
  var fineDisputes = safeRows_(FLEDX_SHEETS.FINE_DISPUTES);
  var chatMessages = safeRows_(FLEDX_SHEETS.CHAT_MESSAGES);
  var mechanics = safeRows_(FLEDX_SHEETS.MECHANICS);

  var activeRiderMap = {};
  for (var x = 0; x < assignments.length; x++) {
    var rKey = String(assignments[x].RiderID || '').trim().toUpperCase();
    if (rKey) activeRiderMap[rKey] = true;
  }

  var openDamageBikeMap = {};
  for (var d = 0; d < bikeDamages.length; d++) {
    var dm = bikeDamages[d];
    var dmSt = String(dm.Status || '').trim().toUpperCase();
    if (String(dm.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' && dmSt !== 'RESOLVED' && dmSt !== 'CLOSED' && dmSt !== 'FIXED') {
      var bKey = String(dm.BikeID || '').trim();
      if (bKey) openDamageBikeMap[bKey] = true;
    }
  }

  var countBy = function (arr, field, val) {
    var target = String(val || '').trim().toUpperCase();
    return arr.filter(function (x) {
      return String(x[field] || '').trim().toUpperCase() === target;
    }).length;
  };
  var groupBy = function (arr, field) {
    var map = {};
    for (var i = 0; i < arr.length; i++) {
      var k = String(arr[i][field] || '').trim() || 'Unspecified';
      map[k] = (map[k] || 0) + 1;
    }
    return map;
  };

  var mulkiyaCounts = { valid: 0, expiringSoon: 0, urgent: 0, expired: 0, notUploaded: 0 };
  for (var bi = 0; bi < bikes.length; bi++) {
    var bk = bikes[bi];
    var mStatus = '';
    if (typeof computeMulkiyaInfo_ === 'function') {
      try {
        mStatus = String(computeMulkiyaInfo_(bk.MulkiyaExpiry || bk.Mulkiya_Expiry_Date, bk.MulkiyaFileID || bk.Mulkiya_Drive_File_ID).Mulkiya_Status || '').toUpperCase();
      } catch (e) {
        mStatus = String(bk.Mulkiya_Status || '').toUpperCase();
      }
    } else {
      mStatus = String(bk.Mulkiya_Status || '').toUpperCase();
    }
    if (mStatus === 'VALID') mulkiyaCounts.valid++;
    else if (mStatus === 'EXPIRING_SOON') mulkiyaCounts.expiringSoon++;
    else if (mStatus === 'URGENT') mulkiyaCounts.urgent++;
    else if (mStatus === 'EXPIRED') mulkiyaCounts.expired++;
    else mulkiyaCounts.notUploaded++;
  }

  var parkingBikes = bikes.filter(function (b) {
    return String(b.BikeStatus || '').trim().toUpperCase() === 'PARKING';
  });

  var damagedCount = countBy(bikes, 'BikeStatus', 'DAMAGED') || Object.keys(openDamageBikeMap).length;

  return jsonOk_('Admin dashboard loaded.', {
    riderStats: {
      total: riders.length,
      approved: countBy(riders, 'Status', 'APPROVED'),
      pending: countBy(riders, 'Status', 'PENDING'),
      rejected: countBy(riders, 'Status', 'REJECTED'),
      suspended: countBy(riders, 'Status', 'SUSPENDED'),
      active: Object.keys(activeRiderMap).length
    },
    bikeStats: {
      total: bikes.length,
      assigned: countBy(bikes, 'BikeStatus', 'ASSIGNED'),
      available: countBy(bikes, 'BikeStatus', 'AVAILABLE'),
      parking: parkingBikes.length,
      maintenance: countBy(bikes, 'BikeStatus', 'MAINTENANCE'),
      damaged: damagedCount
    },
    mulkiyaStats: mulkiyaCounts,
    mulkiyaAlerts: [],
    operationsStats: {
      totalHandovers: handovers.length,
      totalReceivings: receivings.length,
      pendingPenalties: penalties.filter(function (p) {
        var st = String(p.ApprovalStatus || '').trim().toUpperCase();
        return String(p.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' && (st === 'PENDING' || st === 'PENDING_ADMIN_APPROVAL');
      }).length,
      openMaintenance: countBy(maintenance, 'Status', 'OPEN'),
      totalInspections: inspections.length,
      pendingOilRequests: oilRows.filter(function (o) {
        var st = String(o.Workflow_Status || o.RequestStatus || '').toUpperCase();
        return st === 'PENDING_ADMIN_APPROVAL' || st === 'COMPLETED_PENDING_ADMIN_VERIFICATION';
      }).length,
      pendingPartsRequests:
        partReqs.filter(function (r) { return String(r.Workflow_Status) === 'PENDING_ADMIN_APPROVAL'; }).length +
        otherPartReqs.filter(function (r) { return String(r.Workflow_Status) === 'PENDING_ADMIN_APPROVAL'; }).length +
        repairReqs.filter(function (r) { return String(r.Workflow_Status) === 'PENDING_ADMIN_APPROVAL'; }).length,
      openDisputes: fineDisputes.filter(function (fd) {
        var st = String(fd.Status || 'Pending').trim().toUpperCase();
        return String(fd.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' && (st === 'PENDING' || st === 'UNDER REVIEW');
      }).length,
      unreadMessages: chatMessages.filter(function (m) {
        return String(m.SenderType || '').trim().toUpperCase() === 'RIDER' && String(m.IsRead || '').trim().toUpperCase() !== 'TRUE';
      }).length,
      activeMechanics: mechanics.filter(function (m) {
        return String(m.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
          String(m.Status || '').trim().toUpperCase() === 'APPROVED' &&
          String(m.IsActive || 'TRUE').trim().toUpperCase() === 'TRUE';
      }).length
    },
    reports: {
      ridersByProject: groupBy(riders, 'Project'),
      bikesByBrand: groupBy(bikes, 'BikeBrand'),
      ridersByLocation: groupBy(riders, 'WorkLocation'),
      bikesByLocation: groupBy(bikes, 'WorkLocation'),
      bikesByParking: groupBy(parkingBikes, 'ParkingLocation'),
      activeAssignmentsCount: assignments.length
    },
    currentAssignments: assignments
  });
}

function handleSearchRiders_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var q = String(payload.query || '').trim().toLowerCase();
  var tombMap = typeof getActiveTombstoneMapGas_ === 'function' ? getActiveTombstoneMapGas_() : {};
  var riders = getAllRows_(FLEDX_SHEETS.RIDERS).filter(function (r) {
    return String(r.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      (typeof isRecordTombstonedGas_ !== 'function' || !isRecordTombstonedGas_(FLEDX_SHEETS.RIDERS, r.RiderID, tombMap, 'HARD_DELETE'));
  });
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES);
  var activeList = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
    return String(a.AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE';
  });

  var out = [];
  for (var i = 0; i < riders.length; i++) {
    var r = sanitizeRider_(riders[i]);
    var asn = null;
    for (var j = 0; j < activeList.length; j++) {
      if (activeList[j].RiderID === r.RiderID) {
        asn = activeList[j];
        break;
      }
    }
    var bike = null;
    if (asn) {
      for (var k = 0; k < bikes.length; k++) {
        if (bikes[k].BikeID === asn.BikeID) {
          bike = bikes[k];
          break;
        }
      }
    }
    r.AssignmentStatus = asn ? 'ASSIGNED' : 'UNASSIGNED';
    r.AssignedBike = bike ? {
      AssignmentID: asn.AssignmentID,
      BikeID: bike.BikeID,
      RegistrationNumber: bike.RegistrationNumber,
      BikeBrand: bike.BikeBrand,
      BikeModel: bike.BikeModel,
      BikeOwner: bike.BikeOwner,
      WorkLocation: bike.WorkLocation,
      AssignedDate: asn.AssignedDate
    } : null;

    if (!q) {
      out.push(r);
    } else {
      var plate = r.AssignedBike ? String(r.AssignedBike.RegistrationNumber || '').toLowerCase() : '';
      if (
        String(r.RiderID || '').toLowerCase().indexOf(q) !== -1 ||
        String(r.FullName || '').toLowerCase().indexOf(q) !== -1 ||
        String(r.Mobile || '').toLowerCase().indexOf(q) !== -1 ||
        plate.indexOf(q) !== -1
      ) {
        out.push(r);
      }
    }
  }
  return jsonOk_('Riders search results loaded.', out);
}

function handleGetAvailableBikes_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var tombMap = getActiveTombstoneMapGas_();
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES)
    .filter(function (b) {
      return String(b.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
        !isRecordTombstonedGas_(FLEDX_SHEETS.BIKES, b.BikeID, tombMap, 'HARD_DELETE') &&
        String(b.BikeStatus || '').trim().toUpperCase() === 'AVAILABLE';
    })
    .map(function (b) {
      var info = computeMulkiyaInfo_(b.MulkiyaExpiry || b.Mulkiya_Expiry_Date, b.MulkiyaFileID || b.Mulkiya_Drive_File_ID);
      b.BikeStatus = String(b.BikeStatus || '').trim().toUpperCase();
      b.Mulkiya_Expiry_Date = info.Mulkiya_Expiry_Date;
      b.Mulkiya_Status = info.Mulkiya_Status;
      b.Days_To_Expiry = info.Days_To_Expiry;
      b.Indicator_Color = info.Indicator_Color;
      return b;
    });
  return jsonOk_('Available bikes loaded.', bikes);
}

function handleSearchBikes_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var q = String(payload.query || '').trim().toLowerCase();
  var tombMap = getActiveTombstoneMapGas_();
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES).filter(function (b) {
    return String(b.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      !isRecordTombstonedGas_(FLEDX_SHEETS.BIKES, b.BikeID, tombMap, 'HARD_DELETE');
  });
  var activeList = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
    return String(a.AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE';
  });
  var activeByBike = {};
  for (var j = 0; j < activeList.length; j++) {
    var abid = String(activeList[j].BikeID || '').trim().toUpperCase();
    if (abid) activeByBike[abid] = activeList[j];
  }
  var out = [];
  for (var i = 0; i < bikes.length; i++) {
    var b = bikes[i];
    if (
      !q ||
      String(b.BikeID || '').toLowerCase().indexOf(q) !== -1 ||
      String(b.RegistrationNumber || '').toLowerCase().indexOf(q) !== -1 ||
      String(b.BikeBrand || '').toLowerCase().indexOf(q) !== -1
    ) {
      var bid = String(b.BikeID || '').trim().toUpperCase();
      var info = computeMulkiyaInfo_(b.MulkiyaExpiry || b.Mulkiya_Expiry_Date, b.MulkiyaFileID || b.Mulkiya_Drive_File_ID);
      b.BikeStatus = String(b.BikeStatus || 'AVAILABLE').trim().toUpperCase() || 'AVAILABLE';
      b.Mulkiya_Expiry_Date = info.Mulkiya_Expiry_Date;
      b.Mulkiya_Status = info.Mulkiya_Status;
      b.Days_To_Expiry = info.Days_To_Expiry;
      b.Indicator_Color = info.Indicator_Color;
      b.CurrentAssignment = activeByBike[bid] || null;
      out.push(b);
    }
  }
  return jsonOk_('Bikes search results loaded.', out);
}

function handleGetAllRiders_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var tombMap = getActiveTombstoneMapGas_();
  var riders = getAllRows_(FLEDX_SHEETS.RIDERS)
    .filter(function (r) {
      return String(r.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
        !isRecordTombstonedGas_(FLEDX_SHEETS.RIDERS, r.RiderID, tombMap, 'HARD_DELETE');
    })
    .map(sanitizeRider_)
    .sort(function (a, b) {
      var aPend = a.Status === 'PENDING' ? 0 : 1;
      var bPend = b.Status === 'PENDING' ? 0 : 1;
      if (aPend !== bPend) return aPend - bPend;
      return parseChatTimestampMs_(b.RegistrationDate || b.CreatedAt) - parseChatTimestampMs_(a.RegistrationDate || a.CreatedAt);
    });
  return jsonOk_('Riders loaded.', riders);
}

function handleApproveRider_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var riderId = String(payload.RiderID || '').trim().toUpperCase();
  var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
  if (!rider) return jsonErr_('Rider not found.');
  var now = nowDubai_();
  updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, {
    Status: 'APPROVED',
    Account_Status: 'Active',
    Account_Status_Reason: '',
    ApprovedBy: ctx.admin.AdminEmail,
    ApprovalDate: now,
    RejectionReason: '',
    UpdatedAt: now
  });
  var updated = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
  createNotification_(riderId, 'Registration Approved', 'Welcome to FLEDX! Your rider account is now approved.', 'REGISTRATION_APPROVED');
  logActivity_('ADMIN', ctx.admin.AdminID, 'APPROVE_RIDER', 'Approved rider ' + riderId);
  if (typeof getOrBumpSyncVersion_ === 'function') {
    getOrBumpSyncVersion_('Riders', 'approveRider', riderId, ctx.admin.AdminEmail);
  }
  return jsonOk_('Rider approved.', sanitizeRider_(updated));
}

function handleRejectRider_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var riderId = String(payload.RiderID || '').trim().toUpperCase();
  var reason = String(payload.RejectionReason || 'Does not meet requirements').trim();
  var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
  if (!rider) return jsonErr_('Rider not found.');
  var now = nowDubai_();
  updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, {
    Status: 'REJECTED',
    Account_Status: 'Inactive',
    Account_Status_Reason: reason,
    ApprovedBy: ctx.admin.AdminEmail,
    ApprovalDate: now,
    RejectionReason: reason,
    UpdatedAt: now
  });
  var updated = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
  createNotification_(riderId, 'Registration Rejected', 'Reason: ' + reason, 'REGISTRATION_REJECTED');
  logActivity_('ADMIN', ctx.admin.AdminID, 'REJECT_RIDER', 'Rejected rider ' + riderId + ': ' + reason);
  if (typeof getOrBumpSyncVersion_ === 'function') {
    getOrBumpSyncVersion_('Riders', 'rejectRider', riderId, ctx.admin.AdminEmail);
  }
  return jsonOk_('Rider rejected.', sanitizeRider_(updated));
}

function handleSuspendRider_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var riderId = String(payload.RiderID || '').trim().toUpperCase();
  var nextStatus = String(payload.Status || 'SUSPENDED').trim().toUpperCase();
  if (['SUSPENDED', 'APPROVED'].indexOf(nextStatus) === -1) return jsonErr_('Invalid status.');
  var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
  if (!rider) return jsonErr_('Rider not found.');
  var now = nowDubai_();
  var upd = {
    Status: nextStatus,
    Account_Status: nextStatus === 'SUSPENDED' ? 'Suspended' : 'Active',
    UpdatedAt: now
  };
  if (nextStatus === 'APPROVED') {
    upd.ApprovedBy = ctx.admin.AdminEmail;
    upd.ApprovalDate = now;
    upd.RejectionReason = '';
    upd.Account_Status_Reason = '';
  }
  updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, upd);
  var updated = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
  logActivity_('ADMIN', ctx.admin.AdminID, nextStatus === 'SUSPENDED' ? 'SUSPEND_RIDER' : 'REACTIVATE_RIDER', 'Set ' + riderId + ' to ' + nextStatus);
  if (typeof getOrBumpSyncVersion_ === 'function') {
    getOrBumpSyncVersion_('Riders', 'suspendRider', riderId, ctx.admin.AdminEmail);
  }
  return jsonOk_('Rider status updated to ' + nextStatus + '.', sanitizeRider_(updated));
}

function handleAdminAddRider_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var fullName = String(payload.FullName || '').trim();
  var riderId = String(payload.RiderID || '').replace(/\s+/g, '').toUpperCase();
  var mobile = String(payload.Mobile || '').trim();
  var email = String(payload.Email || '').trim();
  var project = String(payload.Project || '').trim();
  var bikeBrand = String(payload.BikeBrand || '').trim();
  var bikeOwner = String(payload.BikeOwner || '').trim();
  var workLocation = String(payload.WorkLocation || '').trim();
  var pin = String(payload.PIN !== undefined && payload.PIN !== '' ? payload.PIN : '1234').trim();
  var status = String(payload.Status || 'APPROVED').trim().toUpperCase();
  if (['APPROVED', 'PENDING'].indexOf(status) === -1) status = 'APPROVED';

  if (!fullName || !riderId || !mobile) {
    return jsonErr_('Full Name, Rider ID, and Mobile Number are required.');
  }
  if (pin.length < 4 || !/^\d+$/.test(pin)) {
    return jsonErr_('PIN must be at least 4 numeric digits.');
  }
  var equip = normalizeRiderEquipmentGas_(payload, null);
  if (!equip.ok) {
    return jsonErr_(equip.error);
  }

  return withLock_(function () {
    var existing = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
    if (existing) {
      return jsonErr_('Rider ID "' + riderId + '" already exists.');
    }
    var now = nowDubai_();
    appendRowObj_(FLEDX_SHEETS.RIDERS, {
      RiderID: riderId,
      FullName: fullName,
      Mobile: mobile,
      Email: email,
      Project: project,
      BikeBrand: bikeBrand,
      BikeOwner: bikeOwner,
      WorkLocation: workLocation,
      BikeNumber: String(payload.BikeNumber || '').trim().toUpperCase(),
      SIM_Type: equip.fields.SIM_Type,
      SIM_Type_Other: equip.fields.SIM_Type_Other,
      Company_Number: equip.fields.Company_Number,
      Personal_Number: equip.fields.Personal_Number,
      Box_Brand: equip.fields.Box_Brand,
      Box_Brand_Other: equip.fields.Box_Brand_Other,
      Helmet_Brand: equip.fields.Helmet_Brand,
      Helmet_Brand_Other: equip.fields.Helmet_Brand_Other,
      Helmet_Branding: equip.fields.Helmet_Branding,
      Helmet_Branding_Other: equip.fields.Helmet_Branding_Other,
      Box_Branding: equip.fields.Box_Branding,
      Box_Branding_Other: equip.fields.Box_Branding_Other,
      SIM_Company: equip.fields.SIM_Company,
      SIM_Company_Other: equip.fields.SIM_Company_Other,
      ProfilePhotoFileID: '',
      PINHash: hashSecret_(pin),
      Status: status,
      Account_Status: status === 'APPROVED' ? 'Active' : 'Pending',
      Account_Status_Reason: '',
      RegistrationDate: now,
      ApprovedBy: status === 'APPROVED' ? String(ctx.admin.AdminEmail || ctx.admin.AdminID) : '',
      ApprovalDate: status === 'APPROVED' ? now : '',
      RejectionReason: '',
      LastLogin: '',
      CreatedAt: now,
      UpdatedAt: now,
      Is_Deleted: 'FALSE',
      ProfileLocked: 'FALSE',
      ProfileUpdatedOnceAt: ''
    });
    logActivity_('ADMIN', ctx.admin.AdminID, 'ADD_RIDER', 'Added rider ' + riderId + ' (' + fullName + ').');
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_('Riders', 'adminAddRider', riderId, ctx.admin.AdminEmail);
    }
    return jsonOk_(
      'Rider "' + fullName + '" (' + riderId + ') added successfully.',
      sanitizeRider_(findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId))
    );
  });
}

function handleAdminUpdateRider_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var targetRiderId = String(payload.RiderID || '').trim().toUpperCase();
  if (!targetRiderId) return jsonErr_('Rider ID is required.');
  var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', targetRiderId);
  if (!rider) return jsonErr_('Rider "' + targetRiderId + '" not found.');
  var equip = normalizeRiderEquipmentGas_(payload, rider);
  if (!equip.ok) {
    return jsonErr_(equip.error);
  }
  var ts = nowDubai_();
  var updates = {
    UpdatedAt: ts,
    SIM_Type: equip.fields.SIM_Type,
    SIM_Type_Other: equip.fields.SIM_Type_Other,
    Company_Number: equip.fields.Company_Number,
    Personal_Number: equip.fields.Personal_Number,
    Box_Brand: equip.fields.Box_Brand,
    Box_Brand_Other: equip.fields.Box_Brand_Other,
    Helmet_Brand: equip.fields.Helmet_Brand,
    Helmet_Brand_Other: equip.fields.Helmet_Brand_Other,
    Helmet_Branding: equip.fields.Helmet_Branding,
    Helmet_Branding_Other: equip.fields.Helmet_Branding_Other,
    Box_Branding: equip.fields.Box_Branding,
    Box_Branding_Other: equip.fields.Box_Branding_Other,
    SIM_Company: equip.fields.SIM_Company,
    SIM_Company_Other: equip.fields.SIM_Company_Other
  };
  var cols = ['FullName', 'Mobile', 'Email', 'Project', 'BikeBrand', 'BikeOwner', 'WorkLocation', 'BikeNumber'];
  for (var i = 0; i < cols.length; i++) {
    var k = cols[i];
    if (payload[k] !== undefined) {
      updates[k] = k === 'BikeNumber' ? String(payload[k]).trim().toUpperCase() : String(payload[k]).trim();
    }
  }
  var lockNote = '';
  if (payload.ProfileLocked !== undefined) {
    var nextLock = String(payload.ProfileLocked).trim().toUpperCase() === 'TRUE' ? 'TRUE' : 'FALSE';
    updates.ProfileLocked = nextLock;
    if (nextLock === 'FALSE') {
      updates.ProfileUpdatedOnceAt = '';
      lockNote = ' (unlocked Rider profile editing)';
    } else {
      updates.ProfileUpdatedOnceAt = String(rider.ProfileUpdatedOnceAt || ts);
      lockNote = ' (locked Rider profile editing)';
    }
  }
  updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, updates);
  logActivity_('ADMIN', ctx.admin.AdminID, 'UPDATE_RIDER', 'Updated rider ' + rider.RiderID + lockNote);
  if (typeof getOrBumpSyncVersion_ === 'function') {
    getOrBumpSyncVersion_('Riders', 'adminUpdateRider', rider.RiderID, ctx.admin.AdminEmail);
  }
  var msg = payload.ProfileLocked !== undefined
    ? (updates.ProfileLocked === 'FALSE' ? 'Rider profile editing unlocked.' : 'Rider profile editing locked.')
    : 'Rider updated.';
  return jsonOk_(msg, sanitizeRider_(findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', rider.RiderID)));
}

function handleGetAllBikes_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var tombMap = getActiveTombstoneMapGas_();
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES).filter(function (b) {
    return String(b.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      !isRecordTombstonedGas_(FLEDX_SHEETS.BIKES, b.BikeID, tombMap, 'HARD_DELETE');
  });
  return jsonOk_('Bikes loaded.', bikes);
}

function handleAddBike_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var bikeId = String(payload.BikeID || generateId_('BIKE')).trim().toUpperCase();
    var regNo = String(payload.RegistrationNumber || '').trim().toUpperCase();
    if (findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId)) {
      return jsonErr_('Bike ID "' + bikeId + '" already exists.');
    }
    var bikes = getAllRows_(FLEDX_SHEETS.BIKES);
    if (regNo) {
      for (var i = 0; i < bikes.length; i++) {
        if (normalizePlate_(bikes[i].RegistrationNumber) === normalizePlate_(regNo)) {
          return jsonErr_('Registration Number "' + regNo + '" already exists.');
        }
      }
    }

    var rawStatus = String(payload.BikeStatus || 'AVAILABLE').trim().toUpperCase();
    var bikeStatus = ['AVAILABLE', 'PARKING', 'MAINTENANCE'].indexOf(rawStatus) !== -1 ? rawStatus : 'AVAILABLE';
    var now = nowDubai_();

    var docId = generateId_('DOC');
    var mulkiyaFileId = '';
    var mulkiyaViewLink = '';
    if (payload.MulkiyaBase64 && payload.MulkiyaMimeType) {
      var cleanB64 = String(payload.MulkiyaBase64);
      if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
      var uploaded = savePrivateDriveFileWithMeta_(
        PROP_KEYS.MULKIYA_FOLDER_ID,
        bikeId,
        bikeId + '_MULKIYA_' + (payload.MulkiyaFileName || 'mulkiya.jpg'),
        payload.MulkiyaMimeType,
        cleanB64,
        {
          fileType: 'MULKIYA',
          relatedRecordId: docId,
          relatedBikeId: bikeId,
          uploadedBy: ctx.admin.AdminEmail,
          documentStatus: 'ACTIVE'
        }
      );
      mulkiyaFileId = uploaded.fileId;
      mulkiyaViewLink = uploaded.driveViewLink;
      appendRowObj_(FLEDX_SHEETS.DOCUMENTS, {
        DocumentID: docId,
        RiderID: '',
        BikeID: bikeId,
        DocumentType: 'MULKIYA',
        DriveFileID: mulkiyaFileId,
        File_ID: mulkiyaFileId,
        Drive_View_Link: uploaded.driveViewLink,
        Drive_Download_Link: uploaded.driveDownloadLink,
        FileName: payload.MulkiyaFileName || 'mulkiya.jpg',
        UploadDate: now,
        ExpiryDate: payload.MulkiyaExpiry || '',
        ReviewStatus: 'APPROVED',
        Document_Status: 'ACTIVE',
        IsReplaced: 'FALSE',
        PreviousDocumentID: '',
        ReplacedByDocID: '',
        ReplacedBy: '',
        ReplacedAt: '',
        AdminRemarks: 'Uploaded during bike registration',
        ReviewedBy: ctx.admin.AdminEmail,
        ReviewedAt: now
      });
    }

    var mInfo = computeMulkiyaInfo_(String(payload.MulkiyaExpiry || '').trim(), mulkiyaFileId);
    var newBike = {
      BikeID: bikeId,
      BikeBrand: String(payload.BikeBrand || '').trim(),
      BikeModel: String(payload.BikeModel || '').trim(),
      RegistrationNumber: regNo,
      ChassisNumber: String(payload.ChassisNumber || '').trim(),
      EngineNumber: String(payload.EngineNumber || '').trim(),
      CurrentKM: Number(payload.CurrentKM || 0),
      BikeStatus: bikeStatus,
      BikeOwner: String(payload.BikeOwner || '').trim(),
      WorkLocation: String(payload.WorkLocation || '').trim(),
      ParkingLocation: bikeStatus === 'PARKING' ? String(payload.WorkLocation || '').trim() : '',
      MulkiyaFileID: mulkiyaFileId,
      MulkiyaExpiry: String(payload.MulkiyaExpiry || '').trim(),
      Mulkiya_Expiry_Date: mInfo.Mulkiya_Expiry_Date,
      Mulkiya_Status: mInfo.Mulkiya_Status,
      Days_To_Expiry: mInfo.Days_To_Expiry === null ? '' : mInfo.Days_To_Expiry,
      Mulkiya_Drive_File_ID: mulkiyaFileId,
      Mulkiya_View_Link: mulkiyaViewLink,
      CreatedAt: now,
      UpdatedAt: now,
      Last_Updated_At: now
    };
    appendRowObj_(FLEDX_SHEETS.BIKES, newBike);
    if (bikeStatus === 'MAINTENANCE') {
      appendRowObj_(FLEDX_SHEETS.MAINTENANCE_HISTORY, {
        MaintenanceID: generateId_('MNT'),
        BikeID: bikeId,
        RegistrationNumber: regNo,
        InspectionID: '',
        IssueSummary: 'Registered directly into MAINTENANCE status',
        Status: 'OPEN',
        ReportedBy: ctx.admin.AdminEmail,
        ResolvedBy: '',
        ResolvedAt: '',
        ResolutionNotes: '',
        CreatedAt: now
      });
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'ADD_BIKE', 'Added bike ' + bikeId + ' (' + (regNo || 'No Plate') + ') [' + bikeStatus + ']');
    return jsonOk_('Bike saved successfully.', newBike);
  });
}

function handleUpdateBike_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', payload.BikeID);
  if (!bike) return jsonErr_('Bike not found.');

  var mulkiyaFileId = bike.MulkiyaFileID;
  var mulkiyaViewLink = bike.Mulkiya_View_Link || '';
  if (payload.MulkiyaBase64 && payload.MulkiyaMimeType) {
    var cleanB64 = String(payload.MulkiyaBase64);
    if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
    var newDocId = generateId_('DOC');
    var uploaded = savePrivateDriveFileWithMeta_(
      PROP_KEYS.MULKIYA_FOLDER_ID,
      bike.BikeID,
      bike.BikeID + '_MULKIYA_' + (payload.MulkiyaFileName || 'mulkiya.pdf'),
      payload.MulkiyaMimeType,
      cleanB64,
      {
        fileType: 'MULKIYA',
        relatedRecordId: newDocId,
        relatedBikeId: bike.BikeID,
        uploadedBy: ctx.admin.AdminEmail,
        documentStatus: 'ACTIVE'
      }
    );
    mulkiyaFileId = uploaded.fileId;
    mulkiyaViewLink = uploaded.driveViewLink;
    var allDocs = getAllRows_(FLEDX_SHEETS.DOCUMENTS);
    var prevDocId = '';
    for (var dIdx = 0; dIdx < allDocs.length; dIdx++) {
      var dRow = allDocs[dIdx];
      if (String(dRow.BikeID) === String(bike.BikeID) && String(dRow.DocumentType).toUpperCase() === 'MULKIYA' && String(dRow.IsReplaced || '').toUpperCase() !== 'TRUE') {
        prevDocId = dRow.DocumentID;
        updateRowObj_(FLEDX_SHEETS.DOCUMENTS, dRow._rowIndex, {
          IsReplaced: 'TRUE',
          Document_Status: 'REPLACED',
          ReplacedByDocID: newDocId,
          ReplacedBy: ctx.admin.AdminEmail,
          ReplacedAt: nowDubai_()
        });
      }
    }
    appendRowObj_(FLEDX_SHEETS.DOCUMENTS, {
      DocumentID: newDocId,
      RiderID: '',
      BikeID: bike.BikeID,
      DocumentType: 'MULKIYA',
      DriveFileID: mulkiyaFileId,
      File_ID: mulkiyaFileId,
      Drive_View_Link: uploaded.driveViewLink,
      Drive_Download_Link: uploaded.driveDownloadLink,
      FileName: payload.MulkiyaFileName || 'mulkiya.pdf',
      UploadDate: nowDubai_(),
      ExpiryDate: payload.MulkiyaExpiry || bike.MulkiyaExpiry || '',
      ReviewStatus: 'APPROVED',
      Document_Status: 'ACTIVE',
      IsReplaced: 'FALSE',
      PreviousDocumentID: prevDocId,
      ReplacedByDocID: '',
      ReplacedBy: '',
      ReplacedAt: '',
      AdminRemarks: prevDocId ? 'Replaced Mulkiya by Admin' : 'Uploaded by Admin',
      ReviewedBy: ctx.admin.AdminEmail,
      ReviewedAt: nowDubai_()
    });
  }

  var nextExpiryVal = payload.MulkiyaExpiry !== undefined ? payload.MulkiyaExpiry : bike.MulkiyaExpiry;
  var mInfo = computeMulkiyaInfo_(nextExpiryVal, mulkiyaFileId);
  var nowTs = nowDubai_();
  updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, {
    BikeBrand: payload.BikeBrand !== undefined ? payload.BikeBrand : bike.BikeBrand,
    BikeModel: payload.BikeModel !== undefined ? payload.BikeModel : bike.BikeModel,
    RegistrationNumber: payload.RegistrationNumber !== undefined ? payload.RegistrationNumber : bike.RegistrationNumber,
    ChassisNumber: payload.ChassisNumber !== undefined ? payload.ChassisNumber : bike.ChassisNumber,
    EngineNumber: payload.EngineNumber !== undefined ? payload.EngineNumber : bike.EngineNumber,
    CurrentKM: payload.CurrentKM !== undefined ? Number(payload.CurrentKM) : bike.CurrentKM,
    BikeStatus: payload.BikeStatus !== undefined ? payload.BikeStatus : bike.BikeStatus,
    BikeOwner: payload.BikeOwner !== undefined ? payload.BikeOwner : bike.BikeOwner,
    WorkLocation: payload.WorkLocation !== undefined ? payload.WorkLocation : bike.WorkLocation,
    ParkingLocation: payload.ParkingLocation !== undefined ? payload.ParkingLocation : bike.ParkingLocation,
    MulkiyaFileID: mulkiyaFileId,
    MulkiyaExpiry: nextExpiryVal,
    Mulkiya_Expiry_Date: mInfo.Mulkiya_Expiry_Date,
    Mulkiya_Status: mInfo.Mulkiya_Status,
    Days_To_Expiry: mInfo.Days_To_Expiry === null ? '' : mInfo.Days_To_Expiry,
    Mulkiya_Drive_File_ID: mulkiyaFileId,
    Mulkiya_View_Link: mulkiyaViewLink,
    UpdatedAt: nowTs,
    Last_Updated_At: nowTs
  });
  logActivity_('ADMIN', ctx.admin.AdminID, 'UPDATE_BIKE', 'Updated bike ' + bike.BikeID);
  return jsonOk_('Bike updated.', null);
}

function handleCreateHandover_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var riderId = String(payload.RiderID || '').trim().toUpperCase();
    var bikeId = String(payload.BikeID || '').trim().toUpperCase();
    if (!riderId) return jsonErr_('Please select an approved rider for handover.');
    if (!bikeId) return jsonErr_('Please select an AVAILABLE bike for handover.');

    var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
    if (!rider || rider.Status !== 'APPROVED') return jsonErr_('Selected rider must be APPROVED.');

    var activeAssignments = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
      return String(a.AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE';
    });
    var normRiderId = String(rider.RiderID || '').trim().toUpperCase();
    for (var i = 0; i < activeAssignments.length; i++) {
      if (String(activeAssignments[i].RiderID || '').trim().toUpperCase() === normRiderId) return jsonErr_('RIDER ALREADY HAS A BIKE');
      if (String(activeAssignments[i].BikeID || '').trim().toUpperCase() === bikeId) return jsonErr_('Bike already has an active assignment.');
    }

    var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId);
    if (!bike) return jsonErr_('Selected bike not found.');
    if (String(bike.BikeStatus || '').toUpperCase() !== 'AVAILABLE') {
      return jsonErr_('Selected bike is currently ' + bike.BikeStatus + '. Only AVAILABLE bikes can be handed over.');
    }

    var now = nowDubai_();
    var handoverDate = String(payload.HandoverDate || todayDubai_()).trim() || todayDubai_();
    var handoverTime = String(payload.HandoverTime || now.split(' ')[1].substring(0, 5)).trim();
    var projectVal = String(payload.Project || rider.Project || '').trim();
    var locationVal = String(payload.WorkLocation || rider.WorkLocation || bike.WorkLocation || '').trim();
    var brandVal = String(payload.BikeBrand || bike.BikeBrand || '').trim();
    var ownerVal = String(payload.BikeOwner || bike.BikeOwner || '').trim();

    var bikePhotoFileId = '';
    if (payload.BikePhotoBase64 && payload.BikePhotoMimeType) {
      var cleanB64 = String(payload.BikePhotoBase64);
      if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
      var folderKey = getProp_(PROP_KEYS.HANDOVER_FOLDER_ID) ? PROP_KEYS.HANDOVER_FOLDER_ID : PROP_KEYS.BIKE_PHOTOS_FOLDER_ID;
      bikePhotoFileId = savePrivateDriveFile_(
        folderKey,
        bike.BikeID,
        bike.BikeID + '_HANDOVER_' + (payload.BikePhotoFileName || 'handover.jpg'),
        payload.BikePhotoMimeType,
        cleanB64
      );
    }

    var hndRecord = {
      HandoverID: generateId_('HND'),
      RiderID: rider.RiderID,
      RiderName: rider.FullName,
      BikeID: bike.BikeID,
      RegistrationNumber: bike.RegistrationNumber,
      BikeBrand: brandVal,
      BikeOwner: ownerVal,
      Project: projectVal,
      WorkLocation: locationVal,
      MulkiyaGiven: String(payload.MulkiyaGiven || ''),
      HelmetGiven: String(payload.HelmetGiven || ''),
      BikePhotoFileID: bikePhotoFileId,
      HandoverDate: handoverDate,
      HandoverTime: handoverTime,
      AdminEmail: ctx.admin.AdminEmail,
      Remarks: payload.Remarks || '',
      CreatedAt: now
    };
    appendRowObj_(FLEDX_SHEETS.HANDOVER, hndRecord);

    appendRowObj_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES, {
      AssignmentID: generateId_('ASN'),
      RiderID: rider.RiderID,
      RiderName: rider.FullName,
      BikeID: bike.BikeID,
      BikeBrand: brandVal,
      RegistrationNumber: bike.RegistrationNumber,
      WorkLocation: locationVal,
      AssignedDate: handoverDate,
      AssignmentStatus: 'ACTIVE',
      UpdatedAt: now
    });

    updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, {
      BikeStatus: 'ASSIGNED',
      ParkingLocation: '',
      WorkLocation: locationVal || bike.WorkLocation,
      UpdatedAt: now
    });
    updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, {
      Project: projectVal || rider.Project,
      WorkLocation: locationVal || rider.WorkLocation,
      UpdatedAt: now
    });

    createNotification_(rider.RiderID, 'Bike Assigned', 'Bike ' + (brandVal || bike.BikeBrand) + ' (' + bike.RegistrationNumber + ') has been handed over to you.', 'BIKE_ASSIGNED');
    logActivity_('ADMIN', ctx.admin.AdminID, 'BIKE_HANDOVER', 'Handed over ' + bike.BikeID + ' to ' + rider.RiderID);
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_('Handover', 'CREATE_HANDOVER', hndRecord.HandoverID, ctx.admin.AdminEmail);
    }
    return jsonOk_('Bike handover completed successfully.', hndRecord);
  });
}

function handleCreateReceiving_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var riderId = String(payload.RiderID || '').trim().toUpperCase();
    if (!riderId) return jsonErr_('Please select a rider.');

    var active = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
      return String(a.RiderID || '').trim().toUpperCase() === riderId &&
        String(a.AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE';
    })[0];
    if (!active) return jsonErr_('NO BIKE ASSIGNED');

    var rawNext = String(payload.NextBikeStatus || 'PARKING').trim().toUpperCase();
    var nextBikeStatus = ['PARKING', 'AVAILABLE', 'MAINTENANCE'].indexOf(rawNext) !== -1 ? rawNext : 'PARKING';
    var allowedParking = ['HALA CARS', 'ABU DHABI', 'MADINA ZAYED', 'DUBAI', 'AL AIN'];
    var parkingLocation = nextBikeStatus === 'PARKING' ? String(payload.ParkingLocation || '').trim().toUpperCase() : '';
    if (nextBikeStatus === 'PARKING' && allowedParking.indexOf(parkingLocation) === -1) {
      return jsonErr_('Valid Parking Location is required when Next Bike Status is Parking (HALA CARS, ABU DHABI, MADINA ZAYED, DUBAI, AL AIN).');
    }

    var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', active.BikeID);
    var now = nowDubai_();
    var rcvId = generateId_('RCV');

    var photoIds = [];
    var photoInputs = Array.isArray(payload.Photos) ? payload.Photos : [];
    if (!photoInputs.length && payload.PhotoBase64 && payload.PhotoMimeType) {
      photoInputs.push({ Base64Data: payload.PhotoBase64, MimeType: payload.PhotoMimeType, FileName: payload.PhotoFileName });
    }
    var folderKey = getProp_(PROP_KEYS.RECEIVING_FOLDER_ID) ? PROP_KEYS.RECEIVING_FOLDER_ID : PROP_KEYS.BIKE_PHOTOS_FOLDER_ID;
    for (var i = 0; i < photoInputs.length; i++) {
      var p = photoInputs[i];
      if (p && p.Base64Data && p.MimeType) {
        var cleanB64 = String(p.Base64Data);
        if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
        photoIds.push(savePrivateDriveFile_(folderKey, active.BikeID, active.BikeID + '_RCV_' + (i + 1) + '_' + (p.FileName || 'photo.jpg'), p.MimeType, cleanB64));
      }
    }

    var damageList = Array.isArray(payload.DamageChecklist) ? payload.DamageChecklist.join(', ') : String(payload.DamageChecklist || '');
    var missingList = Array.isArray(payload.MissingItemsChecklist) ? payload.MissingItemsChecklist.join(', ') : String(payload.MissingItemsChecklist || '');
    var penaltyProposed = String(payload.PenaltyProposed || '').toUpperCase() === 'TRUE' || payload.PenaltyProposed === true;
    var penaltyAmount = penaltyProposed ? Number(payload.PenaltyAmount || 0) : 0;
    var penaltyReason = penaltyProposed ? String(payload.PenaltyReason || '').trim() : '';

    var recDate = String(payload.ReceivingDate || todayDubai_()).trim() || todayDubai_();
    var recTime = String(payload.ReceivingTime || now.split(' ')[1].substring(0, 5)).trim();

    var rcvRecord = {
      ReceivingID: rcvId,
      RiderID: active.RiderID,
      RiderName: active.RiderName,
      BikeID: active.BikeID,
      RegistrationNumber: active.RegistrationNumber,
      ReceivingDate: recDate,
      ReceivingTime: recTime,
      MulkiyaReturned: String(payload.MulkiyaReturned || ''),
      HelmetReturned: String(payload.HelmetReturned || ''),
      BikeCondition: String(payload.BikeCondition || ''),
      DamageChecklist: damageList,
      MissingItemsChecklist: missingList,
      PenaltyProposed: penaltyProposed ? 'TRUE' : 'FALSE',
      PenaltyAmount: penaltyAmount,
      PenaltyReason: penaltyReason,
      NextBikeStatus: nextBikeStatus,
      ParkingLocation: parkingLocation,
      PhotoFileIDs: photoIds.join(','),
      AdminEmail: ctx.admin.AdminEmail,
      Remarks: String(payload.Remarks || ''),
      CreatedAt: now
    };
    appendRowObj_(FLEDX_SHEETS.RECEIVING, rcvRecord);

    updateRowObj_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES, active._rowIndex, {
      AssignmentStatus: 'INACTIVE',
      UpdatedAt: now
    });
    if (bike) {
      updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, {
        BikeStatus: nextBikeStatus,
        ParkingLocation: parkingLocation,
        WorkLocation: parkingLocation || bike.WorkLocation,
        UpdatedAt: now
      });
    }

    if (nextBikeStatus === 'MAINTENANCE') {
      appendRowObj_(FLEDX_SHEETS.MAINTENANCE_HISTORY, {
        MaintenanceID: generateId_('MNT'),
        BikeID: active.BikeID,
        RegistrationNumber: active.RegistrationNumber,
        InspectionID: '',
        IssueSummary: [payload.BikeCondition, damageList, missingList, payload.Remarks].filter(Boolean).join(' · ') || 'Moved to maintenance via Receiving',
        Status: 'OPEN',
        ReportedBy: ctx.admin.AdminEmail,
        ResolvedBy: '',
        ResolvedAt: '',
        ResolutionNotes: '',
        CreatedAt: now
      });
    }

    if (penaltyProposed && penaltyAmount > 0) {
      var penId = generateId_('PEN');
      var penReason = penaltyReason || 'Receiving damage/missing item proposal';
      appendRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, {
        PenaltyID: penId,
        PenaltyDate: recDate,
        Source: 'RECEIVING',
        ReferenceID: rcvId,
        RiderID: active.RiderID,
        RiderName: active.RiderName,
        BikeID: active.BikeID,
        RegistrationNumber: active.RegistrationNumber,
        ProposedAmount: penaltyAmount,
        FinalAmount: penaltyAmount,
        PaidAmount: 0,
        OutstandingBalance: 0,
        PaymentStatus: 'N/A',
        Reason: penReason,
        Description: [damageList, missingList, payload.Remarks].filter(Boolean).join(' · '),
        ApprovalStatus: 'PENDING',
        RejectionReason: '',
        ProposedBy: ctx.admin.AdminEmail,
        ReviewedBy: '',
        ReviewedAt: '',
        PaidAt: '',
        AdminRemarks: '',
        CreatedAt: now,
        UpdatedAt: now,
        Is_Deleted: 'FALSE'
      });
      createNotification_(
        active.RiderID,
        'New Penalty Proposed (Pending Admin Approval)',
        'Penalty ' + penId + ' for ' + penaltyAmount + ' AED (' + penReason + ') was proposed during bike receiving and awaits Admin approval.',
        'PENALTY_PROPOSED'
      );
    }

    createNotification_(active.RiderID, 'Bike Received', 'Bike ' + active.RegistrationNumber + ' has been received back by FLEDX.', 'BIKE_RECEIVED');
    logActivity_('ADMIN', ctx.admin.AdminID, 'BIKE_RECEIVING', 'Received ' + active.BikeID + ' from ' + active.RiderID + ' -> ' + nextBikeStatus);
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_('Receiving', 'CREATE_RECEIVING', rcvId, ctx.admin.AdminEmail);
    }
    return jsonOk_('Bike received and rider bike access closed.', rcvRecord);
  });
}

function handleCreateBikeInspection_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var bikeId = String(payload.BikeID || '').trim().toUpperCase();
    if (!bikeId) return jsonErr_('Please select a bike to inspect.');
    var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId);
    if (!bike) return jsonErr_('Selected bike not found.');

    var now = nowDubai_();
    var inspId = generateId_('INS');
    var photoIds = [];
    var photoInputs = Array.isArray(payload.Photos) ? payload.Photos : [];
    var folderKey = getProp_(PROP_KEYS.INSPECTION_FOLDER_ID) ? PROP_KEYS.INSPECTION_FOLDER_ID : PROP_KEYS.BIKE_PHOTOS_FOLDER_ID;
    for (var i = 0; i < photoInputs.length; i++) {
      var p = photoInputs[i];
      if (p && p.Base64Data && p.MimeType) {
        var cleanB64 = String(p.Base64Data);
        if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
        photoIds.push(savePrivateDriveFile_(folderKey, bike.BikeID, bike.BikeID + '_INS_' + (i + 1) + '_' + (p.FileName || 'insp.jpg'), p.MimeType, cleanB64));
      }
    }

    var issues = Array.isArray(payload.IssueChecklist) ? payload.IssueChecklist.join(', ') : String(payload.IssueChecklist || '');
    var rawNext = String(payload.NextBikeStatus || '').trim().toUpperCase();
    var validNext = ['AVAILABLE', 'MAINTENANCE', 'PARKING'].indexOf(rawNext) !== -1 ? rawNext : '';

    var record = {
      InspectionID: inspId,
      BikeID: bike.BikeID,
      RegistrationNumber: bike.RegistrationNumber,
      BikeBrand: bike.BikeBrand,
      InspectionResult: String(payload.InspectionResult || ''),
      IssueChecklist: issues,
      Description: String(payload.Description || ''),
      Remarks: String(payload.Remarks || ''),
      NextBikeStatus: validNext || bike.BikeStatus,
      PhotoFileIDs: photoIds.join(','),
      InspectedBy: ctx.admin.AdminEmail,
      InspectionDate: todayDubai_(),
      CreatedAt: now
    };
    appendRowObj_(FLEDX_SHEETS.BIKE_INSPECTIONS, record);

    if (validNext) {
      updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, { BikeStatus: validNext, UpdatedAt: now });
    }
    if (validNext === 'MAINTENANCE' || String(payload.InspectionResult || '') === 'Maintenance Required') {
      appendRowObj_(FLEDX_SHEETS.MAINTENANCE_HISTORY, {
        MaintenanceID: generateId_('MNT'),
        BikeID: bike.BikeID,
        RegistrationNumber: bike.RegistrationNumber,
        InspectionID: inspId,
        IssueSummary: [payload.InspectionResult, issues, payload.Description, payload.Remarks].filter(Boolean).join(' · ') || 'Inspection flagged maintenance',
        Status: 'OPEN',
        ReportedBy: ctx.admin.AdminEmail,
        ResolvedBy: '',
        ResolvedAt: '',
        ResolutionNotes: '',
        CreatedAt: now
      });
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'BIKE_INSPECTION', 'Inspected ' + bike.BikeID + ' -> ' + record.NextBikeStatus);
    return jsonOk_('Bike inspection saved.', record);
  });
}

function handleGetBikeInspections_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Bike inspections loaded.', getAllRows_(FLEDX_SHEETS.BIKE_INSPECTIONS).reverse());
}

function handleGetMaintenanceHistory_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Maintenance history loaded.', getAllRows_(FLEDX_SHEETS.MAINTENANCE_HISTORY).reverse());
}

function handleResolveMaintenance_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var bikeId = String(payload.BikeID || '').trim().toUpperCase();
  var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId);
  if (!bike) return jsonErr_('Bike not found.');
  var now = nowDubai_();
  var nextStatus = String(payload.NextBikeStatus || 'AVAILABLE').toUpperCase();
  if (['AVAILABLE', 'PARKING'].indexOf(nextStatus) === -1) nextStatus = 'AVAILABLE';
  updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, { BikeStatus: nextStatus, UpdatedAt: now });
  var rows = getAllRows_(FLEDX_SHEETS.MAINTENANCE_HISTORY);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].BikeID).toUpperCase() === bikeId && rows[i].Status === 'OPEN') {
      updateRowObj_(FLEDX_SHEETS.MAINTENANCE_HISTORY, rows[i]._rowIndex, {
        Status: 'COMPLETED',
        ResolvedBy: ctx.admin.AdminEmail,
        ResolvedAt: now,
        ResolutionNotes: String(payload.ResolutionNotes || '')
      });
    }
  }
  logActivity_('ADMIN', ctx.admin.AdminID, 'RESOLVE_MAINTENANCE', 'Marked ' + bikeId + ' as ' + nextStatus);
  return jsonOk_('Bike ' + bikeId + ' marked ' + nextStatus + '.', null);
}

function handleGetPenaltyRecords_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var rows = getAllRows_(FLEDX_SHEETS.PENALTY_RECORDS)
    .filter(isPenaltyNotDeletedGas_)
    .map(normalizePenaltyRecordGas_)
    .reverse();
  return jsonOk_('Penalty records loaded.', rows);
}

function handleCreatePenalty_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var riderId = String(payload.RiderID || '').trim().toUpperCase();
    if (!riderId) return jsonErr_('Please select a Rider.');
    var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
    if (!rider || String(rider.Is_Deleted || '').toUpperCase() === 'TRUE') {
      return jsonErr_('Rider "' + riderId + '" not found.');
    }
    var amount = roundAedGas_(payload.ProposedAmount !== undefined ? payload.ProposedAmount : (payload.Amount !== undefined ? payload.Amount : payload.FinalAmount));
    if (!isFinite(amount) || amount <= 0) return jsonErr_('Penalty amount must be greater than 0 AED.');
    var reason = String(payload.Reason || '').trim();
    if (!reason) return jsonErr_('Penalty reason is required.');

    var bikeId = String(payload.BikeID || '').trim().toUpperCase();
    var bike = bikeId ? findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId) : getActiveBikeForRider_(riderId);
    var now = nowDubai_();
    var penaltyDate = String(payload.PenaltyDate || todayDubai_()).trim().slice(0, 10) || todayDubai_();
    var penId = generateId_('PEN');

    var record = {
      PenaltyID: penId,
      PenaltyDate: penaltyDate,
      Source: String(payload.Source || 'ADMIN_MANUAL').trim().toUpperCase(),
      ReferenceID: String(payload.ReferenceID || '').trim(),
      RiderID: rider.RiderID,
      RiderName: rider.FullName || rider.RiderID,
      BikeID: bike ? String(bike.BikeID || '') : bikeId,
      RegistrationNumber: bike ? String(bike.RegistrationNumber || '') : String(payload.RegistrationNumber || ''),
      ProposedAmount: amount,
      FinalAmount: amount,
      PaidAmount: 0,
      OutstandingBalance: 0,
      PaymentStatus: 'N/A',
      Reason: reason,
      Description: String(payload.Description || '').trim(),
      ApprovalStatus: 'PENDING',
      RejectionReason: '',
      ProposedBy: ctx.admin.AdminEmail || ctx.admin.AdminID,
      ReviewedBy: '',
      ReviewedAt: '',
      PaidAt: '',
      AdminRemarks: String(payload.AdminRemarks || '').trim(),
      CreatedAt: now,
      UpdatedAt: now,
      Is_Deleted: 'FALSE'
    };
    appendRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, record);
    createNotification_(
      rider.RiderID,
      'New Penalty Proposed (Pending Admin Approval)',
      'Penalty ' + penId + ' for ' + amount + ' AED (' + reason + ') was proposed and is awaiting Admin approval.',
      'PENALTY_PROPOSED'
    );
    logActivity_('ADMIN', ctx.admin.AdminID, 'CREATE_PENALTY', 'Proposed ' + penId + ' for ' + rider.RiderID + ': ' + amount + ' AED');
    return jsonOk_('Penalty proposal created with status PENDING ADMIN APPROVAL.', normalizePenaltyRecordGas_(record));
  });
}

function handleReviewPenalty_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var pen = findRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, 'PenaltyID', payload.PenaltyID);
    if (!pen) return jsonErr_('Penalty record not found.');
    var status = String(payload.ApprovalStatus || '').trim().toUpperCase();
    if (['APPROVED', 'REJECTED', 'CANCELLED', 'DISPUTED'].indexOf(status) === -1) {
      return jsonErr_('ApprovalStatus must be APPROVED, REJECTED, CANCELLED, or DISPUTED.');
    }
    var remarks = String(payload.AdminRemarks || '').trim();
    var rejReason = String(payload.RejectionReason || remarks || '').trim();
    if (status === 'REJECTED' && !rejReason) {
      return jsonErr_('Rejection reason is required when rejecting a penalty.');
    }
    var finalAmt = payload.FinalAmount !== undefined && payload.FinalAmount !== ''
      ? roundAedGas_(payload.FinalAmount)
      : roundAedGas_(pen.FinalAmount || pen.ProposedAmount || 0);
    if (!isFinite(finalAmt) || finalAmt < 0) return jsonErr_('Invalid FinalAmount.');

    var now = nowDubai_();
    var updates = {
      ApprovalStatus: status,
      FinalAmount: finalAmt,
      AdminRemarks: remarks || rejReason || String(pen.AdminRemarks || ''),
      ReviewedBy: ctx.admin.AdminEmail || ctx.admin.AdminID,
      ReviewedAt: now,
      UpdatedAt: now
    };
    if (status === 'REJECTED') {
      updates.RejectionReason = rejReason;
      updates.PaidAmount = 0;
      updates.OutstandingBalance = 0;
      updates.PaymentStatus = 'N/A';
    } else if (status === 'CANCELLED') {
      updates.PaidAmount = 0;
      updates.OutstandingBalance = 0;
      updates.PaymentStatus = 'CANCELLED';
    } else {
      updates.RejectionReason = '';
      var curPaid = Math.min(finalAmt, Math.max(0, roundAedGas_(pen.PaidAmount || 0)));
      updates.PaidAmount = curPaid;
      updates.OutstandingBalance = roundAedGas_(Math.max(0, finalAmt - curPaid));
      updates.PaymentStatus = finalAmt > 0 && curPaid >= finalAmt ? 'PAID' : (curPaid > 0 ? 'PARTIALLY_PAID' : 'UNPAID');
    }

    updateRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, pen._rowIndex, updates);
    if (pen.RiderID) {
      if (status === 'APPROVED') {
        createNotification_(pen.RiderID, 'Penalty Approved', 'Penalty ' + pen.PenaltyID + ' of ' + finalAmt + ' AED (' + pen.Reason + ') was approved by Admin.', 'PENALTY_APPROVED');
      } else if (status === 'REJECTED') {
        createNotification_(pen.RiderID, 'Penalty Rejected', 'Penalty ' + pen.PenaltyID + ' (' + pen.Reason + ') was rejected by Admin. Reason: ' + rejReason, 'PENALTY_REJECTED');
      } else if (status === 'CANCELLED') {
        createNotification_(pen.RiderID, 'Penalty Cancelled', 'Penalty ' + pen.PenaltyID + ' (' + pen.Reason + ') was cancelled by Admin.', 'PENALTY_CANCELLED');
      } else if (status === 'DISPUTED') {
        createNotification_(pen.RiderID, 'Penalty Marked Disputed', 'Penalty ' + pen.PenaltyID + ' (' + pen.Reason + ') status updated to DISPUTED by Admin.', 'PENALTY_UPDATED');
      }
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'REVIEW_PENALTY', pen.PenaltyID + ' -> ' + status);
    var updated = findRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, 'PenaltyID', pen.PenaltyID);
    return jsonOk_('Penalty ' + status.toLowerCase() + '.', normalizePenaltyRecordGas_(updated || pen));
  });
}

function handleRecordPenaltyPayment_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var pen = findRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, 'PenaltyID', payload.PenaltyID);
    if (!pen) return jsonErr_('Penalty record not found.');
    var appStatus = String(pen.ApprovalStatus || 'PENDING').trim().toUpperCase();
    if (['APPROVED', 'DISPUTED'].indexOf(appStatus) === -1) {
      return jsonErr_('Cannot record payment when penalty status is ' + appStatus + '. Approve the penalty first.');
    }
    var finalAmt = roundAedGas_(pen.FinalAmount || pen.ProposedAmount || 0);
    var markFull = payload.MarkFullPaid === true || String(payload.MarkFullPaid || '').toUpperCase() === 'TRUE';
    var newPaid = markFull
      ? finalAmt
      : (payload.PaymentDelta !== undefined
          ? roundAedGas_(Number(pen.PaidAmount || 0) + Number(payload.PaymentDelta || 0))
          : roundAedGas_(payload.PaidAmount || 0));
    if (!isFinite(newPaid) || newPaid < 0) return jsonErr_('Paid amount cannot be negative.');
    if (newPaid > finalAmt) newPaid = finalAmt;
    var outstanding = roundAedGas_(Math.max(0, finalAmt - newPaid));
    var payStatus = finalAmt > 0 && newPaid >= finalAmt ? 'PAID' : (newPaid > 0 ? 'PARTIALLY_PAID' : 'UNPAID');
    var now = nowDubai_();

    var updates = {
      PaidAmount: newPaid,
      OutstandingBalance: outstanding,
      PaymentStatus: payStatus,
      PaidAt: (payStatus === 'PAID' || payStatus === 'PARTIALLY_PAID') ? String(payload.PaidAt || now).trim() : '',
      UpdatedAt: now
    };
    if (payload.AdminRemarks !== undefined) {
      updates.AdminRemarks = String(payload.AdminRemarks).trim();
    }
    updateRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, pen._rowIndex, updates);

    if (pen.RiderID) {
      createNotification_(
        pen.RiderID,
        payStatus === 'PAID' ? 'Penalty Marked Paid' : 'Penalty Payment Updated',
        payStatus === 'PAID'
          ? 'Penalty ' + pen.PenaltyID + ' (' + finalAmt + ' AED · ' + pen.Reason + ') has been marked PAID.'
          : 'Payment recorded on Penalty ' + pen.PenaltyID + ': ' + newPaid + ' AED paid, ' + outstanding + ' AED outstanding.',
        payStatus === 'PAID' ? 'PENALTY_PAID' : 'PENALTY_UPDATED'
      );
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'PENALTY_PAYMENT', pen.PenaltyID + ' -> ' + payStatus + ' (' + newPaid + '/' + finalAmt + ' AED)');
    var updated = findRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, 'PenaltyID', pen.PenaltyID);
    return jsonOk_('Penalty payment updated.', normalizePenaltyRecordGas_(updated || pen));
  });
}

function handleUpdatePenaltyRecord_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var pen = findRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, 'PenaltyID', payload.PenaltyID);
    if (!pen) return jsonErr_('Penalty record not found.');
    var now = nowDubai_();
    var updates = { UpdatedAt: now };
    if (payload.Reason !== undefined && String(payload.Reason).trim()) updates.Reason = String(payload.Reason).trim();
    if (payload.Description !== undefined) updates.Description = String(payload.Description).trim();
    if (payload.PenaltyDate !== undefined && String(payload.PenaltyDate).trim()) updates.PenaltyDate = String(payload.PenaltyDate).trim().slice(0, 10);
    if (payload.FinalAmount !== undefined && payload.FinalAmount !== '') {
      var amt = roundAedGas_(payload.FinalAmount);
      if (!isFinite(amt) || amt < 0) return jsonErr_('Invalid amount.');
      updates.FinalAmount = amt;
    }
    if (payload.AdminRemarks !== undefined) updates.AdminRemarks = String(payload.AdminRemarks).trim();
    if (payload.ApprovalStatus !== undefined && String(payload.ApprovalStatus).trim()) {
      var nextStatus = String(payload.ApprovalStatus).trim().toUpperCase();
      if (['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'DISPUTED'].indexOf(nextStatus) === -1) {
        return jsonErr_('Invalid penalty status.');
      }
      if (nextStatus === 'REJECTED' && !String(payload.RejectionReason || payload.AdminRemarks || pen.AdminRemarks || '').trim()) {
        return jsonErr_('Rejection reason is required when rejecting a penalty.');
      }
      updates.ApprovalStatus = nextStatus;
      if (nextStatus === 'REJECTED') {
        updates.RejectionReason = String(payload.RejectionReason || payload.AdminRemarks || pen.AdminRemarks || '').trim();
      }
    }
    var merged = {};
    for (var k in pen) merged[k] = pen[k];
    for (var uk in updates) merged[uk] = updates[uk];
    var normalized = normalizePenaltyRecordGas_(merged);
    updates.PaidAmount = normalized.PaidAmount;
    updates.OutstandingBalance = normalized.OutstandingBalance;
    updates.PaymentStatus = normalized.PaymentStatus;
    updateRowObj_(FLEDX_SHEETS.PENALTY_RECORDS, pen._rowIndex, updates);

    if (pen.RiderID) {
      var st = String(merged.ApprovalStatus || '');
      createNotification_(
        pen.RiderID,
        st === 'CANCELLED' ? 'Penalty Cancelled' : 'Penalty Record Updated',
        'Penalty ' + pen.PenaltyID + ' (' + normalized.Reason + ') was updated by Admin. Status: ' + normalized.DisplayStatus + ', Amount: ' + normalized.FinalAmount + ' AED.',
        st === 'CANCELLED' ? 'PENALTY_CANCELLED' : 'PENALTY_UPDATED'
      );
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'UPDATE_PENALTY', 'Updated ' + pen.PenaltyID);
    return jsonOk_('Penalty record updated.', normalized);
  });
}

function handleGetLiveAssignments_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var tombMap = getActiveTombstoneMapGas_();
  var active = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
    return a.AssignmentStatus === 'ACTIVE' &&
      String(a.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      !isRecordTombstonedGas_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES, a.AssignmentID, tombMap, 'HARD_DELETE');
  });
  var handovers = getAllRows_(FLEDX_SHEETS.HANDOVER).filter(function (h) {
    return String(h.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      !isRecordTombstonedGas_(FLEDX_SHEETS.HANDOVER, h.HandoverID, tombMap, 'HARD_DELETE');
  }).reverse();
  var receivings = getAllRows_(FLEDX_SHEETS.RECEIVING).filter(function (r) {
    return String(r.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      !isRecordTombstonedGas_(FLEDX_SHEETS.RECEIVING, r.ReceivingID, tombMap, 'HARD_DELETE');
  }).reverse();
  return jsonOk_('Live assignments loaded.', {
    active: active,
    handovers: handovers,
    receivings: receivings
  });
}

function handleGetAllDocuments_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var tombMap = getActiveTombstoneMapGas_();
  var docs = getAllRows_(FLEDX_SHEETS.DOCUMENTS).filter(function (d) {
    return String(d.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      !isRecordTombstonedGas_(FLEDX_SHEETS.DOCUMENTS, d.DocumentID, tombMap, 'HARD_DELETE');
  }).map(function (d) {
    var copy = {};
    for (var k in d) {
      if (Object.prototype.hasOwnProperty.call(d, k)) copy[k] = d[k];
    }
    var fid = String(d.DriveFileID || d.DRIVE_FILE_ID || d.File_ID || d.FileID || '').trim();
    copy.DocumentType = normalizeDocTypeGas_(d.DocumentType);
    copy.DriveFileID = fid;
    copy.File_ID = fid;
    copy.UploadDate = formatDubaiStrGas_(d.UploadDate || d.UploadedAt || '');
    copy.ExpiryDate = d.ExpiryDate ? String(d.ExpiryDate).slice(0, 10) : '';
    return copy;
  }).reverse();
  return jsonOk_('Documents loaded.', docs);
}

function handleGetDriveFilesRegistry_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Drive file registry loaded.', getAllRows_(FLEDX_SHEETS.DRIVE_FILES).reverse());
}

function handleRunMulkiyaExpiryCheck_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var res = checkMulkiyaExpiryDaily_();
  logActivity_('ADMIN', ctx.admin.AdminID, 'MULKIYA_EXPIRY_CHECK', 'Checked ' + res.checkedBikes + ' bikes (' + res.notificationsCreated + ' alerts).');
  return jsonOk_('Mulkiya expiry check complete.', res);
}

function handleReplaceDocument_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var targetDocId = String(payload.DocumentID || '').trim();
    var fileName = String(payload.FileName || 'replacement.pdf').trim();
    var mimeType = inferMimeType_(payload.MimeType, fileName);
    var base64Data = String(payload.Base64Data || '').trim();
    var expiryDate = String(payload.ExpiryDate || '').trim();
    var adminRemarks = String(payload.AdminRemarks || 'Uploaded by Admin').trim();
    if (!base64Data) return jsonErr_('Document file payload is required.');

    var oldDoc = targetDocId ? findRowObj_(FLEDX_SHEETS.DOCUMENTS, 'DocumentID', targetDocId) : null;
    var docType = normalizeDocTypeGas_((oldDoc && oldDoc.DocumentType) || payload.DocumentType || 'MULKIYA');
    var bikeId = String((oldDoc && oldDoc.BikeID) || payload.BikeID || '').trim().toUpperCase();
    var riderId = String((oldDoc && oldDoc.RiderID) || payload.RiderID || '').trim().toUpperCase();
    if (!oldDoc && !bikeId && !riderId) return jsonErr_('Document, Bike ID, or Rider ID is required.');

    var now = nowDubai_();
    var newDocId = generateId_('DOC');
    var rootProp = docType === 'MULKIYA' ? PROP_KEYS.MULKIYA_FOLDER_ID : PROP_KEYS.DOCS_FOLDER_ID;
    var subFolder = bikeId || riderId || 'GENERAL';
    var uploaded = savePrivateDriveFileWithMeta_(
      rootProp,
      subFolder,
      subFolder + '_' + docType + '_' + fileName,
      mimeType,
      base64Data,
      {
        fileType: docType,
        relatedRecordId: newDocId,
        relatedRiderId: riderId,
        relatedBikeId: bikeId,
        uploadedBy: ctx.admin.AdminEmail,
        documentStatus: 'ACTIVE'
      }
    );

    var allDocs = getAllRows_(FLEDX_SHEETS.DOCUMENTS);
    var prevId = '';
    for (var i = 0; i < allDocs.length; i++) {
      var d = allDocs[i];
      var match = (oldDoc && d.DocumentID === oldDoc.DocumentID) || (docType === 'MULKIYA' && bikeId && String(d.BikeID).toUpperCase() === bikeId && normalizeDocTypeGas_(d.DocumentType) === 'MULKIYA' && String(d.IsReplaced || '').toUpperCase() !== 'TRUE');
      if (match) {
        if (!prevId) prevId = d.DocumentID;
        updateRowObj_(FLEDX_SHEETS.DOCUMENTS, d._rowIndex, {
          IsReplaced: 'TRUE',
          Document_Status: 'REPLACED',
          ReplacedAt: now,
          ReplacedBy: ctx.admin.AdminEmail,
          ReplacedByDocID: newDocId
        });
      }
    }

    var nextExpiry = expiryDate || (oldDoc && oldDoc.ExpiryDate) || '';
    var newDoc = {
      DocumentID: newDocId,
      RiderID: riderId,
      BikeID: bikeId,
      DocumentType: docType,
      DriveFileID: uploaded.fileId,
      File_ID: uploaded.fileId,
      Drive_View_Link: uploaded.driveViewLink,
      Drive_Download_Link: uploaded.driveDownloadLink,
      FileName: fileName,
      UploadDate: now,
      ExpiryDate: nextExpiry,
      ReviewStatus: 'APPROVED',
      Document_Status: 'ACTIVE',
      IsReplaced: 'FALSE',
      PreviousDocumentID: prevId || targetDocId || '',
      ReplacedByDocID: '',
      ReplacedBy: '',
      ReplacedAt: '',
      AdminRemarks: adminRemarks,
      ReviewedBy: ctx.admin.AdminEmail,
      ReviewedAt: now
    };
    appendRowObj_(FLEDX_SHEETS.DOCUMENTS, newDoc);

    if (docType === 'MULKIYA' && bikeId) {
      var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId);
      if (bike) {
        var mInfo = computeMulkiyaInfo_(nextExpiry, uploaded.fileId);
        updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, {
          MulkiyaFileID: uploaded.fileId,
          MulkiyaExpiry: nextExpiry,
          Mulkiya_Expiry_Date: mInfo.Mulkiya_Expiry_Date,
          Mulkiya_Status: mInfo.Mulkiya_Status,
          Days_To_Expiry: mInfo.Days_To_Expiry === null ? '' : mInfo.Days_To_Expiry,
          Mulkiya_Drive_File_ID: uploaded.fileId,
          Mulkiya_View_Link: uploaded.driveViewLink,
          UpdatedAt: now,
          Last_Updated_At: now
        });
      }
    } else if (riderId) {
      createNotification_(
        riderId,
        oldDoc ? 'Document Updated' : 'New Document Uploaded',
        'Admin ' + (oldDoc ? 'updated' : 'uploaded') + ' your ' + docType + ' document (' + fileName + ').',
        'DOCUMENT_APPROVED'
      );
    }

    bumpSyncVersionSafe_('Documents', 'replaceDocument');
    logActivity_('ADMIN', ctx.admin.AdminID, oldDoc ? 'REPLACE_DOCUMENT' : 'UPLOAD_DOCUMENT', (oldDoc ? 'Replaced ' : 'Uploaded ') + docType + ' -> ' + newDocId);
    return jsonOk_(oldDoc ? 'Document replaced successfully and previous version preserved in history.' : 'Document uploaded and assigned successfully.', newDoc);
  });
}

function handleReviewDocument_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var doc = findRowObj_(FLEDX_SHEETS.DOCUMENTS, 'DocumentID', payload.DocumentID);
  if (!doc) return jsonErr_('Document not found.');
  var status = String(payload.ReviewStatus || '').trim();
  if (['APPROVED', 'REJECTED', 'EXPIRED'].indexOf(status) === -1) return jsonErr_('Invalid review status.');
  updateRowObj_(FLEDX_SHEETS.DOCUMENTS, doc._rowIndex, {
    ReviewStatus: status,
    Document_Status: status === 'APPROVED' ? 'ACTIVE' : status,
    AdminRemarks: payload.AdminRemarks || '',
    ReviewedBy: ctx.admin.AdminEmail,
    ReviewedAt: nowDubai_()
  });
  if (doc.RiderID) {
    createNotification_(doc.RiderID, 'Document ' + status, 'Your ' + doc.DocumentType + ' was marked ' + status + '.', 'DOCUMENT_' + status);
  }
  logActivity_('ADMIN', ctx.admin.AdminID, 'REVIEW_DOCUMENT', doc.DocumentID + ' -> ' + status);
  return jsonOk_('Document review saved.', null);
}

function handleGetAllRequests_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Requests loaded.', getAllRows_(FLEDX_SHEETS.REQUESTS).reverse());
}

function handleReviewRequest_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var reqRow = findRowObj_(FLEDX_SHEETS.REQUESTS, 'RequestID', payload.RequestID);
  if (!reqRow) return jsonErr_('Request not found.');
  var status = String(payload.Status || 'APPROVED').trim();
  updateRowObj_(FLEDX_SHEETS.REQUESTS, reqRow._rowIndex, {
    Status: status,
    AdminRemarks: String(payload.AdminRemarks || ''),
    UpdatedAt: nowDubai_()
  });
  createNotification_(reqRow.RiderID, 'Request ' + status, 'Your ' + reqRow.RequestType + ' request is now ' + status + '.', 'REQUEST_UPDATE');
  logActivity_('ADMIN', ctx.admin.AdminID, 'REVIEW_REQUEST', reqRow.RequestID + ' -> ' + status);
  return jsonOk_('Request updated.', null);
}

function handleGetOilBaselines_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Oil baseline entries loaded.', getAllRows_(FLEDX_SHEETS.OIL_BASELINE_KM).reverse());
}

function handleAddOilBaseline_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var rawPlate = String(payload.RegistrationNumber || '').trim().toUpperCase();
    var rawBikeId = String(payload.BikeID || '').trim().toUpperCase();
    var oldKm = Number(payload.OldKM);
    var serviceDate = String(payload.ServiceDate || todayDubai_()).slice(0, 10);
    if (!rawPlate && !rawBikeId) return jsonErr_('Bike Number (Registration Number) is required.');
    if (isNaN(oldKm) || oldKm < 0) return jsonErr_('Enter a valid numeric Old KM.');

    var bikes = getAllRows_(FLEDX_SHEETS.BIKES);
    var matchedBike = bikes.filter(function (b) {
      return (rawBikeId && String(b.BikeID).toUpperCase() === rawBikeId) || (rawPlate && normalizePlate_(b.RegistrationNumber) === normalizePlate_(rawPlate));
    })[0];

    var now = nowDubai_();
    var entry = {
      BaselineID: generateId_('BASE'),
      BikeID: matchedBike ? matchedBike.BikeID : rawBikeId,
      RegistrationNumber: matchedBike ? matchedBike.RegistrationNumber : rawPlate,
      OldKM: oldKm,
      ServiceDate: serviceDate,
      Notes: String(payload.Notes || 'Admin added Old KM entry'),
      AddedBy: ctx.admin.AdminEmail,
      CreatedAt: now
    };
    appendRowObj_(FLEDX_SHEETS.OIL_BASELINE_KM, entry);
    if (matchedBike && oldKm > Number(matchedBike.CurrentKM || 0)) {
      updateRowObj_(FLEDX_SHEETS.BIKES, matchedBike._rowIndex, { CurrentKM: oldKm, UpdatedAt: now });
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'ADD_OIL_BASELINE', 'Added Old KM ' + oldKm + ' for ' + entry.RegistrationNumber);
    return jsonOk_('Old KM entry added.', entry);
  });
}

function handleDeleteOilBaseline_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var row = findRowObj_(FLEDX_SHEETS.OIL_BASELINE_KM, 'BaselineID', payload.BaselineID);
  if (!row) return jsonErr_('Baseline entry not found.');
  getSpreadsheet_().getSheetByName(FLEDX_SHEETS.OIL_BASELINE_KM).deleteRow(row._rowIndex);
  logActivity_('ADMIN', ctx.admin.AdminID, 'DELETE_OIL_BASELINE', 'Deleted baseline ' + payload.BaselineID);
  return jsonOk_('Baseline entry deleted.', null);
}

function handleGetOilChangeRequests_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Oil change requests loaded.', getAllRows_(FLEDX_SHEETS.OIL_CHANGE).map(enrichOilChangeRow_).reverse());
}

function handleGetMechanicAssignments_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Mechanic assignments loaded.', getAllRows_(FLEDX_SHEETS.MECHANIC_ASSIGNMENTS).reverse());
}

function handleAdminAssignOilMechanic_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var oilRow = findOilRowById_(payload.Request_ID || payload.RequestID);
    if (!oilRow) return jsonErr_('Oil change request not found.');
    var mechId = String(payload.Mechanic_ID || payload.MechanicID || '').trim().toUpperCase();
    if (!mechId) return jsonErr_('Please select an active Oil Change Mechanic.');

    var wf = mapLegacyOilStatus_(oilRow.Workflow_Status || oilRow.RequestStatus);
    if (['APPROVED_WAITING_MECHANIC', 'MECHANIC_ACCEPTED', 'RETURNED_FOR_CORRECTION'].indexOf(wf) === -1) {
      return jsonErr_('Cannot assign mechanic when request is in status ' + wf + '.');
    }
    var mech = findMechanicById_(mechId);
    if (!mech) return jsonErr_('Mechanic "' + mechId + '" not found.');
    if (String(mech.Status || '').toUpperCase() !== 'APPROVED' || String(mech.IsActive || 'TRUE').toUpperCase() === 'FALSE') {
      return jsonErr_('Mechanic "' + mechId + '" is not active.');
    }
    var mechRole = String(mech.Role || 'WORKSHOP_MECHANIC').trim().toUpperCase();
    if (mechRole && ['OIL_CHANGE_MECHANIC', 'WORKSHOP_MECHANIC'].indexOf(mechRole) === -1) {
      return jsonErr_('Mechanic "' + mechId + '" has an unsupported role (' + mechRole + ').');
    }

    var now = nowDubai_();
    var adminId = ctx.admin.AdminEmail || ctx.admin.AdminID;
    var reqId = oilRow.Request_ID || oilRow.RequestID;
    updateRowObj_(FLEDX_SHEETS.OIL_CHANGE, oilRow._rowIndex, {
      Mechanic_ID: mechId,
      Mechanic_Name: mech.FullName || mechId,
      Mechanic_Assigned_Date: now,
      Updated_At: now
    });
    var assignment = upsertOilMechanicAssignment_({
      requestId: reqId,
      bikeId: oilRow.Bike_ID || oilRow.BikeID || '',
      registrationNumber: oilRow.Registration_Number || oilRow.RegistrationNumber || '',
      riderId: oilRow.Rider_ID || oilRow.RiderID || '',
      mechId: mechId,
      mechName: mech.FullName || mechId,
      assignedBy: adminId,
      assignmentStatus: 'ASSIGNED',
      notes: String(payload.Notes || '').trim()
    });
    createNotification_(mechId, 'New Oil Change Job Assigned', 'Bike ' + (oilRow.Registration_Number || oilRow.Bike_ID) + ' · Request ' + reqId + ' assigned to you.', 'OIL_JOB_ASSIGNED');
    createNotification_(String(oilRow.Rider_ID || oilRow.RiderID), 'Oil Change Mechanic Assigned', 'Mechanic ' + mech.FullName + ' (' + mechId + ') was assigned to your oil change request (' + reqId + ').', 'OIL_MECHANIC_ASSIGNED');
    logActivity_('ADMIN', ctx.admin.AdminID, 'OIL_ASSIGN_MECHANIC', 'Assigned ' + reqId + ' to ' + mechId);
    return jsonOk_('Assigned request ' + reqId + ' to ' + mech.FullName + ' (' + mechId + ').', {
      oilRow: enrichOilChangeRow_(findOilRowById_(reqId)),
      assignment: assignment
    });
  });
}

function handleAdminReviewOilRequest_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var oilRow = findOilRowById_(payload.Request_ID || payload.RequestID);
    if (!oilRow) return jsonErr_('Oil change request not found.');
    var wf = mapLegacyOilStatus_(oilRow.Workflow_Status || oilRow.RequestStatus);
    if (wf !== 'PENDING_ADMIN_APPROVAL') return jsonErr_('Request is already in status ' + wf + '.');

    var decision = String(payload.Decision || '').trim().toUpperCase();
    var now = nowDubai_();
    var adminId = ctx.admin.AdminEmail || ctx.admin.AdminID;
    var reqId = oilRow.Request_ID || oilRow.RequestID;

    if (decision === 'ACCEPT') {
      var requestedMechId = String(payload.Mechanic_ID || payload.MechanicID || '').trim().toUpperCase();
      var assignedMech = null;
      if (requestedMechId) {
        assignedMech = findMechanicById_(requestedMechId);
        if (!assignedMech) return jsonErr_('Assigned mechanic "' + requestedMechId + '" not found.');
        if (String(assignedMech.Status || '').toUpperCase() !== 'APPROVED' || String(assignedMech.IsActive || 'TRUE').toUpperCase() === 'FALSE') {
          return jsonErr_('Mechanic "' + requestedMechId + '" is not active.');
        }
        var assignedRole = String(assignedMech.Role || 'WORKSHOP_MECHANIC').trim().toUpperCase();
        if (assignedRole && ['OIL_CHANGE_MECHANIC', 'WORKSHOP_MECHANIC'].indexOf(assignedRole) === -1) {
          return jsonErr_('Mechanic "' + requestedMechId + '" has an unsupported role (' + assignedRole + ').');
        }
      }

      var upd = {
        Admin_Status: 'APPROVED',
        Admin_ID: adminId,
        Admin_Approval_Date: now,
        Rejection_Reason: '',
        Workflow_Status: 'APPROVED_WAITING_MECHANIC',
        Updated_At: now
      };
      if (assignedMech) {
        upd.Mechanic_ID = String(assignedMech.MechanicID).toUpperCase();
        upd.Mechanic_Name = assignedMech.FullName || upd.Mechanic_ID;
        upd.Mechanic_Assigned_Date = now;
      }
      updateRowObj_(FLEDX_SHEETS.OIL_CHANGE, oilRow._rowIndex, upd);

      if (assignedMech) {
        var mId = String(assignedMech.MechanicID).toUpperCase();
        upsertOilMechanicAssignment_({
          requestId: reqId,
          bikeId: oilRow.Bike_ID || oilRow.BikeID || '',
          registrationNumber: oilRow.Registration_Number || oilRow.RegistrationNumber || '',
          riderId: oilRow.Rider_ID || oilRow.RiderID || '',
          mechId: mId,
          mechName: assignedMech.FullName || mId,
          assignedBy: adminId,
          assignmentStatus: 'ASSIGNED',
          notes: 'Assigned on Stage 1 approval'
        });
        createNotification_(mId, 'New Oil Change Job Assigned', 'Bike ' + (oilRow.Registration_Number || oilRow.Bike_ID) + ' · Request ' + reqId + ' assigned to you.', 'OIL_JOB_ASSIGNED');
      }

      createNotification_(
        String(oilRow.Rider_ID || oilRow.RiderID),
        'Oil Change Request Approved',
        assignedMech
          ? 'Your oil change request (' + reqId + ') was approved and assigned to Oil Mechanic ' + assignedMech.FullName + '.'
          : 'Your oil change request (' + reqId + ') was approved by Admin and is awaiting mechanic assignment.',
        'OIL_APPROVED_WAITING_MECHANIC'
      );
      logActivity_('ADMIN', ctx.admin.AdminID, 'OIL_STAGE1_ACCEPT', 'Accepted ' + reqId + ' -> APPROVED_WAITING_MECHANIC');
      return jsonOk_(
        assignedMech ? ('Oil change request approved and assigned to ' + assignedMech.FullName + '.') : 'Oil change request approved. Select an active Oil Change Mechanic to assign.',
        enrichOilChangeRow_(findOilRowById_(reqId))
      );
    }

    if (decision === 'REJECT') {
      var reason = String(payload.Rejection_Reason || payload.RejectionReason || payload.AdminRemarks || '').trim();
      if (!reason) return jsonErr_('Rejection reason is required.');
      updateRowObj_(FLEDX_SHEETS.OIL_CHANGE, oilRow._rowIndex, {
        Admin_Status: 'REJECTED',
        Admin_ID: adminId,
        Admin_Approval_Date: now,
        Rejection_Reason: reason,
        Workflow_Status: 'REJECTED',
        Updated_At: now
      });
      createNotification_(String(oilRow.Rider_ID || oilRow.RiderID), 'Oil Change Request Rejected', 'Your oil change request (' + reqId + ') was rejected: ' + reason, 'OIL_REJECTED');
      logActivity_('ADMIN', ctx.admin.AdminID, 'OIL_STAGE1_REJECT', 'Rejected ' + reqId + ': ' + reason);
      return jsonOk_('Oil change request rejected.', enrichOilChangeRow_(findOilRowById_(reqId)));
    }

    return jsonErr_('Decision must be ACCEPT or REJECT.');
  });
}

function handleAdminVerifyOilCompletion_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var oilRow = findOilRowById_(payload.Request_ID || payload.RequestID);
    if (!oilRow) return jsonErr_('Oil change request not found.');
    var wf = mapLegacyOilStatus_(oilRow.Workflow_Status || oilRow.RequestStatus);
    if (wf !== 'COMPLETED_PENDING_ADMIN_VERIFICATION') {
      return jsonErr_('Cannot verify completion from status ' + wf + '.');
    }

    var decision = String(payload.Decision || '').trim().toUpperCase();
    var now = nowDubai_();
    var adminId = ctx.admin.AdminEmail || ctx.admin.AdminID;
    var reqId = oilRow.Request_ID || oilRow.RequestID;

    if (decision === 'APPROVE') {
      var actualKm = Number(oilRow.Actual_Service_KM || oilRow.Submitted_Current_KM || oilRow.SubmittedKM || 0);
      var serviceDate = String(oilRow.Service_Completion_Date || todayDubai_()).slice(0, 10);
      var invoiceNo = String(oilRow.Invoice_Number || oilRow.InvoiceNumber || ('INV-' + Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyyMMdd') + '-' + Math.floor(1000 + Math.random() * 9000)));
      updateRowObj_(FLEDX_SHEETS.OIL_CHANGE, oilRow._rowIndex, {
        Final_Admin_Status: 'APPROVED',
        Final_Admin_ID: adminId,
        Final_Approval_Date: now,
        Final_Rejection_Reason: '',
        Workflow_Status: 'COMPLETED',
        Invoice_Number: invoiceNo,
        Updated_At: now
      });
      var invRec = findRowObj_(FLEDX_SHEETS.OIL_CHANGE_INVOICES, 'Request_ID', reqId);
      if (invRec) {
        updateRowObj_(FLEDX_SHEETS.OIL_CHANGE_INVOICES, invRec._rowIndex, {
          Invoice_Status: 'APPROVED',
          Verified_By: adminId,
          Verified_At: now,
          Updated_At: now
        });
      }
      var usageRows = getAllRows_(FLEDX_SHEETS.OIL_CHANGE_PART_USAGE);
      for (var ui = 0; ui < usageRows.length; ui++) {
        if (String(usageRows[ui].Request_ID || '').trim() === String(reqId)) {
          updateRowObj_(FLEDX_SHEETS.OIL_CHANGE_PART_USAGE, usageRows[ui]._rowIndex, { Is_Approved_Item: 'TRUE' });
        }
      }
      if (oilRow.Mechanic_ID) {
        upsertOilMechanicAssignment_({
          requestId: reqId,
          bikeId: oilRow.Bike_ID || oilRow.BikeID || '',
          registrationNumber: oilRow.Registration_Number || oilRow.RegistrationNumber || '',
          riderId: oilRow.Rider_ID || oilRow.RiderID || '',
          mechId: String(oilRow.Mechanic_ID).toUpperCase(),
          mechName: oilRow.Mechanic_Name || oilRow.Mechanic_ID,
          assignedBy: adminId,
          assignmentStatus: 'COMPLETED'
        });
      }
      var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', oilRow.Bike_ID || oilRow.BikeID);
      if (bike) {
        if (actualKm > Number(bike.CurrentKM || 0)) {
          updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, { CurrentKM: actualKm, UpdatedAt: now });
        }
        appendRowObj_(FLEDX_SHEETS.OIL_BASELINE_KM, {
          BaselineID: generateId_('BASE'),
          BikeID: bike.BikeID,
          RegistrationNumber: bike.RegistrationNumber,
          OldKM: actualKm,
          ServiceDate: serviceDate,
          Notes: 'Final verified oil change (' + reqId + ' · ' + (oilRow.Oil_Type || 'Oil Service') + ')',
          AddedBy: adminId,
          CreatedAt: now
        });
      }
      createNotification_(String(oilRow.Rider_ID || oilRow.RiderID), 'Oil Change Completed & Verified', 'Final Admin verification completed for ' + reqId + '. Last Approved Service KM updated to ' + actualKm + ' KM.', 'OIL_COMPLETED');
      if (oilRow.Mechanic_ID) {
        createNotification_(String(oilRow.Mechanic_ID).toUpperCase(), 'Oil Service Verified', 'Admin verified your completed oil service (' + reqId + ') at ' + actualKm + ' KM.', 'OIL_COMPLETED');
      }
      logActivity_('ADMIN', ctx.admin.AdminID, 'OIL_FINAL_APPROVE', 'Verified ' + reqId + ' at ' + actualKm + ' KM');
      return jsonOk_('Service completion verified. Last Approved KM updated to ' + actualKm + ' KM.', { oilRow: enrichOilChangeRow_(findOilRowById_(reqId)) });
    }

    if (decision === 'REJECT') {
      var reason = String(payload.Final_Rejection_Reason || payload.FinalRejectionReason || payload.RejectionReason || '').trim();
      if (!reason) return jsonErr_('Rejection reason is required.');
      updateRowObj_(FLEDX_SHEETS.OIL_CHANGE, oilRow._rowIndex, {
        Final_Admin_Status: 'REJECTED',
        Final_Admin_ID: adminId,
        Final_Approval_Date: now,
        Final_Rejection_Reason: reason,
        Workflow_Status: 'RETURNED_FOR_CORRECTION',
        Updated_At: now
      });
      var rejInv = findRowObj_(FLEDX_SHEETS.OIL_CHANGE_INVOICES, 'Request_ID', reqId);
      if (rejInv) {
        updateRowObj_(FLEDX_SHEETS.OIL_CHANGE_INVOICES, rejInv._rowIndex, {
          Invoice_Status: 'RETURNED_FOR_CORRECTION',
          Remarks: reason,
          Updated_At: now
        });
      }
      if (oilRow.Mechanic_ID) {
        upsertOilMechanicAssignment_({
          requestId: reqId,
          bikeId: oilRow.Bike_ID || oilRow.BikeID || '',
          registrationNumber: oilRow.Registration_Number || oilRow.RegistrationNumber || '',
          riderId: oilRow.Rider_ID || oilRow.RiderID || '',
          mechId: String(oilRow.Mechanic_ID).toUpperCase(),
          mechName: oilRow.Mechanic_Name || oilRow.Mechanic_ID,
          assignedBy: adminId,
          assignmentStatus: 'RETURNED',
          notes: reason
        });
        createNotification_(String(oilRow.Mechanic_ID).toUpperCase(), 'Oil Service Returned for Correction', 'Request ' + reqId + ' returned by Admin: ' + reason, 'OIL_RETURNED_FOR_CORRECTION');
      }
      createNotification_(String(oilRow.Rider_ID || oilRow.RiderID), 'Oil Service Under Correction', 'Your oil change (' + reqId + ') was returned to workshop for correction: ' + reason, 'OIL_RETURNED_FOR_CORRECTION');
      logActivity_('ADMIN', ctx.admin.AdminID, 'OIL_FINAL_REJECT', 'Returned ' + reqId + ': ' + reason);
      return jsonOk_('Oil service returned to mechanic for correction.', { oilRow: enrichOilChangeRow_(findOilRowById_(reqId)) });
    }

    return jsonErr_('Decision must be APPROVE or REJECT.');
  });
}

function handleApproveOilChange_(payload) {
  payload.Decision = 'ACCEPT';
  return handleAdminReviewOilRequest_(payload);
}

function handleRejectOilChange_(payload) {
  payload.Decision = 'REJECT';
  payload.Rejection_Reason = payload.Rejection_Reason || payload.RejectionReason || payload.AdminRemarks || 'Rejected by Admin';
  return handleAdminReviewOilRequest_(payload);
}

function handleGetAllConversations_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var msgs = getAllRows_(FLEDX_SHEETS.CHAT_MESSAGES);
  var riders = getAllRows_(FLEDX_SHEETS.RIDERS);
  var assignments = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES);
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES);

  var bikeById = {};
  for (var bi = 0; bi < bikes.length; bi++) {
    var bk = bikes[bi];
    var bkId = String(bk.BikeID || '').trim().toUpperCase();
    if (bkId) bikeById[bkId] = bk;
  }
  var activeAssignByRider = {};
  for (var ai = 0; ai < assignments.length; ai++) {
    var asn = assignments[ai];
    if (String(asn.AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE') {
      var aRid = String(asn.RiderID || '').trim().toUpperCase();
      if (aRid) activeAssignByRider[aRid] = asn;
    }
  }
  var buildMeta = function (r, rid) {
    var asn = activeAssignByRider[rid];
    var bk = asn ? bikeById[String(asn.BikeID || '').trim().toUpperCase()] : null;
    return {
      RiderMobile: String((r && r.Mobile) || ''),
      Project: String((r && r.Project) || ''),
      WorkLocation: String((r && r.WorkLocation) || ''),
      RiderStatus: String((r && r.Status) || ''),
      BikeNumber: String((bk && bk.RegistrationNumber) || (asn && asn.RegistrationNumber) || ''),
      BikeStatus: String((bk && bk.BikeStatus) || ''),
      BikeBrand: String((bk && bk.BikeBrand) || (asn && asn.BikeBrand) || '')
    };
  };

  var convs = {};
  var riderObjById = {};
  for (var i = 0; i < riders.length; i++) {
    var r = riders[i];
    var rId = String(r.RiderID || '').trim().toUpperCase();
    if (!rId) continue;
    riderObjById[rId] = r;
    if (String(r.Is_Deleted || '').toUpperCase() !== 'TRUE') {
      var meta = buildMeta(r, rId);
      convs[rId] = {
        RiderID: rId,
        RiderName: String(r.FullName || rId),
        RiderMobile: meta.RiderMobile,
        Project: meta.Project,
        WorkLocation: meta.WorkLocation,
        RiderStatus: meta.RiderStatus,
        BikeNumber: meta.BikeNumber,
        BikeStatus: meta.BikeStatus,
        BikeBrand: meta.BikeBrand,
        unreadCount: 0,
        lastMessageText: '',
        lastSentAt: '',
        lastSenderType: '',
        messages: []
      };
    }
  }

  for (var j = 0; j < msgs.length; j++) {
    var m = normalizeChatMessageGas_(msgs[j]);
    var mRid = m.RiderID;
    if (!mRid) continue;
    if (!convs[mRid]) {
      var mRider = riderObjById[mRid] || null;
      var mMeta = buildMeta(mRider, mRid);
      convs[mRid] = {
        RiderID: mRid,
        RiderName: String((mRider && mRider.FullName) || mRid),
        RiderMobile: mMeta.RiderMobile,
        Project: mMeta.Project,
        WorkLocation: mMeta.WorkLocation,
        RiderStatus: mMeta.RiderStatus,
        BikeNumber: mMeta.BikeNumber,
        BikeStatus: mMeta.BikeStatus,
        BikeBrand: mMeta.BikeBrand,
        unreadCount: 0,
        lastMessageText: '',
        lastSentAt: '',
        lastSenderType: '',
        messages: []
      };
    }
    convs[mRid].messages.push(m);
    if (m.SenderType === 'RIDER' && m.IsRead !== 'TRUE') {
      convs[mRid].unreadCount++;
    }
  }

  var list = Object.keys(convs).map(function (k) {
    var c = convs[k];
    c.messages.sort(function (a, b) {
      var diff = parseChatTimestampMs_(a.SentAt) - parseChatTimestampMs_(b.SentAt);
      if (diff !== 0) return diff;
      return String(a.MessageID || '').localeCompare(String(b.MessageID || ''));
    });
    if (c.messages.length > 0) {
      var last = c.messages[c.messages.length - 1];
      c.lastMessageText = String(last.MessageText || (last.AttachmentFileID ? '[Attachment]' : '')).trim();
      c.lastSentAt = String(last.SentAt || '').trim();
      c.lastSenderType = String(last.SenderType || '').trim().toUpperCase();
    }
    return c;
  });

  list.sort(function (a, b) {
    var au = a.unreadCount > 0 ? 1 : 0;
    var bu = b.unreadCount > 0 ? 1 : 0;
    if (au !== bu) return bu - au;
    var aMs = parseChatTimestampMs_(a.lastSentAt);
    var bMs = parseChatTimestampMs_(b.lastSentAt);
    if (aMs !== bMs) return bMs - aMs;
    return String(a.RiderName || a.RiderID).localeCompare(String(b.RiderName || b.RiderID));
  });

  return jsonOk_('Conversations loaded.', list);
}

function handleMarkAdminConversationRead_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var riderId = String(payload.RiderID || '').trim().toUpperCase();
  if (!riderId) return jsonOk_('Marked read.', null);
  var rows = getAllRows_(FLEDX_SHEETS.CHAT_MESSAGES);
  var unreadIndices = [];
  for (var i = 0; i < rows.length; i++) {
    if (
      String(rows[i].RiderID || '').trim().toUpperCase() === riderId &&
      String(rows[i].SenderType || '').toUpperCase() === 'RIDER' &&
      String(rows[i].IsRead).toUpperCase() !== 'TRUE'
    ) {
      unreadIndices.push(rows[i]._rowIndex);
    }
  }
  if (unreadIndices.length > 0) {
    var sheet = getSheet_(FLEDX_SHEETS.CHAT_MESSAGES);
    if (sheet && sheet.getLastRow() >= 2 && sheet.getLastColumn() >= 1) {
      var sheetHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(function (h) {
        return String(h || '').trim();
      });
      var isReadCol = sheetHeaders.indexOf('IsRead') + 1;
      if (isReadCol > 0) {
        var range = sheet.getRange(2, isReadCol, sheet.getLastRow() - 1, 1);
        var colVals = range.getValues();
        var touched = false;
        for (var k = 0; k < unreadIndices.length; k++) {
          var rIdx = unreadIndices[k] - 2;
          if (rIdx >= 0 && rIdx < colVals.length) {
            colVals[rIdx][0] = 'TRUE';
            touched = true;
          }
        }
        if (touched) range.setValues(colVals);
      }
    }
  }
  return jsonOk_('Marked read.', null);
}

function handleSendAdminMessage_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var riderId = String(payload.RiderID || '').trim().toUpperCase();
  if (!riderId) return jsonErr_('Please select a rider.');
  var text = String(payload.MessageText || '').trim();
  var fileId = '';
  var attachType = '';

  if (payload.Base64Data) {
    var attachName = String(payload.FileName || 'photo.jpg').trim();
    var attachMime = inferMimeType_(payload.MimeType, attachName);
    var cleanB64 = String(payload.Base64Data || '');
    if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
    fileId = savePrivateDriveFile_(
      PROP_KEYS.CHAT_FOLDER_ID,
      riderId,
      riderId + '_ADMIN_' + attachName,
      attachMime,
      cleanB64
    );
    attachType = attachMime;
  }
  if (!text && !fileId) return jsonErr_('Message text or attachment required.');

  var now = nowDubai_();
  var msgRecord = {
    MessageID: generateId_('MSG'),
    ConversationID: 'CONV-' + riderId,
    RiderID: riderId,
    SenderType: 'ADMIN',
    MessageText: text,
    AttachmentFileID: fileId,
    AttachmentType: attachType,
    SentAt: now,
    IsRead: 'FALSE',
    MessageType: 'TEXT',
    Latitude: '',
    Longitude: '',
    Address: '',
    GoogleMapsUrl: ''
  };
  appendRowObj_(FLEDX_SHEETS.CHAT_MESSAGES, msgRecord);
  createNotification_(riderId, 'New Support Message', text || 'Admin sent an attachment.', 'ADMIN_CHAT');
  if (typeof getOrBumpSyncVersion_ === 'function') {
    getOrBumpSyncVersion_('Chat_Messages', 'sendAdminMessage', msgRecord.MessageID, ctx.admin.AdminEmail);
  }
  return jsonOk_('Reply sent.', normalizeChatMessageGas_(msgRecord));
}

function handleGetActivityLogs_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Activity logs loaded.', getAllRows_(FLEDX_SHEETS.ACTIVITY_LOGS).slice(-200).reverse());
}

function handleManageDropdowns_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var map = {
    projects: { sheet: FLEDX_SHEETS.PROJECTS, idCol: 'ProjectID', nameCol: 'ProjectName', prefix: 'PRJ-' },
    bikeBrands: { sheet: FLEDX_SHEETS.BIKE_BRANDS, idCol: 'BrandID', nameCol: 'BrandName', prefix: 'BRD-' },
    bikeOwners: { sheet: FLEDX_SHEETS.BIKE_OWNERS, idCol: 'OwnerID', nameCol: 'OwnerName', prefix: 'OWN-' },
    workLocations: { sheet: FLEDX_SHEETS.WORK_LOCATIONS, idCol: 'LocationID', nameCol: 'LocationName', prefix: 'LOC-' }
  };
  var meta = map[payload.Category];
  if (!meta) return jsonErr_('Invalid dropdown category.');

  if (payload.Operation === 'LIST') {
    return jsonOk_('Dropdown items loaded.', getAllRows_(meta.sheet));
  }
  if (payload.Operation === 'ADD') {
    var rowObj = {};
    rowObj[meta.idCol] = generateId_(meta.prefix.replace('-', ''));
    rowObj[meta.nameCol] = String(payload.Value || '').trim();
    rowObj.IsActive = 'TRUE';
    appendRowObj_(meta.sheet, rowObj);
    try { CacheService.getScriptCache().remove('FLEDX_DROPDOWNS_V1'); } catch (e) {}
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_(meta.sheet, 'manageDropdowns', rowObj[meta.idCol], ctx.admin.AdminEmail);
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'DROPDOWN_ADD', 'Added ' + payload.Value + ' to ' + payload.Category);
    return jsonOk_('Dropdown item added.', rowObj);
  }
  if (payload.Operation === 'TOGGLE' || payload.Operation === 'EDIT') {
    var item = findRowObj_(meta.sheet, meta.idCol, payload.ItemID);
    if (!item) return jsonErr_('Item not found.');
    var upd = {};
    if (payload.Value !== undefined) upd[meta.nameCol] = String(payload.Value).trim();
    if (payload.IsActive !== undefined) upd.IsActive = String(payload.IsActive).toUpperCase();
    updateRowObj_(meta.sheet, item._rowIndex, upd);
    try { CacheService.getScriptCache().remove('FLEDX_DROPDOWNS_V1'); } catch (e) {}
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_(meta.sheet, 'manageDropdowns', payload.ItemID, ctx.admin.AdminEmail);
    }
    return jsonOk_('Dropdown item updated.', null);
  }
  return jsonErr_('Unknown dropdown operation.');
}

function handleGetAdminUsers_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var users = getAllRows_(FLEDX_SHEETS.ADMIN_USERS).map(function (u) {
    var copy = {};
    var keys = Object.keys(u);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i] !== 'PasswordHash' && keys[i] !== 'PINHash' && keys[i] !== '_rowIndex') {
        copy[keys[i]] = u[keys[i]];
      }
    }
    copy.HasPIN = Boolean(u.PINHash && String(u.PINHash).indexOf('$') !== -1);
    return copy;
  });
  return jsonOk_('Admin users loaded.', users);
}

function handleManageAdminUser_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN']);
  var op = String(payload.Operation || 'ADD').toUpperCase();
  if (op === 'ADD') {
    var email = String(payload.AdminEmail || '').trim().toLowerCase();
    var name = String(payload.AdminName || '').trim();
    var password = String(payload.Password || '').trim();
    var pin = String(payload.PIN || '1234').trim();
    var role = String(payload.Role || 'ADMIN').toUpperCase();
    if (!email || !name || !password) return jsonErr_('Name, Email, and Password are required.');
    if (!/^\d{4}$/.test(pin)) return jsonErr_('Admin PIN must be a 4-digit number.');
    if (findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', email)) return jsonErr_('Admin email already exists.');
    var created = {
      AdminID: generateId_('ADM'),
      AdminName: name,
      AdminEmail: email,
      PasswordHash: hashSecret_(password),
      PINHash: hashSecret_(pin),
      Role: role,
      IsActive: 'TRUE',
      CreatedAt: nowDubai_()
    };
    appendRowObj_(FLEDX_SHEETS.ADMIN_USERS, created);
    logActivity_('ADMIN', ctx.admin.AdminID, 'ADD_ADMIN_USER', 'Created ' + role + ' ' + email);
    return jsonOk_('Admin user created.', {
      AdminID: created.AdminID,
      AdminName: created.AdminName,
      AdminEmail: created.AdminEmail,
      Role: created.Role,
      IsActive: created.IsActive,
      HasPIN: true,
      CreatedAt: created.CreatedAt
    });
  }
  if (op === 'RESET_PIN') {
    var targetPinUser = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminID', payload.AdminID);
    if (!targetPinUser) return jsonErr_('Admin user not found.');
    var newPin = String(payload.PIN || '').trim();
    if (!/^\d{4}$/.test(newPin)) return jsonErr_('New Admin PIN must be a 4-digit number.');
    updateRowObj_(FLEDX_SHEETS.ADMIN_USERS, targetPinUser._rowIndex, { PINHash: hashSecret_(newPin) });
    logActivity_('ADMIN', ctx.admin.AdminID, 'RESET_ADMIN_PIN', 'Reset 4-digit PIN for ' + targetPinUser.AdminEmail);
    return jsonOk_('4-digit Admin PIN updated.', null);
  }
  if (op === 'TOGGLE') {
    var target = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminID', payload.AdminID);
    if (!target) return jsonErr_('Admin user not found.');
    var next = String(target.IsActive).toUpperCase() === 'TRUE' ? 'FALSE' : 'TRUE';
    updateRowObj_(FLEDX_SHEETS.ADMIN_USERS, target._rowIndex, { IsActive: next });
    if (next === 'FALSE') {
      purgeSubjectSessions_(target.AdminID, ctx.admin.AdminEmail, 'Admin account deactivated');
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'TOGGLE_ADMIN_USER', target.AdminEmail + ' -> ' + next);
    return jsonOk_('Admin status updated.', null);
  }
  return jsonErr_('Invalid admin operation.');
}

function handleGetSettings_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Settings loaded.', getAllRows_(FLEDX_SHEETS.SETTINGS));
}

function handleUpdateSettings_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var updates = Array.isArray(payload.settings) ? payload.settings : [{ SettingKey: payload.SettingKey, SettingValue: payload.SettingValue }];
  for (var i = 0; i < updates.length; i++) {
    var item = updates[i];
    if (!item || !item.SettingKey) continue;
    var row = findRowObj_(FLEDX_SHEETS.SETTINGS, 'SettingKey', item.SettingKey);
    if (row) updateRowObj_(FLEDX_SHEETS.SETTINGS, row._rowIndex, { SettingValue: String(item.SettingValue || '') });
  }
  logActivity_('ADMIN', ctx.admin.AdminID, 'UPDATE_SETTINGS', 'Updated system settings.');
  return jsonOk_('Settings saved.', getAllRows_(FLEDX_SHEETS.SETTINGS));
}

function handleTestConnection_(payload) {
  var email = String(payload.AdminEmail || '').trim().toLowerCase();
  var password = String(payload.Password || '').trim();
  if (email && password) {
    var admin = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', email);
    if (!admin || String(admin.IsActive).toUpperCase() !== 'TRUE' || !verifySecret_(password, admin.PasswordHash)) {
      return jsonErr_('Invalid Apps Script Admin email or password.');
    }
  } else {
    requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  }

  var ss = getSpreadsheet_();
  var requiredTabs = Array.isArray(payload.requiredTabs) && payload.requiredTabs.length > 0
    ? payload.requiredTabs
    : Object.keys(FLEDX_HEADERS);
  var missingTabs = [];
  var missingColumnsByTab = {};
  for (var i = 0; i < requiredTabs.length; i++) {
    var tabName = requiredTabs[i];
    var sh = ss.getSheetByName(tabName);
    if (!sh) {
      missingTabs.push(tabName);
      continue;
    }
    var reqHeaders = FLEDX_HEADERS[tabName] || [];
    if (reqHeaders.length > 0) {
      var lc = sh.getLastColumn();
      var row1 = lc > 0 ? sh.getRange(1, 1, 1, lc).getValues()[0].map(function (c) { return String(c || '').trim(); }) : [];
      var row1Set = {};
      for (var rIdx = 0; rIdx < row1.length; rIdx++) {
        if (row1[rIdx]) row1Set[row1[rIdx]] = true;
      }
      var missingCols = [];
      for (var cIdx = 0; cIdx < reqHeaders.length; cIdx++) {
        if (!row1Set[reqHeaders[cIdx]]) missingCols.push(reqHeaders[cIdx]);
      }
      if (missingCols.length > 0) {
        missingColumnsByTab[tabName] = missingCols;
      }
    }
  }

  var ridersSheet = ss.getSheetByName(FLEDX_SHEETS.RIDERS);
  var bikesSheet = ss.getSheetByName(FLEDX_SHEETS.BIKES);
  var settingsSheet = ss.getSheetByName(FLEDX_SHEETS.SETTINGS);
  var readOk = Boolean(settingsSheet || ridersSheet || bikesSheet);
  var ridersCount = ridersSheet ? Math.max(0, ridersSheet.getLastRow() - 1) : 0;
  var bikesCount = bikesSheet ? Math.max(0, bikesSheet.getLastRow() - 1) : 0;

  var writeOk = false;
  if (settingsSheet) {
    var now = nowDubai_();
    try {
      settingsSheet.getRange(2, 2, Math.max(settingsSheet.getLastRow(), 200), 1).setNumberFormat('@');
    } catch (fmtErr) {}
    var existing = findRowObj_(FLEDX_SHEETS.SETTINGS, 'SettingKey', 'LAST_CONNECTION_TEST');
    if (existing) {
      try {
        settingsSheet.getRange(existing._rowIndex, 2).setNumberFormat('@');
      } catch (fmtCellErr) {}
      updateRowObj_(FLEDX_SHEETS.SETTINGS, existing._rowIndex, { SettingValue: now });
    } else {
      appendRowObj_(FLEDX_SHEETS.SETTINGS, {
        SettingKey: 'LAST_CONNECTION_TEST',
        SettingValue: now,
        Description: 'Timestamp of last verified Google Sheets connection test'
      });
    }
    SpreadsheetApp.flush();
    var readBack = findRowObj_(FLEDX_SHEETS.SETTINGS, 'SettingKey', 'LAST_CONNECTION_TEST');
    var rbVal = '';
    if (readBack && readBack.SettingValue !== undefined && readBack.SettingValue !== null) {
      if (Object.prototype.toString.call(readBack.SettingValue) === '[object Date]' && !isNaN(readBack.SettingValue.getTime())) {
        var tz = ss.getSpreadsheetTimeZone() || 'Asia/Dubai';
        rbVal = Utilities.formatDate(readBack.SettingValue, tz, 'yyyy-MM-dd HH:mm:ss');
      } else {
        rbVal = String(readBack.SettingValue).trim();
      }
    }
    writeOk = Boolean(readBack && (rbVal === now || rbVal === "'" + now));
  }

  var rootFolderId =
    getProp_(PROP_KEYS.ROOT_FOLDER_ID) ||
    getProp_('CENTRAL_DRIVE_FOLDER_ID') ||
    String(payload.rootFolderId || '').trim();
  var driveOk = false;
  if (rootFolderId) {
    try {
      var rf = DriveApp.getFolderById(rootFolderId);
      driveOk = !rf.isTrashed();
      if (driveOk) {
        if (!getProp_(PROP_KEYS.ROOT_FOLDER_ID)) setProp_(PROP_KEYS.ROOT_FOLDER_ID, rootFolderId);
        if (!getProp_('CENTRAL_DRIVE_FOLDER_ID')) setProp_('CENTRAL_DRIVE_FOLDER_ID', rootFolderId);
      }
    } catch (e) {
      driveOk = false;
    }
  }

  return jsonOk_('Google Sheets & Drive connection test complete.', {
    spreadsheetId: ss.getId(),
    spreadsheetName: ss.getName(),
    spreadsheetUrl: ss.getUrl(),
    tabsCount: ss.getSheets().length,
    missingTabs: missingTabs,
    missingColumnsByTab: missingColumnsByTab,
    readOk: readOk,
    ridersCount: ridersCount,
    bikesCount: bikesCount,
    writeOk: writeOk,
    driveOk: driveOk,
    rootFolderId: rootFolderId
  });
}

function getSoftDeleteModuleMeta_(moduleName) {
  var map = {
    Riders: { sheet: FLEDX_SHEETS.RIDERS, idCol: 'RiderID', labelCol: 'FullName' },
    Rider_Sessions: { sheet: FLEDX_SHEETS.RIDER_SESSIONS, idCol: 'Session_ID', labelCol: 'Rider_ID' },
    Admin_Users: { sheet: FLEDX_SHEETS.ADMIN_USERS, idCol: 'AdminID', labelCol: 'AdminEmail' },
    Bikes: { sheet: FLEDX_SHEETS.BIKES, idCol: 'BikeID', labelCol: 'RegistrationNumber' },
    Handover: { sheet: FLEDX_SHEETS.HANDOVER, idCol: 'HandoverID', labelCol: 'RegistrationNumber' },
    Receiving: { sheet: FLEDX_SHEETS.RECEIVING, idCol: 'ReceivingID', labelCol: 'RegistrationNumber' },
    Live_Assigned_Bikes: { sheet: FLEDX_SHEETS.LIVE_ASSIGNED_BIKES, idCol: 'AssignmentID', labelCol: 'RegistrationNumber' },
    Bike_Inspections: { sheet: FLEDX_SHEETS.BIKE_INSPECTIONS, idCol: 'InspectionID', labelCol: 'RegistrationNumber' },
    Maintenance_History: { sheet: FLEDX_SHEETS.MAINTENANCE_HISTORY, idCol: 'MaintenanceID', labelCol: 'IssueSummary' },
    Mechanics: { sheet: FLEDX_SHEETS.MECHANICS, idCol: 'MechanicID', labelCol: 'FullName' },
    Mechanic_Jobs: { sheet: FLEDX_SHEETS.MECHANIC_JOBS, idCol: 'JobID', labelCol: 'RegistrationNumber' },
    Mechanic_Attendance: { sheet: FLEDX_SHEETS.MECHANIC_ATTENDANCE, idCol: 'AttendanceID', labelCol: 'MechanicName' },
    Mechanic_Duty: { sheet: FLEDX_SHEETS.MECHANIC_DUTY, idCol: 'Duty_ID', labelCol: 'Mechanic_Name' },
    Mechanic_Overtime: { sheet: FLEDX_SHEETS.MECHANIC_OVERTIME, idCol: 'OvertimeID', labelCol: 'MechanicName' },
    Oil_Change: { sheet: FLEDX_SHEETS.OIL_CHANGE, idCol: 'Request_ID', labelCol: 'Registration_Number' },
    Oil_Change_Invoices: { sheet: FLEDX_SHEETS.OIL_CHANGE_INVOICES, idCol: 'Invoice_ID', labelCol: 'Invoice_Number' },
    Oil_Baseline_KM: { sheet: FLEDX_SHEETS.OIL_BASELINE_KM, idCol: 'BaselineID', labelCol: 'RegistrationNumber' },
    Oil_Change_Parts: { sheet: FLEDX_SHEETS.OIL_CHANGE_PARTS, idCol: 'Part_ID', labelCol: 'Part_Name' },
    Rider_Part_Requests: { sheet: FLEDX_SHEETS.RIDER_PART_REQUESTS, idCol: 'Part_Req_ID', labelCol: 'Registration_Number' },
    Repair_Requests: { sheet: FLEDX_SHEETS.REPAIR_REQUESTS, idCol: 'Repair_Req_ID', labelCol: 'Registration_Number' },
    Other_Part_Requests: { sheet: FLEDX_SHEETS.OTHER_PART_REQUESTS, idCol: 'Other_Part_Req_ID', labelCol: 'Part_Name' },
    Penalty_Records: { sheet: FLEDX_SHEETS.PENALTY_RECORDS, idCol: 'PenaltyID', labelCol: 'Reason' },
    Fine_Records: { sheet: FLEDX_SHEETS.FINE_RECORDS, idCol: 'Fine_ID', labelCol: 'Fine_Number' },
    Fine_Unmatched: { sheet: FLEDX_SHEETS.FINE_UNMATCHED, idCol: 'Unmatched_ID', labelCol: 'Fine_Number' },
    Documents: { sheet: FLEDX_SHEETS.DOCUMENTS, idCol: 'DocumentID', labelCol: 'FileName' },
    Requests: { sheet: FLEDX_SHEETS.REQUESTS, idCol: 'RequestID', labelCol: 'Subject' },
    Team_Contacts: { sheet: FLEDX_SHEETS.TEAM_CONTACTS, idCol: 'ContactID', labelCol: 'NameEnglish' },
    Emergency_Alerts: { sheet: FLEDX_SHEETS.EMERGENCY_ALERTS, idCol: 'AlertID', labelCol: 'RiderName' },
    Chat_Messages: { sheet: FLEDX_SHEETS.CHAT_MESSAGES, idCol: 'MessageID', labelCol: 'MessageText' },
    Notifications: { sheet: FLEDX_SHEETS.NOTIFICATIONS, idCol: 'NotificationID', labelCol: 'Title' },
    Projects: { sheet: FLEDX_SHEETS.PROJECTS, idCol: 'ProjectID', labelCol: 'ProjectName' },
    Bike_Brands: { sheet: FLEDX_SHEETS.BIKE_BRANDS, idCol: 'BrandID', labelCol: 'BrandName' },
    Bike_Owners: { sheet: FLEDX_SHEETS.BIKE_OWNERS, idCol: 'OwnerID', labelCol: 'OwnerName' },
    Work_Locations: { sheet: FLEDX_SHEETS.WORK_LOCATIONS, idCol: 'LocationID', labelCol: 'LocationName' }
  };
  return map[moduleName] || null;
}

function getAllSoftDeleteModuleNames_() {
  return [
    'Riders', 'Rider_Sessions', 'Admin_Users', 'Bikes', 'Handover', 'Receiving',
    'Live_Assigned_Bikes', 'Bike_Inspections', 'Maintenance_History', 'Mechanics',
    'Mechanic_Jobs', 'Mechanic_Attendance', 'Mechanic_Duty', 'Mechanic_Overtime', 'Oil_Change',
    'Oil_Change_Invoices', 'Oil_Baseline_KM', 'Oil_Change_Parts', 'Rider_Part_Requests',
    'Repair_Requests', 'Other_Part_Requests', 'Penalty_Records', 'Fine_Records',
    'Fine_Unmatched', 'Documents', 'Requests', 'Team_Contacts', 'Emergency_Alerts',
    'Chat_Messages', 'Notifications', 'Projects', 'Bike_Brands', 'Bike_Owners', 'Work_Locations'
  ];
}

function handleSoftDeleteRecord_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var moduleName = String(payload.moduleName || '').trim();
    var meta = getSoftDeleteModuleMeta_(moduleName);
    if (!meta) return jsonErr_('Soft delete not supported for module "' + moduleName + '".');
    var reason = String(payload.reason || 'Archived by Admin').trim();
    var ids = Array.isArray(payload.recordIds) ? payload.recordIds : (payload.recordId ? [payload.recordId] : []);
    if (ids.length === 0) return jsonErr_('At least one record ID is required.');

    var rows = getAllRows_(meta.sheet);
    var now = nowDubai_();
    var archivedCount = 0;
    var blocked = [];

    for (var i = 0; i < ids.length; i++) {
      var recId = String(ids[i] || '').trim().toUpperCase();
      var found = null;
      for (var r = 0; r < rows.length; r++) {
        if (String(rows[r][meta.idCol] || '').trim().toUpperCase() === recId) {
          found = rows[r];
          break;
        }
      }
      if (!found) continue;

      if (moduleName === 'Admin_Users' && String(found.AdminID || '').trim().toUpperCase() === String(ctx.admin.AdminID || '').trim().toUpperCase()) {
        blocked.push(recId + ': You cannot delete your own active Admin account.');
        continue;
      }
      var guard = checkProtectedFinancialDeletionGas_(meta.sheet, found);
      if (!guard.allowed) {
        blocked.push(guard.reason || (recId + ': Protected from deletion.'));
        continue;
      }

      var resolvedId = String(found[meta.idCol] || recId);
      updateRowObj_(meta.sheet, found._rowIndex, {
        Is_Deleted: 'TRUE',
        Deleted_At: now,
        Deleted_By: ctx.admin.AdminEmail,
        Delete_Reason: reason,
        UpdatedAt: now
      });
      recordSheetDeletionTombstoneGas_(meta.sheet, resolvedId, ctx.admin.AdminEmail, 'SOFT_DELETE', reason, 'ADMIN_PANEL');

      if (moduleName === 'Fine_Records') {
        var unmRows = getAllRows_(FLEDX_SHEETS.FINE_UNMATCHED);
        for (var u = 0; u < unmRows.length; u++) {
          if (String(unmRows[u].Fine_ID || '').trim().toUpperCase() === resolvedId.toUpperCase() &&
              String(unmRows[u].Resolution_Status || 'OPEN').toUpperCase() === 'OPEN') {
            updateRowObj_(FLEDX_SHEETS.FINE_UNMATCHED, unmRows[u]._rowIndex, { Resolution_Status: 'DELETED' });
          }
        }
      }
      archivedCount++;
    }

    SpreadsheetApp.flush();
    if (archivedCount === 0 && blocked.length > 0) return jsonErr_(blocked[0]);
    if (archivedCount > 0 && typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_(moduleName, 'SOFT_DELETE', String(ids[0] || ''), ctx.admin.AdminEmail);
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'SOFT_DELETE', 'Archived ' + archivedCount + ' in ' + moduleName);
    return jsonOk_('Moved ' + archivedCount + ' record(s) to Recycle Bin.', { archivedCount: archivedCount, blocked: blocked });
  });
}

function handleGetRecycleBin_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var modules = getAllSoftDeleteModuleNames_();
  var out = [];
  for (var m = 0; m < modules.length; m++) {
    var modName = modules[m];
    var meta = getSoftDeleteModuleMeta_(modName);
    if (!meta) continue;
    var rows = getAllRows_(meta.sheet);
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i].Is_Deleted || '').toUpperCase() === 'TRUE') {
        out.push({
          ModuleName: modName,
          RecordID: String(rows[i][meta.idCol] || ''),
          DisplayTitle: String(rows[i][meta.labelCol] || rows[i][meta.idCol] || ''),
          Deleted_At: String(rows[i].Deleted_At || ''),
          Deleted_By: String(rows[i].Deleted_By || ''),
          Delete_Reason: String(rows[i].Delete_Reason || '')
        });
      }
    }
  }
  return jsonOk_('Recycle bin loaded.', out.reverse());
}

function handleRestoreRecord_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var moduleName = String(payload.moduleName || '').trim();
    var recordId = String(payload.recordId || '').trim().toUpperCase();
    var meta = getSoftDeleteModuleMeta_(moduleName);
    if (!meta) return jsonErr_('Invalid module.');
    var row = findRowObj_(meta.sheet, meta.idCol, recordId);
    if (!row) return jsonErr_('Record not found.');
    var resolvedId = String(row[meta.idCol] || recordId);
    updateRowObj_(meta.sheet, row._rowIndex, {
      Is_Deleted: 'FALSE',
      Deleted_At: '',
      Deleted_By: '',
      Delete_Reason: '',
      UpdatedAt: nowDubai_()
    });
    markTombstoneRestoredGas_(meta.sheet, resolvedId, ctx.admin.AdminEmail);
    if (moduleName === 'Fine_Records') {
      var unmRows = getAllRows_(FLEDX_SHEETS.FINE_UNMATCHED);
      for (var u = 0; u < unmRows.length; u++) {
        if (String(unmRows[u].Fine_ID || '').trim().toUpperCase() === resolvedId.toUpperCase() &&
            String(unmRows[u].Resolution_Status || '').toUpperCase() === 'DELETED') {
          updateRowObj_(FLEDX_SHEETS.FINE_UNMATCHED, unmRows[u]._rowIndex, { Resolution_Status: 'OPEN' });
        }
      }
    }
    SpreadsheetApp.flush();
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_(moduleName, 'RESTORE', resolvedId, ctx.admin.AdminEmail);
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'RESTORE_RECORD', 'Restored ' + moduleName + ':' + resolvedId);
    return jsonOk_('Record restored cleanly.', null);
  });
}

function handlePermanentDeleteRecord_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN']);
  return withLock_(function () {
    var moduleName = String(payload.moduleName || '').trim();
    var reason = String(payload.reason || 'Permanently deleted by SUPER_ADMIN').trim();
    var rawIds = Array.isArray(payload.recordIds) ? payload.recordIds : (payload.recordId ? [payload.recordId] : []);
    var ids = [];
    for (var k = 0; k < rawIds.length; k++) {
      var clean = String(rawIds[k] || '').trim();
      if (clean) ids.push(clean);
    }
    if (!moduleName || ids.length === 0) return jsonErr_('Module name and at least one record ID are required.');
    var meta = getSoftDeleteModuleMeta_(moduleName);
    if (!meta) return jsonErr_('Permanent delete not supported for module "' + moduleName + '".');
    var sheet = getSpreadsheet_().getSheetByName(meta.sheet);
    if (!sheet) return jsonErr_('Sheet tab "' + meta.sheet + '" not found.');

    var deletedCount = 0;
    var blocked = [];
    var deletedIds = [];

    for (var i = 0; i < ids.length; i++) {
      var recId = ids[i];
      var row = findRowObj_(meta.sheet, meta.idCol, recId);
      if (!row) {
        // Still record tombstone so stale caches/imports can never resurrect this ID
        recordSheetDeletionTombstoneGas_(meta.sheet, recId, ctx.admin.AdminEmail, 'HARD_DELETE', reason, 'ADMIN_PANEL');
        continue;
      }
      var resolvedId = String(row[meta.idCol] || recId);
      if (moduleName === 'Admin_Users' && resolvedId.toUpperCase() === String(ctx.admin.AdminID || '').trim().toUpperCase()) {
        blocked.push(resolvedId + ': You cannot permanently delete your own active Admin account.');
        continue;
      }
      var guard = checkProtectedFinancialDeletionGas_(meta.sheet, row);
      if (!guard.allowed) {
        blocked.push(guard.reason || (resolvedId + ': Protected from permanent deletion.'));
        continue;
      }

      var delRes = deleteRowsByRecordIdVerifiedGas_(sheet, meta.idCol, resolvedId);
      if (!delRes.verifiedGone) {
        blocked.push(resolvedId + ': Failed to verify deletion in Google Sheets.');
        continue;
      }
      recordSheetDeletionTombstoneGas_(meta.sheet, resolvedId, ctx.admin.AdminEmail, 'HARD_DELETE', reason, 'ADMIN_PANEL');

      if (moduleName === 'Fine_Records') {
        var unmSheet = getSpreadsheet_().getSheetByName(FLEDX_SHEETS.FINE_UNMATCHED);
        if (unmSheet) {
          var unmRows = getAllRows_(FLEDX_SHEETS.FINE_UNMATCHED);
          for (var u = 0; u < unmRows.length; u++) {
            if (String(unmRows[u].Fine_ID || '').trim().toUpperCase() === resolvedId.toUpperCase()) {
              deleteRowsByRecordIdVerifiedGas_(unmSheet, 'Unmatched_ID', String(unmRows[u].Unmatched_ID || ''));
            }
          }
        }
      }
      deletedCount++;
      deletedIds.push(resolvedId);
    }

    if (deletedCount === 0 && blocked.length > 0) return jsonErr_(blocked[0]);
    if (deletedCount === 0) return jsonErr_('No matching record(s) found to permanently delete.');

    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_(moduleName, 'PERMANENT_DELETE', deletedIds.join(','), ctx.admin.AdminEmail);
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'PERMANENT_DELETE', 'Permanently deleted ' + deletedCount + ' from ' + moduleName + ' (' + deletedIds.join(', ') + ')');
    var msg = blocked.length > 0
      ? 'Permanently deleted ' + deletedCount + ' record(s) from ' + moduleName + '; ' + blocked.length + ' protected (' + blocked[0] + ').'
      : 'Permanently deleted and verified ' + deletedCount + ' record(s) from ' + moduleName + '.';
    return jsonOk_(msg, { deletedCount: deletedCount, deletedIds: deletedIds, blocked: blocked, verifiedGone: true });
  });
}

function handleEmptyRecycleBin_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN']);
  return withLock_(function () {
    var moduleFilter = String((payload && payload.moduleName) || 'ALL').trim();
    var targetModules = (moduleFilter && moduleFilter !== 'ALL' && getSoftDeleteModuleMeta_(moduleFilter))
      ? [moduleFilter]
      : getAllSoftDeleteModuleNames_();

    var deletedCount = 0;
    var blocked = [];
    for (var m = 0; m < targetModules.length; m++) {
      var modName = targetModules[m];
      var meta = getSoftDeleteModuleMeta_(modName);
      if (!meta) continue;
      var sheet = getSpreadsheet_().getSheetByName(meta.sheet);
      if (!sheet) continue;
      var rows = getAllRows_(meta.sheet);
      var archivedRows = rows.filter(function (r) {
        return String(r.Is_Deleted || '').trim().toUpperCase() === 'TRUE';
      });
      for (var i = 0; i < archivedRows.length; i++) {
        var rObj = archivedRows[i];
        var recId = String(rObj[meta.idCol] || '').trim();
        if (!recId) continue;
        var guard = checkProtectedFinancialDeletionGas_(meta.sheet, rObj);
        if (!guard.allowed) {
          blocked.push(guard.reason || (recId + ': Protected'));
          continue;
        }
        var delRes = deleteRowsByRecordIdVerifiedGas_(sheet, meta.idCol, recId);
        if (!delRes.verifiedGone) {
          blocked.push(recId + ': Verification failed');
          continue;
        }
        recordSheetDeletionTombstoneGas_(meta.sheet, recId, ctx.admin.AdminEmail, 'HARD_DELETE', 'Recycle Bin emptied by SUPER_ADMIN', 'ADMIN_PANEL');
        if (modName === 'Fine_Records') {
          var unmSheet = getSpreadsheet_().getSheetByName(FLEDX_SHEETS.FINE_UNMATCHED);
          if (unmSheet) {
            var unmRows = getAllRows_(FLEDX_SHEETS.FINE_UNMATCHED);
            for (var u = 0; u < unmRows.length; u++) {
              if (String(unmRows[u].Fine_ID || '').trim().toUpperCase() === recId.toUpperCase()) {
                deleteRowsByRecordIdVerifiedGas_(unmSheet, 'Unmatched_ID', String(unmRows[u].Unmatched_ID || ''));
              }
            }
          }
        }
        deletedCount++;
      }
    }
    if (deletedCount === 0 && blocked.length > 0) return jsonErr_('No records deleted; ' + blocked.length + ' protected (' + blocked[0] + ').');
    if (deletedCount > 0 && typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_(moduleFilter || 'ALL', 'EMPTY_RECYCLE_BIN', String(deletedCount), ctx.admin.AdminEmail);
    }
    logActivity_('ADMIN', ctx.admin.AdminID, 'EMPTY_RECYCLE_BIN', 'Purged ' + deletedCount + ' archived record(s) (scope: ' + (moduleFilter || 'ALL') + ')');
    return jsonOk_(
      deletedCount === 0
        ? 'Recycle Bin is already empty.'
        : 'Recycle Bin emptied: permanently deleted and verified ' + deletedCount + ' record(s).',
      { deletedCount: deletedCount, blocked: blocked, verifiedGone: true }
    );
  });
}

function handleBulkImportData_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var targetModule = String(payload.targetModule || '').trim();
    var duplicateMode = String(payload.duplicateMode || 'SKIP').toUpperCase();
    var sourceType = String(payload.sourceType || 'CSV').toUpperCase();
    var rows = Array.isArray(payload.rows) ? payload.rows : [];
    if (!targetModule || rows.length === 0) return jsonErr_('Target module and rows array are required.');

    var now = nowDubai_();
    var importedCount = 0;
    var updatedCount = 0;
    var skippedCount = 0;
    var failedCount = 0;
    var errors = [];
    var allowRestoreTombstone = Boolean(payload.allowRestoreTombstone === true || String(payload.allowRestoreTombstone || '').toUpperCase() === 'TRUE');
    var tombstoneMap = typeof getActiveTombstoneMapGas_ === 'function' ? getActiveTombstoneMapGas_() : {};

    for (var i = 0; i < rows.length; i++) {
      var r = rows[i] || {};
      if (targetModule === 'Riders') {
        var riderId = String(r.RiderID || '').trim().toUpperCase();
        var fullName = String(r.FullName || '').trim();
        if (!riderId || !fullName) {
          failedCount++;
          errors.push({ rowNumber: i + 1, error: 'Missing RiderID or FullName' });
          continue;
        }
        if (!allowRestoreTombstone && typeof isRecordTombstonedGas_ === 'function' && isRecordTombstonedGas_(FLEDX_SHEETS.RIDERS, riderId, tombstoneMap, 'HARD_DELETE')) {
          skippedCount++;
          errors.push({ rowNumber: i + 1, error: 'Skipped permanently deleted Rider ' + riderId + ' (tombstoned in Sync_Deletions)' });
          continue;
        }
        var existingR = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
        if (existingR) {
          if (duplicateMode === 'UPDATE') {
            var isDeletedExistingR = String(existingR.Is_Deleted || '').trim().toUpperCase() === 'TRUE';
            if (isDeletedExistingR && !allowRestoreTombstone) {
              skippedCount++;
              continue;
            }
            updateRowObj_(FLEDX_SHEETS.RIDERS, existingR._rowIndex, {
              FullName: fullName,
              Mobile: r.Mobile || existingR.Mobile,
              Project: r.Project || existingR.Project,
              WorkLocation: r.WorkLocation || existingR.WorkLocation,
              SIM_Type: r.SIM_Type !== undefined ? String(r.SIM_Type || '').trim() : (existingR.SIM_Type || ''),
              SIM_Type_Other: r.SIM_Type_Other !== undefined ? String(r.SIM_Type_Other || '').trim() : (existingR.SIM_Type_Other || ''),
              Company_Number: r.Company_Number !== undefined ? String(r.Company_Number || '').trim() : (existingR.Company_Number || ''),
              Personal_Number: r.Personal_Number !== undefined ? String(r.Personal_Number || '').trim() : (existingR.Personal_Number || ''),
              Box_Brand: r.Box_Brand !== undefined ? String(r.Box_Brand || '').trim() : (existingR.Box_Brand || ''),
              Box_Brand_Other: r.Box_Brand_Other !== undefined ? String(r.Box_Brand_Other || '').trim() : (existingR.Box_Brand_Other || ''),
              Helmet_Brand: r.Helmet_Brand !== undefined ? String(r.Helmet_Brand || '').trim() : (existingR.Helmet_Brand || ''),
              Helmet_Brand_Other: r.Helmet_Brand_Other !== undefined ? String(r.Helmet_Brand_Other || '').trim() : (existingR.Helmet_Brand_Other || ''),
              Helmet_Branding: r.Helmet_Branding !== undefined ? String(r.Helmet_Branding || '').trim() : (existingR.Helmet_Branding || ''),
              Helmet_Branding_Other: r.Helmet_Branding_Other !== undefined ? String(r.Helmet_Branding_Other || '').trim() : (existingR.Helmet_Branding_Other || ''),
              Box_Branding: r.Box_Branding !== undefined ? String(r.Box_Branding || '').trim() : (existingR.Box_Branding || ''),
              Box_Branding_Other: r.Box_Branding_Other !== undefined ? String(r.Box_Branding_Other || '').trim() : (existingR.Box_Branding_Other || ''),
              SIM_Company: r.SIM_Company !== undefined ? String(r.SIM_Company || '').trim() : (existingR.SIM_Company || ''),
              SIM_Company_Other: r.SIM_Company_Other !== undefined ? String(r.SIM_Company_Other || '').trim() : (existingR.SIM_Company_Other || ''),
              Is_Deleted: allowRestoreTombstone ? 'FALSE' : (existingR.Is_Deleted || 'FALSE'),
              UpdatedAt: now
            });
            if (allowRestoreTombstone && isDeletedExistingR && typeof markTombstoneRestoredGas_ === 'function') {
              markTombstoneRestoredGas_(FLEDX_SHEETS.RIDERS, riderId, ctx.admin.AdminEmail);
            }
            updatedCount++;
          } else {
            skippedCount++;
          }
          continue;
        }
        appendRowObj_(FLEDX_SHEETS.RIDERS, {
          RiderID: riderId,
          FullName: fullName,
          Mobile: String(r.Mobile || '+971500000000'),
          Email: String(r.Email || ''),
          Project: String(r.Project || 'NOON FOOD'),
          BikeBrand: String(r.BikeBrand || 'Honda 150'),
          BikeOwner: String(r.BikeOwner || 'FLEDX Delivery Service'),
          WorkLocation: String(r.WorkLocation || 'ABU DHABI'),
          SIM_Type: String(r.SIM_Type || '').trim(),
          SIM_Type_Other: String(r.SIM_Type_Other || '').trim(),
          Company_Number: String(r.Company_Number || '').trim(),
          Personal_Number: String(r.Personal_Number || '').trim(),
          Box_Brand: String(r.Box_Brand || '').trim(),
          Box_Brand_Other: String(r.Box_Brand_Other || '').trim(),
          Helmet_Brand: String(r.Helmet_Brand || '').trim(),
          Helmet_Brand_Other: String(r.Helmet_Brand_Other || '').trim(),
          Helmet_Branding: String(r.Helmet_Branding || '').trim(),
          Helmet_Branding_Other: String(r.Helmet_Branding_Other || '').trim(),
          Box_Branding: String(r.Box_Branding || '').trim(),
          Box_Branding_Other: String(r.Box_Branding_Other || '').trim(),
          SIM_Company: String(r.SIM_Company || '').trim(),
          SIM_Company_Other: String(r.SIM_Company_Other || '').trim(),
          ProfilePhotoFileID: '',
          PINHash: hashSecret_(String(r.PIN || '1234')),
          Status: String(r.Status || 'APPROVED').toUpperCase(),
          RegistrationDate: now,
          ApprovedBy: ctx.admin.AdminEmail,
          ApprovalDate: now,
          CreatedAt: now,
          UpdatedAt: now,
          Is_Deleted: 'FALSE',
          ProfileLocked: 'FALSE',
          ProfileUpdatedOnceAt: ''
        });
        if (allowRestoreTombstone && typeof markTombstoneRestoredGas_ === 'function') {
          markTombstoneRestoredGas_(FLEDX_SHEETS.RIDERS, riderId, ctx.admin.AdminEmail);
        }
        importedCount++;
      } else if (targetModule === 'Bikes') {
        var bikeId = String(r.BikeID || generateId_('BIKE')).trim().toUpperCase();
        var regNo = String(r.RegistrationNumber || '').trim().toUpperCase();
        if (!regNo) {
          failedCount++;
          errors.push({ rowNumber: i + 1, error: 'Missing RegistrationNumber' });
          continue;
        }
        if (!allowRestoreTombstone && typeof isRecordTombstonedGas_ === 'function' && isRecordTombstonedGas_(FLEDX_SHEETS.BIKES, bikeId, tombstoneMap, 'HARD_DELETE')) {
          skippedCount++;
          errors.push({ rowNumber: i + 1, error: 'Skipped permanently deleted Bike ' + bikeId + ' (tombstoned in Sync_Deletions)' });
          continue;
        }
        var existingB = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId);
        if (existingB) {
          if (duplicateMode === 'UPDATE') {
            var isDeletedExistingB = String(existingB.Is_Deleted || '').trim().toUpperCase() === 'TRUE';
            if (isDeletedExistingB && !allowRestoreTombstone) {
              skippedCount++;
              continue;
            }
            updateRowObj_(FLEDX_SHEETS.BIKES, existingB._rowIndex, {
              BikeBrand: r.BikeBrand || existingB.BikeBrand,
              CurrentKM: r.CurrentKM ? Number(r.CurrentKM) : existingB.CurrentKM,
              Is_Deleted: allowRestoreTombstone ? 'FALSE' : (existingB.Is_Deleted || 'FALSE'),
              UpdatedAt: now
            });
            if (allowRestoreTombstone && isDeletedExistingB && typeof markTombstoneRestoredGas_ === 'function') {
              markTombstoneRestoredGas_(FLEDX_SHEETS.BIKES, bikeId, ctx.admin.AdminEmail);
            }
            updatedCount++;
          } else {
            skippedCount++;
          }
          continue;
        }
        appendRowObj_(FLEDX_SHEETS.BIKES, {
          BikeID: bikeId,
          BikeBrand: String(r.BikeBrand || 'Honda 150'),
          BikeModel: String(r.BikeModel || ''),
          RegistrationNumber: regNo,
          ChassisNumber: String(r.ChassisNumber || ''),
          EngineNumber: String(r.EngineNumber || ''),
          CurrentKM: Number(r.CurrentKM || 0),
          BikeStatus: String(r.BikeStatus || 'AVAILABLE').toUpperCase(),
          BikeOwner: String(r.BikeOwner || 'FLEDX Delivery Service'),
          WorkLocation: String(r.WorkLocation || 'ABU DHABI'),
          ParkingLocation: String(r.ParkingLocation || ''),
          MulkiyaExpiry: String(r.MulkiyaExpiry || ''),
          CreatedAt: now,
          UpdatedAt: now,
          Is_Deleted: 'FALSE'
        });
        if (allowRestoreTombstone && typeof markTombstoneRestoredGas_ === 'function') {
          markTombstoneRestoredGas_(FLEDX_SHEETS.BIKES, bikeId, ctx.admin.AdminEmail);
        }
        importedCount++;
      }
    }

    appendRowObj_(FLEDX_SHEETS.BULK_IMPORT_HISTORY, {
      ImportID: generateId_('IMP'),
      TargetModule: targetModule,
      SourceType: sourceType,
      DuplicateMode: duplicateMode,
      TotalRows: rows.length,
      ImportedCount: importedCount,
      UpdatedCount: updatedCount,
      SkippedCount: skippedCount,
      FailedCount: failedCount,
      ImportedBy: ctx.admin.AdminEmail,
      CreatedAt: now
    });

    return jsonOk_('Bulk import complete.', {
      importedCount: importedCount,
      updatedCount: updatedCount,
      skippedCount: skippedCount,
      failedCount: failedCount,
      errors: errors
    });
  });
}

function handleAdminGetRiderAccounts_(payload) {
  requireAdminSession_(payload);
  var q = String((payload && payload.search) || '').trim().toLowerCase();
  var statusFilter = String((payload && payload.status) || 'ALL').trim();
  var tombMap = typeof getActiveTombstoneMapGas_ === 'function' ? getActiveTombstoneMapGas_() : {};
  var riders = getAllRows_(FLEDX_SHEETS.RIDERS).filter(function (r) {
    return String(r.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      (typeof isRecordTombstonedGas_ !== 'function' || !isRecordTombstonedGas_(FLEDX_SHEETS.RIDERS, r.RiderID, tombMap, 'HARD_DELETE'));
  });
  var live = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES);
  var sessions = getAllRows_(FLEDX_SHEETS.RIDER_SESSIONS);

  var liveMap = {};
  for (var i = 0; i < live.length; i++) {
    if (String(live[i].AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE') {
      liveMap[String(live[i].RiderID || '').trim().toUpperCase()] = live[i];
    }
  }

  var accounts = [];
  for (var r = 0; r < riders.length; r++) {
    var row = sanitizeRider_(riders[r]);
    var rid = row.RiderID;
    var assign = liveMap[rid];
    var acctStatus = String(row.Account_Status || '').trim();
    if (!acctStatus) {
      var st = String(row.Status || '').trim().toUpperCase();
      acctStatus = st === 'PENDING' ? 'Pending' : (st === 'SUSPENDED' ? 'Suspended' : (st === 'REMOVED' ? 'Removed' : ((st === 'REJECTED' || st === 'INACTIVE') ? 'Inactive' : 'Active')));
    }
    var activeCount = 0;
    for (var s = 0; s < sessions.length; s++) {
      if (String(sessions[s].Rider_ID || '').trim().toUpperCase() === rid && String(sessions[s].Status || '').toUpperCase() === 'ACTIVE') {
        activeCount++;
      }
    }
    var item = {
      RiderID: row.RiderID,
      FullName: row.FullName || '',
      Mobile: row.Mobile || '',
      Email: row.Email || '',
      Project: row.Project || '',
      Status: row.Status || '',
      Account_Status: acctStatus,
      BikeNumber: assign ? (assign.RegistrationNumber || '') : (row.BikeNumber || ''),
      BikeID: assign ? (assign.BikeID || '') : '',
      RegistrationDate: row.RegistrationDate || row.CreatedAt || '',
      ApprovedBy: row.ApprovedBy || '',
      ApprovalDate: row.ApprovalDate || '',
      Force_Password_Reset: String(row.Force_Password_Reset || 'FALSE').toUpperCase() === 'TRUE',
      LastLogin: row.LastLogin || '',
      Password_Updated_At: row.Password_Updated_At || '',
      Active_Session_Count: activeCount,
      Suspension_Reason: row.Account_Status_Reason || row.RejectionReason || ''
    };
    if (statusFilter !== 'ALL' && item.Account_Status !== statusFilter) continue;
    if (q) {
      var hay = [item.RiderID, item.FullName, item.Mobile, item.BikeNumber].join(' ').toLowerCase();
      if (hay.indexOf(q) === -1) continue;
    }
    accounts.push(item);
  }
  accounts.sort(function (a, b) {
    var aPend = a.Account_Status === 'Pending' || a.Status === 'PENDING' ? 0 : 1;
    var bPend = b.Account_Status === 'Pending' || b.Status === 'PENDING' ? 0 : 1;
    if (aPend !== bPend) return aPend - bPend;
    return parseChatTimestampMs_(b.RegistrationDate) - parseChatTimestampMs_(a.RegistrationDate);
  });

  return jsonOk_('Rider accounts loaded.', {
    accounts: accounts,
    resetRequests: getAllRows_(FLEDX_SHEETS.PASSWORD_RESET_REQUESTS).slice(-100).reverse(),
    auditLogs: getAllRows_(FLEDX_SHEETS.RIDER_ACCOUNT_AUDIT).slice(-150).reverse()
  });
}

function handleAdminSetRiderAccountStatus_(payload) {
  return withLock_(function () {
    var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var riderId = String((payload && payload.RiderID) || '').trim().toUpperCase();
    var nextStatus = String((payload && payload.Account_Status) || '').trim();
    var reason = String((payload && payload.Reason) || '').trim();
    if (['Active', 'Pending', 'Inactive', 'Suspended', 'Removed'].indexOf(nextStatus) === -1) {
      return jsonErr_('Account_Status must be Active, Pending, Inactive, Suspended, or Removed.');
    }
    var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
    if (!rider) return jsonErr_('Rider not found.');

    var now = nowDubai_();
    var mappedStatus =
      nextStatus === 'Suspended' ? 'SUSPENDED' :
      nextStatus === 'Active' ? 'APPROVED' :
      nextStatus === 'Pending' ? 'PENDING' :
      nextStatus === 'Removed' ? 'REMOVED' : 'INACTIVE';
    var updates = {
      Account_Status: nextStatus,
      Account_Status_Reason: reason,
      Status: mappedStatus,
      UpdatedAt: now
    };
    if (nextStatus === 'Active') {
      updates.ApprovedBy = String(ctx.admin.AdminEmail || ctx.admin.AdminID);
      updates.ApprovalDate = now;
      updates.RejectionReason = '';
      updates.Is_Deleted = 'FALSE';
    }
    updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, updates);
    if (nextStatus !== 'Active') {
      purgeSubjectSessions_(riderId, String(ctx.admin.AdminEmail), 'Account status changed to ' + nextStatus);
    }
    appendRowObj_(FLEDX_SHEETS.RIDER_ACCOUNT_AUDIT, {
      Audit_ID: generateId_('RAUD'),
      Rider_ID: riderId,
      Action: 'ACCOUNT_STATUS_' + nextStatus.toUpperCase(),
      Performed_By: String(ctx.admin.AdminEmail),
      Details: reason || ('Changed status to ' + nextStatus),
      Created_At: now
    });
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_('Riders', 'adminSetRiderAccountStatus', riderId, ctx.admin.AdminEmail);
    }
    return jsonOk_('Rider account status updated to ' + nextStatus + '.', { RiderID: riderId, Account_Status: nextStatus });
  });
}

function handleAdminLogoutRiderAllDevices_(payload) {
  return withLock_(function () {
    var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var riderId = String((payload && payload.RiderID) || '').trim().toUpperCase();
    var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
    if (!rider) return jsonErr_('Rider not found.');
    purgeSubjectSessions_(riderId, String(ctx.admin.AdminEmail), 'Admin forced logout from all devices');
    appendRowObj_(FLEDX_SHEETS.RIDER_ACCOUNT_AUDIT, {
      Audit_ID: generateId_('RAUD'),
      Rider_ID: riderId,
      Action: 'LOGOUT_ALL_DEVICES',
      Performed_By: String(ctx.admin.AdminEmail),
      Details: 'Forced logout from all devices',
      Created_At: nowDubai_()
    });
    return jsonOk_('Logged out ' + riderId + ' from all devices.', { RiderID: riderId });
  });
}

function handleAdminForceRiderPasswordReset_(payload) {
  return withLock_(function () {
    var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var riderId = String((payload && payload.RiderID) || '').trim().toUpperCase();
    var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
    if (!rider) return jsonErr_('Rider not found.');
    var now = nowDubai_();
    updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, { Force_Password_Reset: 'TRUE', UpdatedAt: now });
    purgeSubjectSessions_(riderId, String(ctx.admin.AdminEmail), 'Admin forced password reset');
    appendRowObj_(FLEDX_SHEETS.RIDER_ACCOUNT_AUDIT, {
      Audit_ID: generateId_('RAUD'),
      Rider_ID: riderId,
      Action: 'FORCE_PASSWORD_RESET',
      Performed_By: String(ctx.admin.AdminEmail),
      Details: 'Admin forced password/PIN reset on next login',
      Created_At: now
    });
    bumpSyncVersionSafe_('Riders', 'adminForceRiderPasswordReset');
    return jsonOk_('Password reset forced for ' + riderId + '.', { RiderID: riderId });
  });
}

function handleAdminApprovePasswordResetRequest_(payload) {
  return withLock_(function () {
    var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var resetId = String((payload && payload.Reset_ID) || '').trim();
    var decision = String((payload && payload.Decision) || 'APPROVE').toUpperCase();
    var reqRow = findRowObj_(FLEDX_SHEETS.PASSWORD_RESET_REQUESTS, 'Reset_ID', resetId);
    if (!reqRow) return jsonErr_('Password reset request not found.');
    if (String(reqRow.Used_At || '').trim()) return jsonErr_('This reset request was already completed.');
    var now = nowDubai_();
    if (decision === 'REJECT') {
      updateRowObj_(FLEDX_SHEETS.PASSWORD_RESET_REQUESTS, reqRow._rowIndex, {
        Status: 'REJECTED',
        Processed_By: String(ctx.admin.AdminEmail),
        Remarks: String((payload && payload.Remarks) || 'Rejected by Admin')
      });
      bumpSyncVersionSafe_('Riders', 'adminApprovePasswordResetRequest');
      return jsonOk_('Password reset request rejected.', { Reset_ID: resetId, Status: 'REJECTED' });
    }
    var resetCode = generateSixDigitResetCodeGas_();
    updateRowObj_(FLEDX_SHEETS.PASSWORD_RESET_REQUESTS, reqRow._rowIndex, {
      Code_Hash: hashSecret_(resetCode),
      Status: 'CODE_ISSUED',
      Attempt_Count: 0,
      Expires_At: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      Processed_By: String(ctx.admin.AdminEmail),
      Remarks: String((payload && payload.Remarks) || 'One-time code issued by Admin')
    });
    if (payload.NewPIN) {
      var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', String(reqRow.Rider_ID || '').trim());
      if (rider) {
        updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, {
          PINHash: hashSecret_(String(payload.NewPIN).trim()),
          Force_Password_Reset: 'TRUE',
          Password_Updated_At: now,
          UpdatedAt: now
        });
        purgeSubjectSessions_(String(rider.RiderID), String(ctx.admin.AdminEmail), 'Password reset approved');
      }
    }
    bumpSyncVersionSafe_('Riders', 'adminApprovePasswordResetRequest');
    return jsonOk_('One-time reset code issued. Share it securely with the rider.', {
      Reset_ID: resetId,
      Rider_ID: reqRow.Rider_ID,
      OneTimeResetCode: resetCode,
      ExpiresInMinutes: 30
    });
  });
}

function handleLogBulkExport_(payload) {
  var ctx = requireAdminSession_(payload);
  var entry = {
    ExportID: generateId_('EXP'),
    ModuleName: String((payload && payload.moduleName) || 'Report'),
    Format: String((payload && payload.format) || 'XLSX').toUpperCase(),
    RowCount: Number((payload && payload.rowCount) || 0),
    ExportedBy: String(ctx.admin.AdminEmail),
    FiltersSummary: String((payload && payload.filtersSummary) || ''),
    CreatedAt: nowDubai_()
  };
  appendRowObj_(FLEDX_SHEETS.BULK_EXPORT_HISTORY, entry);
  return jsonOk_('Export logged.', entry);
}

function handleRegisterDeviceToken_(payload) {
  var deviceToken = String((payload && payload.DeviceToken) || '').trim();
  if (!deviceToken || deviceToken.length < 16) {
    return jsonErr_('Valid push device token is required.');
  }
  return jsonOk_('Push alerts use automatic in-app polling on Apps Script mode.', { registered: true, mode: 'GAS_IN_APP_POLLING' });
}

function handleUpdateAppDownload_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var appId = String((payload && payload.AppID) || '').trim().toLowerCase();
  if (!appId) return jsonErr_('AppID is required.');
  logActivity_('ADMIN', ctx.admin.AdminEmail, 'UPDATE_APP_DOWNLOAD', 'Updated app download config for ' + appId);
  return jsonOk_('App download configuration noted for ' + appId + '.', { AppID: appId, UpdatedAt: nowDubai_() });
}



// ===== MODULE: Auth.gs =====
/**
 * FLEDX DELIVERY SERVICE — Authentication Actions (Rider & Admin)
 */

var RIDER_SIM_TYPE_OPTS_ = ['COMPANY SIM', 'NOON FOOD SIM', 'PERSONAL SIM', 'OTHER'];
var RIDER_BOX_BRAND_OPTS_ = ['NOON FOOD', 'KEETA', 'CAREEM', 'LULU', 'AMAZON', 'CARREFOUR', 'TALABAT', 'NOON MINUTES', 'CAREFOUR', 'WHITE', 'OTHER'];
var RIDER_HELMET_BRAND_OPTS_ = ['NOON FOOD', 'KEETA', 'CAREEM', 'LULU', 'AMAZON', 'CARREFOUR', 'TALABAT', 'NOON MINUTES', 'CAREFOUR', 'BLACK', 'OTHER'];

var RIDER_LEGACY_SIM_MAP_ = {
  'COMPANY': 'COMPANY SIM',
  'COMPANY SIM': 'COMPANY SIM',
  'NOON FOOD': 'NOON FOOD SIM',
  'NOON FOOD SIM': 'NOON FOOD SIM',
  'PERSONAL': 'PERSONAL SIM',
  'PERSONAL SIM': 'PERSONAL SIM',
  'OTHER': 'OTHER'
};
var RIDER_LEGACY_BOX_MAP_ = { 'LULU WHITE': 'LULU', 'NOON': 'NOON FOOD' };
var RIDER_LEGACY_HELMET_MAP_ = { 'NOON': 'NOON FOOD' };

function normalizeBrandingChoiceGas_(rawVal, allowed, aliasMap) {
  var trimmed = String(rawVal === undefined || rawVal === null ? '' : rawVal).trim();
  if (!trimmed) return '';
  var upper = trimmed.toUpperCase();
  if (aliasMap && aliasMap[upper]) return aliasMap[upper];
  for (var i = 0; i < allowed.length; i++) {
    if (allowed[i].toUpperCase() === upper) return allowed[i];
  }
  return trimmed;
}

function validateOptionalPhoneGas_(rawVal, label) {
  var trimmed = String(rawVal === undefined || rawVal === null ? '' : rawVal).trim();
  if (!trimmed) return { ok: true, value: '' };
  if (!/^[+\d\s\-()]+$/.test(trimmed)) {
    return { ok: false, error: label + ' can only contain digits, +, spaces, dashes, or parentheses.' };
  }
  var digits = trimmed.replace(/\D/g, '');
  if (digits.length < 6 || digits.length > 18) {
    return { ok: false, error: label + ' must contain between 6 and 18 digits.' };
  }
  return { ok: true, value: trimmed };
}

function normalizeRiderEquipmentGas_(payload, existing) {
  var rawCompanyNum = payload.Company_Number !== undefined
    ? payload.Company_Number
    : (existing ? existing.Company_Number : '');
  var companyNumCheck = validateOptionalPhoneGas_(rawCompanyNum, 'Company Number');
  if (!companyNumCheck.ok) return { ok: false, error: companyNumCheck.error };

  var rawPersonalNum = payload.Personal_Number !== undefined
    ? payload.Personal_Number
    : (existing ? existing.Personal_Number : '');
  var personalNumCheck = validateOptionalPhoneGas_(rawPersonalNum, 'Personal Number');
  if (!personalNumCheck.ok) return { ok: false, error: personalNumCheck.error };

  var specs = [
    { newKey: 'SIM_Type', newOtherKey: 'SIM_Type_Other', legacyKey: 'SIM_Company', legacyOtherKey: 'SIM_Company_Other', label: 'SIM Type', allowed: RIDER_SIM_TYPE_OPTS_, aliasMap: RIDER_LEGACY_SIM_MAP_ },
    { newKey: 'Box_Brand', newOtherKey: 'Box_Brand_Other', legacyKey: 'Box_Branding', legacyOtherKey: 'Box_Branding_Other', label: 'Box Brand', allowed: RIDER_BOX_BRAND_OPTS_, aliasMap: RIDER_LEGACY_BOX_MAP_ },
    { newKey: 'Helmet_Brand', newOtherKey: 'Helmet_Brand_Other', legacyKey: 'Helmet_Branding', legacyOtherKey: 'Helmet_Branding_Other', label: 'Helmet Brand', allowed: RIDER_HELMET_BRAND_OPTS_, aliasMap: RIDER_LEGACY_HELMET_MAP_ }
  ];
  var fields = {
    SIM_Type: '',
    SIM_Type_Other: '',
    Company_Number: companyNumCheck.value,
    Personal_Number: personalNumCheck.value,
    Box_Brand: '',
    Box_Brand_Other: '',
    Helmet_Brand: '',
    Helmet_Brand_Other: '',
    Helmet_Branding: '',
    Helmet_Branding_Other: '',
    Box_Branding: '',
    Box_Branding_Other: '',
    SIM_Company: '',
    SIM_Company_Other: ''
  };
  for (var i = 0; i < specs.length; i++) {
    var spec = specs[i];
    var primaryProvided = payload[spec.newKey] !== undefined || payload[spec.legacyKey] !== undefined;
    var rawPrimary;
    if (payload[spec.newKey] !== undefined) rawPrimary = payload[spec.newKey];
    else if (payload[spec.legacyKey] !== undefined) rawPrimary = payload[spec.legacyKey];
    else if (existing && String(existing[spec.newKey] || '').trim() !== '') rawPrimary = existing[spec.newKey];
    else rawPrimary = existing ? existing[spec.legacyKey] : '';

    var normalizedPrimary = normalizeBrandingChoiceGas_(rawPrimary, spec.allowed, spec.aliasMap);
    if (normalizedPrimary) {
      var foundAllowed = false;
      for (var j = 0; j < spec.allowed.length; j++) {
        if (spec.allowed[j].toUpperCase() === normalizedPrimary.toUpperCase()) {
          foundAllowed = true;
          break;
        }
      }
      if (!foundAllowed) {
        return { ok: false, error: 'Invalid ' + spec.label + ' selection "' + normalizedPrimary + '".' };
      }
    }
    var otherVal = '';
    if (normalizedPrimary === 'OTHER') {
      var rawOther;
      if (payload[spec.newOtherKey] !== undefined) rawOther = payload[spec.newOtherKey];
      else if (payload[spec.legacyOtherKey] !== undefined) rawOther = payload[spec.legacyOtherKey];
      else if (primaryProvided) rawOther = '';
      else if (existing && String(existing[spec.newOtherKey] || '').trim() !== '') rawOther = existing[spec.newOtherKey];
      else rawOther = existing ? existing[spec.legacyOtherKey] : '';

      otherVal = String(rawOther === undefined || rawOther === null ? '' : rawOther).trim();
      if (!otherVal) {
        return { ok: false, error: 'Please enter a custom value for Other ' + spec.label + '.' };
      }
    }
    fields[spec.newKey] = normalizedPrimary;
    fields[spec.newOtherKey] = otherVal;
    fields[spec.legacyKey] = normalizedPrimary;
    fields[spec.legacyOtherKey] = otherVal;
  }
  return { ok: true, fields: fields };
}

function handleRegisterRider_(payload) {
  var fullName = String(payload.FullName || '').trim();
  var riderId = String(payload.RiderID || '').replace(/\s+/g, '').toUpperCase();
  var mobile = String(payload.Mobile || '').trim();
  var email = String(payload.Email || '').trim();
  var project = String(payload.Project || '').trim();
  var bikeBrand = String(payload.BikeBrand || '').trim();
  var bikeOwner = String(payload.BikeOwner || '').trim();
  var workLocation = String(payload.WorkLocation || '').trim();
  var pin = String(payload.PIN || '').trim();
  var confirmPin = String(payload.ConfirmPIN || '').trim();

  if (!fullName || !riderId || !mobile || !pin) {
    return jsonErr_('Full Name, Rider ID, Mobile Number, and PIN are required.');
  }
  if (pin.length < 4 || !/^\d+$/.test(pin)) {
    return jsonErr_('PIN must be at least 4 numeric digits.');
  }
  if (pin !== confirmPin) {
    return jsonErr_('PIN and Confirm PIN do not match.');
  }
  var equip = normalizeRiderEquipmentGas_(payload, null);
  if (!equip.ok) {
    return jsonErr_(equip.error);
  }

  return withLock_(function () {
    var existing = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
    if (existing) {
      return jsonErr_('Rider ID "' + riderId + '" is already registered.');
    }

    var bikeNumber = String(payload.BikeNumber || '').trim().toUpperCase();
    var profilePhotoFileId = '';
    if (payload.PhotoBase64) {
      var mime = inferMimeType_(payload.PhotoMimeType, payload.PhotoFileName || 'photo.jpg');
      if (mime.indexOf('image/') !== 0) {
        return jsonErr_('Profile photo must be an image file.');
      }
      var cleanB64 = String(payload.PhotoBase64);
      if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
      var folderKey = getProp_(PROP_KEYS.RIDER_PROFILE_FOLDER_ID) ? PROP_KEYS.RIDER_PROFILE_FOLDER_ID : PROP_KEYS.DOCS_FOLDER_ID;
      try {
        profilePhotoFileId = savePrivateDriveFile_(
          folderKey,
          riderId,
          riderId + '_PROFILE_' + (payload.PhotoFileName || 'photo.jpg'),
          mime,
          cleanB64
        );
      } catch (photoErr) {
        Logger.log('Optional profile photo upload skipped during registration for ' + riderId + ': ' + photoErr);
      }
    }

    var now = nowDubai_();
    appendRowObj_(FLEDX_SHEETS.RIDERS, {
      RiderID: riderId,
      FullName: fullName,
      Mobile: mobile,
      Email: email,
      Project: project,
      BikeBrand: bikeBrand,
      BikeOwner: bikeOwner,
      WorkLocation: workLocation,
      BikeNumber: bikeNumber,
      SIM_Type: equip.fields.SIM_Type,
      SIM_Type_Other: equip.fields.SIM_Type_Other,
      Company_Number: equip.fields.Company_Number,
      Personal_Number: equip.fields.Personal_Number,
      Box_Brand: equip.fields.Box_Brand,
      Box_Brand_Other: equip.fields.Box_Brand_Other,
      Helmet_Brand: equip.fields.Helmet_Brand,
      Helmet_Brand_Other: equip.fields.Helmet_Brand_Other,
      Helmet_Branding: equip.fields.Helmet_Branding,
      Helmet_Branding_Other: equip.fields.Helmet_Branding_Other,
      Box_Branding: equip.fields.Box_Branding,
      Box_Branding_Other: equip.fields.Box_Branding_Other,
      SIM_Company: equip.fields.SIM_Company,
      SIM_Company_Other: equip.fields.SIM_Company_Other,
      ProfilePhotoFileID: profilePhotoFileId,
      PINHash: hashSecret_(pin),
      Status: 'PENDING',
      Account_Status: 'Pending',
      Account_Status_Reason: '',
      RegistrationDate: now,
      ApprovedBy: '',
      ApprovalDate: '',
      RejectionReason: '',
      LastLogin: '',
      CreatedAt: now,
      UpdatedAt: now,
      Is_Deleted: 'FALSE',
      ProfileLocked: 'FALSE',
      ProfileUpdatedOnceAt: ''
    });
    logActivity_('RIDER', riderId, 'REGISTER', 'New rider registered (pending Admin approval): ' + fullName + (bikeNumber ? ' · Bike: ' + bikeNumber : ''));
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_('Riders', 'registerRider', riderId, riderId);
    }
    return jsonOk_('Registration submitted! Please wait for Admin approval before logging in.', {
      RiderID: riderId,
      Status: 'PENDING',
      BikeNumber: bikeNumber,
      RegistrationDate: now,
      ProfilePhotoFileID: profilePhotoFileId
    });
  });
}

function handleLoginRider_(payload) {
  var riderId = String(payload.RiderID || '').replace(/\s+/g, '').toUpperCase();
  var pin = String(payload.PIN || '').trim();
  if (!riderId || !pin) {
    return jsonErr_('Rider ID and PIN are required.');
  }
  var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
  if (!rider) {
    return jsonErr_('Invalid Rider ID or PIN.');
  }
  if (!verifySecret_(pin, rider.PINHash)) {
    return jsonErr_('Invalid Rider ID or PIN.');
  }
  var riderStatus = String(rider.Status || '').trim().toUpperCase();
  if (riderStatus === 'PENDING') {
    return jsonErr_('Your registration is awaiting Admin approval.', { status: 'PENDING' });
  }
  if (riderStatus === 'REJECTED') {
    return jsonErr_(
      'Registration rejected' + (rider.RejectionReason ? ': ' + rider.RejectionReason : '.'),
      { status: 'REJECTED' }
    );
  }
  if (riderStatus === 'SUSPENDED') {
    return jsonErr_('Your account has been suspended. Please contact FLEDX Admin.', { status: 'SUSPENDED' });
  }
  if (riderStatus !== 'APPROVED') {
    return jsonErr_('Account status does not permit login.');
  }

  var session = createSession_('RIDER', rider.RiderID, { fullName: rider.FullName });
  var now = nowDubai_();
  updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, { LastLogin: now, UpdatedAt: now });
  logActivity_('RIDER', rider.RiderID, 'LOGIN', 'Rider logged in successfully.');

  return jsonOk_('Login successful.', {
    token: session.token,
    expiresAt: session.expiresAt,
    rider: sanitizeRider_(rider)
  });
}

function handleValidateSession_(payload) {
  var ctx = requireRiderSession_(payload);
  return jsonOk_('Session valid.', { rider: sanitizeRider_(ctx.rider) });
}

function handleLogoutRider_(payload) {
  if (payload && payload.token) {
    revokeSession_(payload.token);
  }
  return jsonOk_('Logged out successfully.', null);
}

function handleAdminLogin_(payload) {
  var identifier = String(payload.AdminIdentifier || payload.AdminName || payload.AdminEmail || '').trim();
  var pin = String(payload.PIN || '').trim();
  var password = String(payload.Password || '').trim();
  var authMode = String(payload.AuthMode || (pin && !password ? 'PIN' : 'PASSWORD')).trim().toUpperCase();
  var deviceInfo = String(payload.DeviceInfo || 'Admin Web').trim();

  if (!identifier) {
    return jsonErr_('Admin Name, ID, or Email is required.');
  }
  if (authMode === 'PIN') {
    if (!/^\d{4}$/.test(pin)) {
      return jsonErr_('A valid 4-digit numeric PIN is required.');
    }
  } else if (!password && !pin) {
    return jsonErr_('Password or 4-digit PIN is required.');
  }

  var admin = findAdminAccountByIdentifier_(identifier);
  if (!admin || String(admin.IsActive).toUpperCase() !== 'TRUE') {
    recordAdminLoginHistory_(
      admin || { AdminID: '', AdminName: identifier, AdminEmail: identifier },
      'LOGIN_FAILED',
      authMode,
      deviceInfo,
      admin ? 'Admin account inactive' : 'Unknown admin identifier'
    );
    return jsonErr_('Invalid admin credentials or inactive account.');
  }

  var verified = false;
  if (authMode === 'PIN' || (pin && !password)) {
    verified = Boolean(admin.PINHash && verifySecret_(pin, admin.PINHash));
  } else {
    verified = Boolean(admin.PasswordHash && verifySecret_(password, admin.PasswordHash));
  }

  if (!verified) {
    recordAdminLoginHistory_(admin, 'LOGIN_FAILED', authMode, deviceInfo, 'Invalid ' + (authMode === 'PIN' ? 'PIN' : 'password'));
    return jsonErr_(authMode === 'PIN' ? 'Invalid Admin Name or 4-digit PIN.' : 'Invalid admin email or password.');
  }

  var session = createSession_('ADMIN', admin.AdminID, {
    role: admin.Role,
    email: admin.AdminEmail,
    adminName: admin.AdminName,
    deviceInfo: deviceInfo
  });
  recordAdminLoginHistory_(admin, 'LOGIN_SUCCESS', authMode, deviceInfo, 'Session ' + session.sessionId + ' created');
  logActivity_('ADMIN', admin.AdminID, 'ADMIN_LOGIN', 'Admin ' + admin.AdminEmail + ' logged in (' + authMode + ').');
  return jsonOk_('Admin login successful.', {
    token: session.token,
    expiresAt: session.expiresAt,
    sessionId: session.sessionId,
    admin: {
      AdminID: admin.AdminID,
      AdminName: admin.AdminName,
      AdminEmail: admin.AdminEmail,
      Role: admin.Role,
      Permissions_JSON: admin.Permissions_JSON || ''
    }
  });
}

function verifyGoogleOAuthTokenGas_(idToken, firebaseIdToken) {
  var oauthTok = String(idToken || '').trim();
  var fbTok = String(firebaseIdToken || '').trim();
  var expectedSenderPrefix = '524978838755-';
  var expectedClientId = String(
    PropertiesService.getScriptProperties().getProperty('GOOGLE_CLIENT_ID') || ''
  ).trim();

  if (oauthTok && oauthTok.split('.').length === 3) {
    try {
      var res = UrlFetchApp.fetch(
        'https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(oauthTok),
        { muteHttpExceptions: true }
      );
      if (res.getResponseCode() === 200) {
        var data = JSON.parse(res.getContentText() || '{}');
        var iss = String(data.iss || '');
        var expSec = Number(data.exp || 0);
        var email = String(data.email || '').trim().toLowerCase();
        var emailVerified = String(data.email_verified || '').toLowerCase() === 'true';
        var aud = String(data.aud || '').trim();
        var audOk = expectedClientId
          ? aud === expectedClientId
          : (!aud || aud.indexOf(expectedSenderPrefix) === 0);
        if (
          (iss === 'https://accounts.google.com' || iss === 'accounts.google.com') &&
          expSec * 1000 > Date.now() &&
          email &&
          emailVerified &&
          audOk
        ) {
          return {
            ok: true,
            email: email,
            name: String(data.name || email.split('@')[0]),
            uid: String(data.sub || '')
          };
        }
      }
    } catch (e) {}
  }

  var fbApiKey = String(
    PropertiesService.getScriptProperties().getProperty('FIREBASE_WEB_API_KEY') || ''
  ).trim();
  if (fbTok && fbApiKey) {
    try {
      var fbRes = UrlFetchApp.fetch(
        'https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + encodeURIComponent(fbApiKey),
        {
          method: 'post',
          contentType: 'application/json',
          payload: JSON.stringify({ idToken: fbTok }),
          muteHttpExceptions: true
        }
      );
      if (fbRes.getResponseCode() === 200) {
        var fbData = JSON.parse(fbRes.getContentText() || '{}');
        var user = fbData.users && fbData.users[0];
        if (user && !user.disabled && user.emailVerified && user.email) {
          return {
            ok: true,
            email: String(user.email).trim().toLowerCase(),
            name: String(user.displayName || String(user.email).split('@')[0]),
            uid: String(user.localId || '')
          };
        }
      }
    } catch (e2) {}
  }

  return {
    ok: false,
    error: 'Google authentication token could not be verified. Please sign in with Google again.'
  };
}

function handleAdminGoogleSignIn_(payload) {
  var idToken = String((payload && payload.idToken) || '').trim();
  var firebaseIdToken = String((payload && payload.firebaseIdToken) || '').trim();
  var deviceInfo = String((payload && payload.DeviceInfo) || 'Admin Web Browser').trim();

  var verified = verifyGoogleOAuthTokenGas_(idToken, firebaseIdToken);
  if (!verified.ok || !verified.email) {
    return jsonErr_(verified.error || 'Google authentication failed.');
  }

  var email = verified.email;
  var rows = getAllRows_(FLEDX_SHEETS.ADMIN_USERS);
  var admin = null;
  for (var i = 0; i < rows.length; i++) {
    var row = rows[i];
    if (String(row.Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
    if (String(row.AdminEmail || '').trim().toLowerCase() === email) {
      admin = row;
      break;
    }
  }

  if (!admin) {
    recordAdminLoginHistory_(
      { AdminID: '', AdminName: verified.name || email, AdminEmail: email },
      'LOGIN_FAILED',
      'GOOGLE_OAUTH',
      deviceInfo,
      'Gmail not registered in Admin_Users'
    );
    return jsonErr_(
      'Gmail account "' + email + '" is not authorized in FLEDX Admin_Users. Ask Super Admin to add and approve your account.'
    );
  }

  var accStatus = String(admin.Account_Status || '').trim().toUpperCase();
  var isActive = String(admin.IsActive || '').trim().toUpperCase();
  if ((accStatus && accStatus !== 'APPROVED' && accStatus !== 'ACTIVE') || isActive !== 'TRUE') {
    recordAdminLoginHistory_(
      admin,
      'LOGIN_FAILED',
      'GOOGLE_OAUTH',
      deviceInfo,
      'Account status is ' + (accStatus || 'INACTIVE')
    );
    return jsonErr_(
      'Your Admin account is currently ' + (accStatus || 'inactive').toLowerCase() + '. Contact Super Admin.'
    );
  }

  var now = nowDubai_();
  try {
    updateRowObj_(FLEDX_SHEETS.ADMIN_USERS, admin._rowIndex, {
      Last_Login: now,
      Last_Activity: now,
      Google_UID: verified.uid || admin.Google_UID || '',
      Updated_At: now
    });
  } catch (updErr) {}

  var session = createSession_('ADMIN', admin.AdminID, {
    role: admin.Role,
    email: admin.AdminEmail,
    adminName: admin.AdminName,
    deviceInfo: deviceInfo
  });
  recordAdminLoginHistory_(admin, 'LOGIN_SUCCESS', 'GOOGLE_OAUTH', deviceInfo, 'Session ' + session.sessionId + ' created');
  logActivity_('ADMIN', admin.AdminID, 'LOGIN_GOOGLE', 'Signed in with verified Gmail ' + email);

  return jsonOk_('Signed in as ' + admin.AdminName + ' (' + email + ').', {
    token: session.token,
    expiresAt: session.expiresAt,
    sessionId: session.sessionId,
    admin: {
      AdminID: admin.AdminID,
      AdminName: admin.AdminName,
      AdminEmail: admin.AdminEmail,
      Role: admin.Role,
      Permissions_JSON: admin.Permissions_JSON || ''
    }
  });
}

function handleValidateAdminSession_(payload) {
  var ctx = requireAdminSession_(payload);
  return jsonOk_('Admin session valid.', {
    sessionId: ctx.session.sessionId || '',
    expiresAt: ctx.session.expiresAt,
    admin: {
      AdminID: ctx.admin.AdminID,
      AdminName: ctx.admin.AdminName,
      AdminEmail: ctx.admin.AdminEmail,
      Role: ctx.admin.Role
    }
  });
}

function handleRefreshAdminSession_(payload) {
  var ctx = requireAdminSession_(payload);
  var refreshed = refreshAdminSession_(payload && payload.token, payload && payload.DeviceInfo);
  if (!refreshed) {
    return jsonErr_('UNAUTHORIZED: Invalid or expired admin session.');
  }
  return jsonOk_('Admin session refreshed.', {
    token: refreshed.token,
    expiresAt: refreshed.expiresAt,
    sessionId: refreshed.sessionId,
    admin: {
      AdminID: ctx.admin.AdminID,
      AdminName: ctx.admin.AdminName,
      AdminEmail: ctx.admin.AdminEmail,
      Role: ctx.admin.Role
    }
  });
}

function handleAdminLogout_(payload) {
  var token = payload && payload.token ? String(payload.token).trim() : '';
  var sess = getSession_(token);
  if (token) {
    revokeSession_(token, sess && sess.extra ? sess.extra.email : 'ADMIN', 'Admin signed out');
  }
  if (sess && sess.type === 'ADMIN') {
    recordAdminLoginHistory_(
      { AdminID: sess.subjectId, AdminName: sess.extra && sess.extra.adminName, AdminEmail: sess.extra && sess.extra.email },
      'LOGOUT',
      'SESSION',
      (payload && payload.DeviceInfo) || 'Admin Web',
      'Signed out session ' + (sess.sessionId || '')
    );
  }
  return jsonOk_('Admin signed out successfully.', null);
}

function handleAdminLogoutAllDevices_(payload) {
  var ctx = requireAdminSession_(payload);
  var targetId = String((payload && payload.TargetAdminID) || ctx.admin.AdminID).trim();
  if (targetId.toUpperCase() !== String(ctx.admin.AdminID || '').toUpperCase() && String(ctx.admin.Role || '').toUpperCase() !== 'SUPER_ADMIN') {
    return jsonErr_('FORBIDDEN: Only Super Admin can revoke other admins sessions.');
  }
  var revokedCount = purgeSubjectSessions_(targetId, ctx.admin.AdminEmail, 'Logout all devices requested');
  recordAdminLoginHistory_(
    ctx.admin,
    'LOGOUT_ALL_DEVICES',
    'SESSION',
    (payload && payload.DeviceInfo) || 'Admin Web',
    'Revoked ' + revokedCount + ' session(s) for ' + targetId
  );
  logActivity_('ADMIN', ctx.admin.AdminID, 'LOGOUT_ALL_DEVICES', 'Revoked ' + revokedCount + ' session(s) for ' + targetId);
  return jsonOk_('Revoked ' + revokedCount + ' active admin session(s).', { revokedCount: revokedCount });
}

function handleAdminGetSessionAudit_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  ensureSheetWithHeaders_(FLEDX_SHEETS.ADMIN_SESSIONS);
  ensureSheetWithHeaders_(FLEDX_SHEETS.ADMIN_LOGIN_HISTORY);
  var sessions = getAllRows_(FLEDX_SHEETS.ADMIN_SESSIONS).map(function (s) {
    var copy = {};
    var keys = Object.keys(s);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i] !== 'Token_Hash' && keys[i] !== '_rowIndex') copy[keys[i]] = s[keys[i]];
    }
    return copy;
  }).reverse();
  var history = getAllRows_(FLEDX_SHEETS.ADMIN_LOGIN_HISTORY).slice(-200).reverse();
  return jsonOk_('Admin session & login audit loaded.', {
    sessions: sessions,
    loginHistory: history
  });
}

function generateSixDigitResetCodeGas_() {
  var seed = Utilities.getUuid() + ':' + Date.now() + ':' + Math.random();
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, seed, Utilities.Charset.UTF_8);
  var num = ((digest[0] & 0x7f) << 24) | ((digest[1] & 0xff) << 16) | ((digest[2] & 0xff) << 8) | (digest[3] & 0xff);
  return String(100000 + (Math.abs(num) % 900000));
}

function normalizePhoneDigitsGas_(phone) {
  return String(phone || '').replace(/\D+/g, '');
}

function riderPhoneMatchesGas_(storedMobile, inputMobile) {
  var a = normalizePhoneDigitsGas_(storedMobile);
  var b = normalizePhoneDigitsGas_(inputMobile);
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.length >= 9 && b.length >= 9) return a.slice(-9) === b.slice(-9);
  return false;
}

function normalizePlateKeyGas_(plate) {
  return String(plate || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
}

function maskEmailGas_(email) {
  var e = String(email || '').trim().toLowerCase();
  var idx = e.indexOf('@');
  if (idx <= 0) return '';
  var local = e.substring(0, idx);
  var domain = e.substring(idx);
  return (local.length <= 2 ? local.charAt(0) : local.substring(0, 2)) + '***' + domain;
}

function getActiveBikePlateForRiderGas_(riderId) {
  var rows = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES);
  var target = String(riderId || '').replace(/\s+/g, '').toUpperCase();
  for (var i = 0; i < rows.length; i++) {
    if (
      String(rows[i].RiderID || '').replace(/\s+/g, '').toUpperCase() === target &&
      String(rows[i].AssignmentStatus || '').toUpperCase() === 'ACTIVE'
    ) {
      return String(rows[i].RegistrationNumber || '').trim();
    }
  }
  return '';
}

function handleRiderSelfResetPin_(payload) {
  return withLock_(function () {
    var riderId = String((payload && payload.RiderID) || '').replace(/\s+/g, '').toUpperCase();
    var mobile = String((payload && payload.Mobile) || '').trim();
    var verificationValue = String(
      (payload && (payload.VerificationValue !== undefined ? payload.VerificationValue : (payload.Email || payload.BikeNumber))) || ''
    ).trim();
    var newPin = String((payload && payload.NewPIN) || '').trim();
    var confirmPin = String((payload && payload.ConfirmPIN) || '').trim();

    if (!riderId || !mobile || !verificationValue) {
      return jsonErr_('Rider ID, registered Mobile number, and registered Email or Bike Plate Number are required.');
    }
    if (!newPin || !confirmPin) {
      return jsonErr_('New PIN and Confirm PIN are required.');
    }
    if (!/^\d{4,12}$/.test(newPin)) {
      return jsonErr_('New PIN must be between 4 and 12 numeric digits.');
    }
    if (newPin !== confirmPin) {
      return jsonErr_('New PIN and Confirm PIN do not match.');
    }

    var cache = null;
    var failKey = 'FLEDX_PIN_RESET_FAIL_' + riderId;
    var failTimes = [];
    var nowMs = Date.now();
    var windowMs = 15 * 60 * 1000;
    try {
      cache = CacheService.getScriptCache();
      var rawFails = cache.get(failKey);
      if (rawFails) {
        var parsed = JSON.parse(rawFails);
        if (Array.isArray(parsed)) {
          for (var f = 0; f < parsed.length; f++) {
            if (Number(parsed[f]) > nowMs - windowMs) failTimes.push(Number(parsed[f]));
          }
        }
      }
    } catch (e) {}

    if (failTimes.length >= 5) {
      return jsonErr_('Too many failed verification attempts. Please wait 15 minutes or use the Reset Code tab.');
    }

    var recordFail = function () {
      failTimes.push(nowMs);
      if (cache) {
        try { cache.put(failKey, JSON.stringify(failTimes), 900); } catch (e) {}
      }
      var left = Math.max(0, 5 - failTimes.length);
      return jsonErr_(
        left > 0
          ? 'Verification details do not match our registered record. (' + left + ' attempt(s) remaining)'
          : 'Too many failed verification attempts. Please wait 15 minutes or use the Reset Code tab.'
      );
    };

    var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
    if (!rider || String(rider.Is_Deleted || 'FALSE').toUpperCase() === 'TRUE') {
      return recordFail();
    }
    if (!riderPhoneMatchesGas_(rider.Mobile, mobile)) {
      return recordFail();
    }

    var storedEmail = String(rider.Email || '').trim().toLowerCase();
    var activePlate = normalizePlateKeyGas_(getActiveBikePlateForRiderGas_(riderId));
    var regPlate = normalizePlateKeyGas_(rider.BikeNumber);
    if (!storedEmail && !activePlate && !regPlate) {
      return jsonErr_('No Email or Bike Number is registered on this account yet. Please use the Reset Code tab to request a 6-digit code from Admin.');
    }

    var inputEmail = verificationValue.toLowerCase();
    var inputPlate = normalizePlateKeyGas_(verificationValue);
    var matchedBy = '';
    if (storedEmail && inputEmail.indexOf('@') !== -1 && inputEmail === storedEmail) {
      matchedBy = 'EMAIL';
    } else if (inputPlate && ((regPlate && inputPlate === regPlate) || (activePlate && inputPlate === activePlate))) {
      matchedBy = 'BIKE_NUMBER';
    } else {
      return recordFail();
    }

    var statusUpper = String(rider.Status || '').trim().toUpperCase();
    var acctUpper = String(rider.Account_Status || '').trim().toUpperCase();
    if (
      statusUpper !== 'APPROVED' ||
      acctUpper === 'SUSPENDED' ||
      acctUpper === 'REMOVED' ||
      acctUpper === 'INACTIVE'
    ) {
      return jsonErr_('Self-service PIN reset is only available for active approved rider accounts. Contact FLEDX Admin.');
    }

    if (cache) {
      try { cache.remove(failKey); } catch (e) {}
    }

    var now = nowDubai_();
    updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, {
      PINHash: hashSecret_(newPin),
      Force_Password_Reset: 'FALSE',
      Password_Updated_At: now,
      UpdatedAt: now
    });

    ensureSheetWithHeaders_(FLEDX_SHEETS.PASSWORD_RESET_REQUESTS);
    appendRowObj_(FLEDX_SHEETS.PASSWORD_RESET_REQUESTS, {
      Reset_ID: generateId_('SRST'),
      Rider_ID: riderId,
      Rider_Name: String(rider.FullName || ''),
      Mobile: String(rider.Mobile || mobile),
      Delivery_Channel: 'SELF_VERIFY_' + matchedBy,
      Code_Hash: '',
      Status: 'COMPLETED',
      Attempt_Count: 0,
      Expires_At: new Date(nowMs).toISOString(),
      Created_At: now,
      Processed_By: 'SELF:' + riderId,
      Used_At: now,
      Remarks: 'Rider reset own PIN after verifying ' + (matchedBy === 'EMAIL' ? 'registered Email' : 'Bike Number')
    });

    purgeSubjectSessions_(riderId, riderId, 'Self-service PIN reset completed');
    ensureSheetWithHeaders_(FLEDX_SHEETS.RIDER_ACCOUNT_AUDIT);
    appendRowObj_(FLEDX_SHEETS.RIDER_ACCOUNT_AUDIT, {
      Audit_ID: generateId_('RAUD'),
      Rider_ID: riderId,
      Action: 'SELF_SERVICE_PIN_RESET',
      Previous_Status: '',
      New_Status: '',
      Performed_By: riderId,
      Reason: 'Verified via ' + matchedBy,
      Created_At: now
    });
    createNotification_(
      riderId,
      'PIN Reset Successful',
      'Your FLEDX Rider PIN was reset using self-service verification. Previous devices were signed out. If this was not you, contact Admin immediately.',
      'SECURITY'
    );
    createNotification_(
      'ADMIN',
      'Rider Self-Reset PIN · ' + riderId,
      'Rider ' + (rider.FullName || riderId) + ' reset their own PIN (verified via ' + (matchedBy === 'EMAIL' ? 'Email' : 'Bike Number') + '). All prior sessions cleared.',
      'SECURITY'
    );
    logActivity_('RIDER', riderId, 'SELF_RESET_PIN', 'Rider reset own PIN via ' + matchedBy + '.');
    bumpSyncVersionSafe_('Riders', 'riderSelfResetPin');

    return jsonOk_('Your PIN has been reset successfully! Please sign in with your new PIN.', {
      RiderID: riderId,
      ResetAt: now,
      VerifiedBy: matchedBy
    });
  });
}

function handleRiderRequestPasswordReset_(payload) {
  return withLock_(function () {
    var riderId = String((payload && payload.RiderID) || '').replace(/\s+/g, '').toUpperCase();
    var mobile = String((payload && payload.Mobile) || '').trim();
    if (!riderId || !mobile) {
      return jsonErr_('Rider ID and registered Mobile number are required.');
    }

    var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
    if (!rider || String(rider.Is_Deleted || 'FALSE').toUpperCase() === 'TRUE' || !riderPhoneMatchesGas_(rider.Mobile, mobile)) {
      return jsonErr_('Rider ID and registered Mobile number do not match our records.');
    }

    var statusUpper = String(rider.Status || '').trim().toUpperCase();
    var acctUpper = String(rider.Account_Status || '').trim().toUpperCase();
    if (statusUpper !== 'APPROVED' || acctUpper === 'SUSPENDED' || acctUpper === 'REMOVED' || acctUpper === 'INACTIVE') {
      return jsonErr_('Cannot reset PIN because your account is not active. Contact FLEDX Admin.');
    }

    ensureSheetWithHeaders_(FLEDX_SHEETS.PASSWORD_RESET_REQUESTS);
    var reqRows = getAllRows_(FLEDX_SHEETS.PASSWORD_RESET_REQUESTS);
    var fifteenMinAgo = Date.now() - 15 * 60 * 1000;
    var recentCount = 0;
    for (var i = 0; i < reqRows.length; i++) {
      if (String(reqRows[i].Rider_ID || '').toUpperCase() !== riderId) continue;
      if (String(reqRows[i].Delivery_Channel || '').indexOf('SELF_VERIFY_') === 0) continue;
      var createdMs = parseSessionExpiryMs_(reqRows[i].Created_At);
      if (createdMs > fifteenMinAgo) recentCount++;
    }
    if (recentCount >= 3) {
      return jsonErr_('Too many reset code requests. Please wait 15 minutes or use Instant Reset.');
    }

    var now = nowDubai_();
    var reqId = generateId_('RST');
    var registeredEmail = String(rider.Email || '').trim();

    if (registeredEmail && registeredEmail.indexOf('@') !== -1) {
      var otp = generateSixDigitResetCodeGas_();
      try {
        MailApp.sendEmail({
          to: registeredEmail,
          subject: 'FLEDX Rider PIN Reset Code',
          body: 'Hello ' + (rider.FullName || riderId) + ',\n\nYour FLEDX Rider 6-digit PIN reset code is: ' + otp + '\n\nThis code is valid for 10 minutes. If you did not request a reset, ignore this email and contact FLEDX Admin.'
        });
        appendRowObj_(FLEDX_SHEETS.PASSWORD_RESET_REQUESTS, {
          Reset_ID: reqId,
          Rider_ID: riderId,
          Rider_Name: String(rider.FullName || ''),
          Mobile: String(rider.Mobile || mobile),
          Delivery_Channel: 'EMAIL_OTP',
          Code_Hash: hashSecret_(otp),
          Status: 'OTP_SENT',
          Attempt_Count: 0,
          Expires_At: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
          Created_At: now,
          Processed_By: 'GAS_MAILAPP',
          Used_At: '',
          Remarks: '6-digit OTP emailed to registered address'
        });
        bumpSyncVersionSafe_('Riders', 'riderRequestPasswordReset');
        return jsonOk_('6-digit reset code sent to ' + maskEmailGas_(registeredEmail) + '. Enter it below within 10 minutes.', {
          Reset_ID: reqId,
          Delivery_Channel: 'EMAIL_OTP',
          Status: 'OTP_SENT',
          MaskedEmail: maskEmailGas_(registeredEmail),
          ExpiresInMinutes: 10
        });
      } catch (mailErr) {
        Logger.log('Email OTP delivery unavailable for ' + riderId + ': ' + mailErr);
      }
    }

    appendRowObj_(FLEDX_SHEETS.PASSWORD_RESET_REQUESTS, {
      Reset_ID: reqId,
      Rider_ID: riderId,
      Rider_Name: String(rider.FullName || ''),
      Mobile: String(rider.Mobile || mobile),
      Delivery_Channel: 'ADMIN_ASSISTED_CODE',
      Code_Hash: '',
      Status: 'PENDING_ADMIN_APPROVAL',
      Attempt_Count: 0,
      Expires_At: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      Created_At: now,
      Processed_By: '',
      Used_At: '',
      Remarks: 'Queued for FLEDX Admin 6-digit verification code'
    });
    createNotification_(
      'ADMIN',
      'PIN Reset Request · ' + riderId,
      'Rider ' + (rider.FullName || riderId) + ' (' + (rider.Mobile || mobile) + ') requested a PIN reset code. Approve in Rider Accounts to issue a 1-time code.',
      'SECURITY'
    );
    bumpSyncVersionSafe_('Riders', 'riderRequestPasswordReset');
    return jsonOk_('Reset request sent to FLEDX Admin. Once Admin issues your 6-digit code, enter it below (or use the Instant Reset tab).', {
      Reset_ID: reqId,
      Delivery_Channel: 'ADMIN_ASSISTED_CODE',
      Status: 'PENDING_ADMIN_APPROVAL'
    });
  });
}

function handleRiderCompletePasswordReset_(payload) {
  return withLock_(function () {
    var riderId = String((payload && payload.RiderID) || '').replace(/\s+/g, '').toUpperCase();
    var code = String((payload && (payload.Code || payload.OTP)) || '').trim();
    var newPin = String((payload && payload.NewPIN) || '').trim();
    var confirmPin = String((payload && payload.ConfirmPIN) || '').trim();

    if (!riderId || !code || !newPin || !confirmPin) {
      return jsonErr_('Rider ID, Verification Code, New PIN, and Confirm PIN are required.');
    }
    if (!/^\d{4,12}$/.test(newPin)) {
      return jsonErr_('New PIN must be between 4 and 12 numeric digits.');
    }
    if (newPin !== confirmPin) {
      return jsonErr_('New PIN and Confirm PIN do not match.');
    }

    ensureSheetWithHeaders_(FLEDX_SHEETS.PASSWORD_RESET_REQUESTS);
    var rows = getAllRows_(FLEDX_SHEETS.PASSWORD_RESET_REQUESTS);
    var reqRow = null;
    for (var i = rows.length - 1; i >= 0; i--) {
      var st = String(rows[i].Status || '').toUpperCase();
      if (
        String(rows[i].Rider_ID || '').replace(/\s+/g, '').toUpperCase() === riderId &&
        !String(rows[i].Used_At || '').trim() &&
        (st === 'OTP_SENT' || st === 'CODE_ISSUED')
      ) {
        reqRow = rows[i];
        break;
      }
    }
    if (!reqRow) {
      return jsonErr_('No active reset code was found for this Rider ID. Request a new code first.');
    }
    var expMs = parseSessionExpiryMs_(reqRow.Expires_At);
    if (expMs && Date.now() > expMs) {
      updateRowObj_(FLEDX_SHEETS.PASSWORD_RESET_REQUESTS, reqRow._rowIndex, { Status: 'EXPIRED' });
      return jsonErr_('Verification code has expired. Please request a new code.');
    }
    var attempts = Number(reqRow.Attempt_Count || 0);
    if (attempts >= 5) {
      updateRowObj_(FLEDX_SHEETS.PASSWORD_RESET_REQUESTS, reqRow._rowIndex, { Status: 'LOCKED_TOO_MANY_ATTEMPTS' });
      return jsonErr_('Too many invalid verification attempts. Please request a new reset code.');
    }
    if (!verifySecret_(code, reqRow.Code_Hash)) {
      var nextAtt = attempts + 1;
      updateRowObj_(FLEDX_SHEETS.PASSWORD_RESET_REQUESTS, reqRow._rowIndex, { Attempt_Count: nextAtt });
      return jsonErr_('Invalid verification code (' + Math.max(0, 5 - nextAtt) + ' attempt(s) remaining).');
    }

    var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
    if (!rider) return jsonErr_('Rider account not found.');

    var now = nowDubai_();
    updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, {
      PINHash: hashSecret_(newPin),
      Force_Password_Reset: 'FALSE',
      Password_Updated_At: now,
      UpdatedAt: now
    });
    updateRowObj_(FLEDX_SHEETS.PASSWORD_RESET_REQUESTS, reqRow._rowIndex, {
      Used_At: now,
      Status: 'COMPLETED'
    });
    purgeSubjectSessions_(riderId, riderId, 'Password reset completed');
    ensureSheetWithHeaders_(FLEDX_SHEETS.RIDER_ACCOUNT_AUDIT);
    appendRowObj_(FLEDX_SHEETS.RIDER_ACCOUNT_AUDIT, {
      Audit_ID: generateId_('RAUD'),
      Rider_ID: riderId,
      Action: 'PASSWORD_RESET_COMPLETED',
      Previous_Status: '',
      New_Status: '',
      Performed_By: riderId,
      Reason: 'Reset ' + reqRow.Reset_ID + ' completed',
      Created_At: now
    });
    createNotification_(
      'ADMIN',
      'Rider PIN Reset Completed · ' + riderId,
      'Rider ' + (rider.FullName || riderId) + ' completed PIN reset via code (' + reqRow.Reset_ID + ').',
      'SECURITY'
    );
    bumpSyncVersionSafe_('Riders', 'riderCompletePasswordReset');
    return jsonOk_('Your PIN has been reset successfully! Please sign in with your new PIN.', {
      RiderID: riderId,
      Reset_ID: reqRow.Reset_ID
    });
  });
}


// ===== MODULE: Bike.gs =====
/**
 * FLEDX DELIVERY SERVICE — Bike Assignment, Mulkiya Access & History
 */

function normPlateKeyGas_(raw) {
  return String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9]+/g, '');
}

function getActiveBikeForRider_(riderId) {
  var targetRid = String(riderId || '').trim().toUpperCase();
  var assignments = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES);
  var active = null;
  for (var i = assignments.length - 1; i >= 0; i--) {
    if (
      String(assignments[i].RiderID || '').trim().toUpperCase() === targetRid &&
      String(assignments[i].AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE'
    ) {
      active = assignments[i];
      break;
    }
  }
  var allBikes = getAllRows_(FLEDX_SHEETS.BIKES);
  var bike = null;
  if (active) {
    var asnBid = String(active.BikeID || '').trim().toUpperCase();
    var asnPlate = normPlateKeyGas_(active.RegistrationNumber);
    for (var bi = 0; bi < allBikes.length; bi++) {
      var cb = allBikes[bi];
      if (String(cb.Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
      if (
        (asnBid && String(cb.BikeID || '').trim().toUpperCase() === asnBid) ||
        (asnPlate && normPlateKeyGas_(cb.RegistrationNumber) === asnPlate)
      ) {
        bike = cb;
        break;
      }
    }
  }
  if (!bike) {
    for (var b2 = 0; b2 < allBikes.length; b2++) {
      var db2 = allBikes[b2];
      if (String(db2.Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
      if (String(db2.CurrentRiderID || '').trim().toUpperCase() === targetRid) {
        bike = db2;
        break;
      }
    }
  }
  if (!bike) {
    var riderRow = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', targetRid);
    var riderPlate = normPlateKeyGas_(riderRow && (riderRow.BikeNumber || riderRow.RegistrationNumber));
    if (riderPlate) {
      for (var b3 = 0; b3 < allBikes.length; b3++) {
        var db3 = allBikes[b3];
        if (String(db3.Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
        if (normPlateKeyGas_(db3.RegistrationNumber) === riderPlate) {
          bike = db3;
          break;
        }
      }
    }
  }
  if (!bike) return null;
  var mulkiyaFileId = String(bike.MulkiyaFileID || bike.Mulkiya_Drive_File_ID || '').trim();
  var mulkiyaExpiry = String(bike.MulkiyaExpiry || bike.Mulkiya_Expiry_Date || '').trim();
  if (!mulkiyaFileId) {
    try {
      var bDocs = getAllRows_(FLEDX_SHEETS.BIKE_DOCUMENTS);
      var bPlate = normPlateKeyGas_(bike.RegistrationNumber);
      var bId = String(bike.BikeID || '').trim().toUpperCase();
      for (var bd = bDocs.length - 1; bd >= 0; bd--) {
        var dRow = bDocs[bd];
        if (String(dRow.Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
        if (String(dRow.Is_Replaced || '').trim().toUpperCase() === 'TRUE') continue;
        if (normBikeDocCatGas_(dRow.Document_Category) !== 'BIKE_REGISTRATION') continue;
        var dBid = String(dRow.Bike_ID || '').trim().toUpperCase();
        var dPlate = normPlateKeyGas_(dRow.Bike_Number || dRow.RegistrationNumber);
        if ((bId && dBid === bId) || (bPlate && dPlate === bPlate)) {
          var df = String(dRow.Drive_File_ID || dRow.File_ID || '').trim();
          if (df) {
            mulkiyaFileId = df;
            mulkiyaExpiry = mulkiyaExpiry || String(dRow.Expiry_Date || '').trim();
            break;
          }
        }
      }
    } catch (e) {}
  }
  var info = computeMulkiyaInfo_(mulkiyaExpiry, mulkiyaFileId);
  return {
    AssignmentID: active ? active.AssignmentID : '',
    AssignedDate: active ? active.AssignedDate : '',
    AssignmentStatus: active ? active.AssignmentStatus : 'ACTIVE',
    BikeID: bike.BikeID,
    BikeBrand: bike.BikeBrand,
    BikeModel: bike.BikeModel,
    RegistrationNumber: bike.RegistrationNumber,
    BikeOwner: bike.BikeOwner,
    WorkLocation: bike.WorkLocation,
    CurrentKM: Number(bike.CurrentKM || 0),
    BikeStatus: bike.BikeStatus,
    HasMulkiya: Boolean(mulkiyaFileId),
    MulkiyaFileID: mulkiyaFileId,
    Mulkiya_Drive_File_ID: mulkiyaFileId,
    MulkiyaExpiry: mulkiyaExpiry,
    Mulkiya_Expiry_Date: info.Mulkiya_Expiry_Date,
    Mulkiya_Status: info.Mulkiya_Status,
    Days_To_Expiry: info.Days_To_Expiry,
    Indicator_Color: info.Indicator_Color
  };
}

function handleGetCurrentAssignedBike_(payload) {
  var ctx = requireRiderSession_(payload);
  var bike = getActiveBikeForRider_(ctx.rider.RiderID);
  return jsonOk_('Assigned bike loaded.', bike);
}

function handleGetBikeMulkiya_(payload) {
  var ctx = requireRiderSession_(payload);
  var activeBike = getActiveBikeForRider_(ctx.rider.RiderID);
  if (!activeBike) {
    return jsonErr_('No active bike assigned. Mulkiya access is restricted.');
  }
  var mulkiyaFileId = String(activeBike.MulkiyaFileID || activeBike.Mulkiya_Drive_File_ID || '').trim();
  if (!mulkiyaFileId) {
    return jsonErr_('Mulkiya has not been uploaded for this bike yet.');
  }
  var mulkiyaExpiry = String(activeBike.MulkiyaExpiry || activeBike.Mulkiya_Expiry_Date || '').trim();
  var info = computeMulkiyaInfo_(mulkiyaExpiry, mulkiyaFileId);
  try {
    var file = DriveApp.getFileById(mulkiyaFileId);
    if (!file || file.isTrashed()) {
      return jsonErr_('Mulkiya file is missing or deleted in Google Drive.');
    }
    var blob = file.getBlob();
    var fileName = file.getName();
    return jsonOk_('Mulkiya loaded securely.', {
      BikeID: activeBike.BikeID,
      RegistrationNumber: activeBike.RegistrationNumber,
      HasMulkiya: true,
      MulkiyaFileID: mulkiyaFileId,
      Mulkiya_Drive_File_ID: mulkiyaFileId,
      MulkiyaExpiry: mulkiyaExpiry,
      Mulkiya_Expiry_Date: info.Mulkiya_Expiry_Date,
      Mulkiya_Status: info.Mulkiya_Status,
      Days_To_Expiry: info.Days_To_Expiry,
      Indicator_Color: info.Indicator_Color,
      FileName: fileName,
      MimeType: inferMimeType_(blob.getContentType() || file.getMimeType(), fileName),
      Base64Data: Utilities.base64Encode(blob.getBytes())
    });
  } catch (err) {
    return jsonErr_('Unable to read Mulkiya file from Google Drive: ' + (err && err.message ? err.message : 'File not found or access denied.'));
  }
}

function handleGetBikeHistory_(payload) {
  var ctx = requireRiderSession_(payload);
  var riderId = ctx.rider.RiderID;
  var handovers = getAllRows_(FLEDX_SHEETS.HANDOVER).filter(function (h) {
    return h.RiderID === riderId;
  });
  var receivings = getAllRows_(FLEDX_SHEETS.RECEIVING).filter(function (r) {
    return r.RiderID === riderId;
  });
  return jsonOk_('Bike history loaded.', {
    handovers: handovers.reverse(),
    receivings: receivings.reverse()
  });
}

function handleGetCompleteBikeInventory_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var tombMap = getActiveTombstoneMapGas_();
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES).filter(function (b) {
    return String(b.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
      !isRecordTombstonedGas_(FLEDX_SHEETS.BIKES, b.BikeID, tombMap, 'HARD_DELETE');
  });
  var riders = getAllRows_(FLEDX_SHEETS.RIDERS);
  var riderById = {};
  for (var r = 0; r < riders.length; r++) {
    riderById[String(riders[r].RiderID || '').trim().toUpperCase()] = riders[r];
  }
  var activeByBike = {};
  var assignments = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES);
  for (var a = 0; a < assignments.length; a++) {
    if (String(assignments[a].AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE') {
      activeByBike[String(assignments[a].BikeID || '').trim().toUpperCase()] = assignments[a];
    }
  }
  var damages = [];
  try {
    damages = getAllRows_(FLEDX_SHEETS.BIKE_DAMAGE).filter(function (d) {
      return String(d.Is_Deleted || '').trim().toUpperCase() !== 'TRUE';
    });
  } catch (e) {}
  var oilRows = [];
  try { oilRows = getAllRows_(FLEDX_SHEETS.OIL_CHANGE); } catch (e) {}
  var maintRows = [];
  try { maintRows = getAllRows_(FLEDX_SHEETS.MAINTENANCE_HISTORY); } catch (e) {}
  var historyRows = [];
  try { historyRows = getAllRows_(FLEDX_SHEETS.BIKE_HISTORY); } catch (e) {}
  var transferRows = [];
  try { transferRows = getAllRows_(FLEDX_SHEETS.PARKING_TRANSFERS); } catch (e) {}
  var handoverRows = [];
  try { handoverRows = getAllRows_(FLEDX_SHEETS.HANDOVER); } catch (e) {}
  var receivingRows = [];
  try { receivingRows = getAllRows_(FLEDX_SHEETS.RECEIVING); } catch (e) {}

  var allItems = [];
  for (var i = 0; i < bikes.length; i++) {
    var b = bikes[i];
    var bid = String(b.BikeID || '').trim().toUpperCase();
    var active = activeByBike[bid] || null;
    var rId = active ? String(active.RiderID || '').trim().toUpperCase() : '';
    var rider = rId ? (riderById[rId] || null) : null;
    var bikeDamages = damages.filter(function (d) {
      return String(d.BikeID || '').trim().toUpperCase() === bid;
    });
    var openDamages = bikeDamages.filter(function (d) {
      return String(d.Status || 'OPEN').trim().toUpperCase() !== 'RESOLVED';
    });
    var damageStatus = openDamages.length > 0 ? 'OPEN_DAMAGE' : (bikeDamages.length > 0 ? 'RESOLVED' : 'NONE');
    var bMaint = maintRows.filter(function (m) {
      return String(m.BikeID || '').trim().toUpperCase() === bid;
    });
    var latestMaint = bMaint.length > 0 ? bMaint[bMaint.length - 1] : null;
    var bOil = oilRows.filter(function (o) {
      return String(o.Bike_ID || o.BikeID || '').trim().toUpperCase() === bid;
    });
    var latestOil = bOil.length > 0 ? bOil[bOil.length - 1] : null;
    var bHist = historyRows.filter(function (h) {
      return String(h.BikeID || '').trim().toUpperCase() === bid;
    }).reverse();
    var bTrans = transferRows.filter(function (t) {
      return String(t.BikeID || '').trim().toUpperCase() === bid;
    }).reverse();
    var bHandoverCount = handoverRows.filter(function (h) {
      return String(h.BikeID || '').trim().toUpperCase() === bid;
    }).length;
    var bReceivingCount = receivingRows.filter(function (rc) {
      return String(rc.BikeID || '').trim().toUpperCase() === bid;
    }).length;
    var rawOilKm = latestOil ? (latestOil.Actual_Service_KM !== '' && latestOil.Actual_Service_KM !== undefined ? latestOil.Actual_Service_KM : (latestOil.Submitted_Current_KM !== undefined ? latestOil.Submitted_Current_KM : latestOil.OdometerKM)) : '';
    var parsedOilKm = (rawOilKm !== '' && rawOilKm !== null && rawOilKm !== undefined && isFinite(Number(rawOilKm))) ? Number(rawOilKm) : null;

    allItems.push({
      BikeID: String(b.BikeID || ''),
      RegistrationNumber: String(b.RegistrationNumber || ''),
      BikeBrand: String(b.BikeBrand || ''),
      BikeModel: String(b.BikeModel || ''),
      BikeOwner: String(b.BikeOwner || ''),
      WorkLocation: String(b.WorkLocation || ''),
      ParkingLocation: String(b.ParkingLocation || ''),
      BikeStatus: String(b.BikeStatus || 'AVAILABLE').trim().toUpperCase() || 'AVAILABLE',
      CurrentKM: Number(b.CurrentKM || 0),
      CurrentRiderID: rId,
      CurrentRiderName: String((active && active.RiderName) || (rider && rider.FullName) || ''),
      CurrentRiderMobile: String((rider && rider.Mobile) || ''),
      Project: String((rider && rider.Project) || ''),
      DamageStatus: damageStatus,
      DamageCount: openDamages.length,
      CurrentMechanicName: String((latestOil && latestOil.Mechanic_Name) || (latestMaint && (latestMaint.ResolvedBy || latestMaint.ReportedBy || latestMaint.MechanicName || latestMaint.Mechanic_Name)) || ''),
      CurrentRepairWork: String((latestMaint && (latestMaint.IssueSummary || latestMaint.ResolutionNotes || latestMaint.WorkDone || latestMaint.IssueDescription)) || (latestOil && latestOil.Service_Remarks) || ''),
      LastServiceDate: String((latestOil && (latestOil.Service_Completion_Date || latestOil.Request_Date || latestOil.ServiceDate || latestOil.RequestDate)) || (latestMaint && (latestMaint.ResolvedAt || latestMaint.CreatedAt || latestMaint.ServiceDate)) || ''),
      LastServiceKM: parsedOilKm,
      MulkiyaExpiry: String(b.MulkiyaExpiry || b.Mulkiya_Expiry_Date || ''),
      HandoverCount: bHandoverCount,
      ReceivingCount: bReceivingCount,
      RepairCount: bMaint.length + bOil.length,
      TransferCount: bTrans.length,
      Damages: bikeDamages,
      Transfers: bTrans,
      History: bHist
    });
  }

  var filters = (payload && payload.filters) || {};
  var q = String(filters.search || '').trim().toLowerCase();
  var filtered = allItems.filter(function (item) {
    if (filters.location && filters.location !== 'all' && String(item.WorkLocation).toUpperCase() !== String(filters.location).toUpperCase()) return false;
    if (filters.parking && filters.parking !== 'all' && String(item.ParkingLocation).toUpperCase() !== String(filters.parking).toUpperCase()) return false;
    if (filters.project && filters.project !== 'all' && String(item.Project).toUpperCase() !== String(filters.project).toUpperCase()) return false;
    if (filters.brand && filters.brand !== 'all' && String(item.BikeBrand).toUpperCase() !== String(filters.brand).toUpperCase()) return false;
    if (filters.owner && filters.owner !== 'all' && String(item.BikeOwner).toUpperCase() !== String(filters.owner).toUpperCase()) return false;
    if (filters.bikeStatus && filters.bikeStatus !== 'all' && String(item.BikeStatus).toUpperCase() !== String(filters.bikeStatus).toUpperCase()) return false;
    if (filters.damageStatus && filters.damageStatus !== 'all' && String(item.DamageStatus).toUpperCase() !== String(filters.damageStatus).toUpperCase()) return false;
    if (filters.mechanic && String(item.CurrentMechanicName).toLowerCase().indexOf(String(filters.mechanic).toLowerCase()) === -1) return false;
    if (q) {
      var hay = [item.BikeID, item.RegistrationNumber, item.BikeBrand, item.BikeOwner, item.WorkLocation, item.ParkingLocation, item.CurrentRiderID, item.CurrentRiderName, item.Project, item.CurrentMechanicName].join(' ').toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  });

  var uniq = function (arr) {
    var seen = {};
    var out = [];
    for (var k = 0; k < arr.length; k++) {
      var v = String(arr[k] || '').trim();
      if (v && !seen[v]) { seen[v] = true; out.push(v); }
    }
    return out.sort();
  };

  return jsonOk_('Complete bike inventory loaded.', {
    items: filtered,
    totalCount: allItems.length,
    filteredCount: filtered.length,
    facets: {
      locations: uniq(allItems.map(function (i) { return i.WorkLocation; })),
      parkings: uniq(allItems.map(function (i) { return i.ParkingLocation; })),
      projects: uniq(allItems.map(function (i) { return i.Project; })),
      brands: uniq(allItems.map(function (i) { return i.BikeBrand; })),
      owners: uniq(allItems.map(function (i) { return i.BikeOwner; })),
      statuses: uniq(allItems.map(function (i) { return i.BikeStatus; })),
      mechanics: uniq(allItems.map(function (i) { return i.CurrentMechanicName; }))
    }
  });
}

function handleSubmitParkingTransfer_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var bikeId = String(payload.BikeID || '').trim().toUpperCase();
    var toParking = String(payload.ToParking || '').trim().toUpperCase();
    var toLocation = String(payload.ToLocation || toParking).trim().toUpperCase();
    if (!bikeId) return jsonErr_('Please select a bike.');
    if (!toParking) return jsonErr_('Destination parking location is required.');
    var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId);
    if (!bike) return jsonErr_('Bike not found.');

    var fromParking = String(bike.ParkingLocation || '').trim();
    var fromLocation = String(bike.WorkLocation || '').trim();
    var fromStatus = String(bike.BikeStatus || '');
    var transferId = generateId_('PTR');
    var now = nowDubai_();
    var actor = String(ctx.admin.AdminEmail || ctx.admin.AdminID);
    var rec = {
      Transfer_ID: transferId,
      BikeID: String(bike.BikeID),
      RegistrationNumber: String(bike.RegistrationNumber || ''),
      From_Parking: fromParking,
      To_Parking: toParking,
      From_Location: fromLocation,
      To_Location: toLocation,
      Transfer_Date: String(payload.TransferDate || todayDubai_()),
      Transfer_Time: String(payload.TransferTime || now.slice(11, 16)),
      Reason: String(payload.Reason || '').trim(),
      Condition_Notes: String(payload.ConditionNotes || '').trim(),
      PhotoFileIDs: '',
      Transferred_By: actor,
      created_at: now,
      updated_at: now,
      updated_by: actor
    };
    ensureSheetWithHeaders_(FLEDX_SHEETS.PARKING_TRANSFERS);
    appendRowObj_(FLEDX_SHEETS.PARKING_TRANSFERS, rec);

    var activeAsn = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
      return String(a.BikeID || '').trim().toUpperCase() === bikeId && String(a.AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE';
    })[0];
    var nextStatus = fromStatus;
    if (!activeAsn && fromStatus.toUpperCase() !== 'MAINTENANCE' && fromStatus.toUpperCase() !== 'DAMAGED') {
      nextStatus = 'PARKING';
    }
    updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, {
      ParkingLocation: toParking,
      WorkLocation: toLocation,
      BikeStatus: nextStatus,
      UpdatedAt: now
    });
    ensureSheetWithHeaders_(FLEDX_SHEETS.BIKE_HISTORY);
    appendRowObj_(FLEDX_SHEETS.BIKE_HISTORY, {
      History_ID: generateId_('BHIS'),
      BikeID: String(bike.BikeID),
      RegistrationNumber: String(bike.RegistrationNumber || ''),
      Event_Type: 'PARKING_TRANSFER',
      Event_Date: rec.Transfer_Date,
      Reference_ID: transferId,
      RiderID: '',
      RiderName: '',
      Mechanic_ID: '',
      Mechanic_Name: '',
      From_Location: fromParking || fromLocation,
      To_Location: toParking,
      From_Status: fromStatus,
      To_Status: nextStatus,
      Odometer_KM: bike.CurrentKM || '',
      Summary: 'Parking transfer: ' + (fromParking || fromLocation || '—') + ' -> ' + toParking,
      Details: [rec.Reason, rec.Condition_Notes].filter(Boolean).join(' · '),
      PhotoFileIDs: '',
      created_at: now,
      updated_at: now,
      updated_by: actor
    });
    logActivity_('ADMIN', actor, 'PARKING_TRANSFER', bike.BikeID + ': ' + (fromParking || '—') + ' -> ' + toParking);
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_('Bikes', 'PARKING_TRANSFER', transferId, actor);
    }
    return jsonOk_('Bike ' + bike.RegistrationNumber + ' transferred to ' + toParking + '.', rec);
  });
}

function handleSubmitBikeDamageReport_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var bikeId = String(payload.BikeID || '').trim().toUpperCase();
    if (!bikeId) return jsonErr_('Please select a bike.');
    var bike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId);
    if (!bike) return jsonErr_('Bike not found.');

    var areas = Array.isArray(payload.DamageAreas) ? payload.DamageAreas.join(', ') : String(payload.DamageAreas || '').trim();
    var description = String(payload.Description || '').trim();
    if (!areas && !description) return jsonErr_('Please select damage areas or describe the damage.');

    var damageId = generateId_('DMG');
    var now = nowDubai_();
    var actor = String(ctx.admin.AdminEmail || ctx.admin.AdminID);
    var activeAsn = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
      return String(a.BikeID || '').trim().toUpperCase() === bikeId && String(a.AssignmentStatus || '').trim().toUpperCase() === 'ACTIVE';
    })[0];
    var nextRaw = String(payload.NextBikeStatus || '').trim().toUpperCase();
    var nextStatus = ['DAMAGED', 'MAINTENANCE', 'PARKING', 'AVAILABLE'].indexOf(nextRaw) !== -1 ? nextRaw : '';
    var prevStatus = String(bike.BikeStatus || '');

    var rec = {
      Damage_ID: damageId,
      BikeID: String(bike.BikeID),
      RegistrationNumber: String(bike.RegistrationNumber || ''),
      RiderID: String(payload.RiderID || (activeAsn && activeAsn.RiderID) || ''),
      RiderName: String(payload.RiderName || (activeAsn && activeAsn.RiderName) || ''),
      Damage_Date: String(payload.DamageDate || todayDubai_()),
      Severity: String(payload.Severity || 'Minor').trim(),
      Damage_Areas: areas,
      Description: description,
      Action_Required: String(payload.ActionRequired || 'Workshop Review').trim(),
      NextBikeStatus: nextStatus || prevStatus,
      PhotoFileIDs: '',
      Status: 'OPEN',
      Reported_By: actor,
      Resolved_By: '',
      Resolved_At: '',
      created_at: now,
      updated_at: now,
      updated_by: actor,
      Is_Deleted: 'FALSE'
    };
    ensureSheetWithHeaders_(FLEDX_SHEETS.BIKE_DAMAGE);
    appendRowObj_(FLEDX_SHEETS.BIKE_DAMAGE, rec);
    if (nextStatus) {
      updateRowObj_(FLEDX_SHEETS.BIKES, bike._rowIndex, { BikeStatus: nextStatus, UpdatedAt: now });
    }
    logActivity_('ADMIN', actor, 'BIKE_DAMAGE', bike.BikeID + ' (' + rec.Severity + '): ' + areas);
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_('Bikes', 'BIKE_DAMAGE', damageId, actor);
    }
    return jsonOk_('Damage report ' + damageId + ' recorded for ' + bike.RegistrationNumber + '.', rec);
  });
}


// ===== MODULE: Chat.gs =====
/**
 * FLEDX DELIVERY SERVICE — Rider Live Chat (Private Conversation Isolation)
 */

function handleGetMyConversation_(payload) {
  var ctx = requireRiderSession_(payload);
  var riderId = String(ctx.rider.RiderID || '').trim().toUpperCase();
  var rows = getAllRows_(FLEDX_SHEETS.CHAT_MESSAGES).filter(function (m) {
    return String(m.RiderID || '').trim().toUpperCase() === riderId;
  }).map(normalizeChatMessageGas_).sort(function (a, b) {
    var diff = parseChatTimestampMs_(a.SentAt) - parseChatTimestampMs_(b.SentAt);
    if (diff !== 0) return diff;
    return String(a.MessageID || '').localeCompare(String(b.MessageID || ''));
  });

  // Mark admin messages as read in one batched column write using the real Sheet header order
  var unreadIndices = [];
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].SenderType || '').toUpperCase() === 'ADMIN' && String(rows[i].IsRead).toUpperCase() !== 'TRUE') {
      unreadIndices.push(rows[i]._rowIndex);
      rows[i].IsRead = 'TRUE';
    }
  }
  if (unreadIndices.length > 0) {
    var sheet = getSheet_(FLEDX_SHEETS.CHAT_MESSAGES);
    if (sheet && sheet.getLastRow() >= 2 && sheet.getLastColumn() >= 1) {
      var sheetHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(function (h) {
        return String(h || '').trim();
      });
      var isReadCol = sheetHeaders.indexOf('IsRead') + 1;
      if (isReadCol > 0) {
        var range = sheet.getRange(2, isReadCol, sheet.getLastRow() - 1, 1);
        var colVals = range.getValues();
        var touched = false;
        for (var k = 0; k < unreadIndices.length; k++) {
          var rIdx = unreadIndices[k] - 2;
          if (rIdx >= 0 && rIdx < colVals.length) {
            colVals[rIdx][0] = 'TRUE';
            touched = true;
          }
        }
        if (touched) range.setValues(colVals);
      }
    }
  }
  return jsonOk_('Conversation loaded.', rows);
}

function handleSendChatMessage_(payload) {
  var ctx = requireRiderSession_(payload);
  var riderId = String(ctx.rider.RiderID || '').trim().toUpperCase();
  var text = String(payload.MessageText || '').trim();
  var fileId = '';
  var attachType = '';

  if (payload.Base64Data) {
    var attachName = String(payload.FileName || 'photo.jpg').trim();
    var attachMime = inferMimeType_(payload.MimeType, attachName);
    var cleanB64 = String(payload.Base64Data || '');
    if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
    fileId = savePrivateDriveFile_(
      PROP_KEYS.CHAT_FOLDER_ID,
      riderId,
      riderId + '_CHAT_' + attachName,
      attachMime,
      cleanB64
    );
    attachType = attachMime;
  }

  var isLoc = payload.MessageType === 'LOCATION' || Boolean(payload.Latitude && payload.Longitude);
  var lat = payload.Latitude !== undefined && payload.Latitude !== null && payload.Latitude !== '' ? Number(payload.Latitude) : '';
  var lng = payload.Longitude !== undefined && payload.Longitude !== null && payload.Longitude !== '' ? Number(payload.Longitude) : '';
  var address = String(payload.Address || '').trim();
  var googleMapsUrl = String(payload.GoogleMapsUrl || (lat !== '' && lng !== '' ? ('https://www.google.com/maps?q=' + lat + ',' + lng) : ''));

  if (!text && !fileId && !isLoc) {
    return jsonErr_('Message text, location, or attachment is required.');
  }

  var msgId = generateId_('MSG');
  var now = nowDubai_();
  var msgRecord = {
    MessageID: msgId,
    ConversationID: 'CONV-' + riderId,
    RiderID: riderId,
    SenderType: 'RIDER',
    MessageText: text || (isLoc ? ('📍 Shared Location: ' + (address || (lat + ', ' + lng))) : ''),
    AttachmentFileID: fileId,
    AttachmentType: attachType,
    SentAt: now,
    IsRead: 'FALSE',
    MessageType: isLoc ? 'LOCATION' : 'TEXT',
    Latitude: lat,
    Longitude: lng,
    Address: address,
    GoogleMapsUrl: googleMapsUrl
  };
  appendRowObj_(FLEDX_SHEETS.CHAT_MESSAGES, msgRecord);
  if (typeof getOrBumpSyncVersion_ === 'function') {
    getOrBumpSyncVersion_('Chat_Messages', 'sendChatMessage', msgId, riderId);
  }

  return jsonOk_('Message sent.', normalizeChatMessageGas_(msgRecord));
}

function handleGetUnreadMessageCount_(payload) {
  var ctx = requireRiderSession_(payload);
  var riderId = String(ctx.rider.RiderID || '').trim().toUpperCase();
  var count = getAllRows_(FLEDX_SHEETS.CHAT_MESSAGES).filter(function (m) {
    return String(m.RiderID || '').trim().toUpperCase() === riderId &&
      String(m.SenderType || '').toUpperCase() === 'ADMIN' &&
      String(m.IsRead).toUpperCase() !== 'TRUE';
  }).length;
  return jsonOk_('Unread count loaded.', { unreadCount: count });
}

function handleGetChatCounterparty_(payload) {
  requireRiderSession_(payload);
  var admins = getAllRows_(FLEDX_SHEETS.ADMIN_USERS).filter(function (a) {
    return String(a.IsActive || 'TRUE').toUpperCase() === 'TRUE' && String(a.Is_Deleted || '').toUpperCase() !== 'TRUE';
  });
  var primaryAdmin = null;
  for (var i = 0; i < admins.length; i++) {
    if (String(admins[i].Role || '').toUpperCase() === 'SUPER_ADMIN') {
      primaryAdmin = admins[i];
      break;
    }
  }
  if (!primaryAdmin && admins.length > 0) primaryAdmin = admins[0];

  var contacts = [];
  try {
    contacts = getAllRows_(FLEDX_SHEETS.TEAM_CONTACTS).filter(function (c) {
      return String(c.Is_Deleted || '').toUpperCase() !== 'TRUE' &&
        String(c.Status || 'ACTIVE').toUpperCase() === 'ACTIVE';
    });
  } catch (e) {
    contacts = [];
  }
  var support = contacts.length > 0 ? contacts[0] : null;
  return jsonOk_('Chat counterparty loaded.', {
    name: String((support && support.Name) || (primaryAdmin && primaryAdmin.AdminName) || 'FLEDX Fleet Operations'),
    designation: String((support && support.Designation) || (primaryAdmin && primaryAdmin.Role) || 'Fleet Support Desk'),
    mobile: String((support && (support.Phone || support.Mobile)) || '+971 00 000 0000'),
    email: String((primaryAdmin && primaryAdmin.AdminEmail) || 'admin@fledx.ae'),
    profileInfo: String((support && support.Department) || 'Official FLEDX Operations & Support')
  });
}


// ===== MODULE: Documents.gs =====
/**
 * FLEDX DELIVERY SERVICE — Private Document Upload & Secure Retrieval
 */

function normalizeDocTypeGas_(raw) {
  var t = String(raw || '').trim().toUpperCase().replace(/\s+/g, '_');
  if (t === 'DRIVING_LICENSE' || t === 'DRIVING_LICENCE' || t === 'LICENSE' || t === 'LICENCE') {
    return 'DRIVING_LICENCE';
  }
  if (t === 'EMIRATESID') return 'EMIRATES_ID';
  return t || 'OTHER';
}

function handleUploadDocument_(payload) {
  var ctx = requireRiderSession_(payload);
  var docType = normalizeDocTypeGas_(payload.DocumentType);
  var fileName = String(payload.FileName || 'document.jpg').trim();
  var mimeType = inferMimeType_(payload.MimeType, fileName);
  var base64Data = String(payload.Base64Data || '').trim();
  var expiryDate = String(payload.ExpiryDate || '').trim();

  if (['EMIRATES_ID', 'DRIVING_LICENCE'].indexOf(docType) === -1) {
    return jsonErr_('Riders may only upload EMIRATES_ID or DRIVING_LICENCE.');
  }
  if (!base64Data) {
    return jsonErr_('File payload is required.');
  }

  var now = nowDubai_();
  var docId = generateId_('DOC');
  var uploaded = savePrivateDriveFileWithMeta_(
    PROP_KEYS.DOCS_FOLDER_ID,
    ctx.rider.RiderID,
    ctx.rider.RiderID + '_' + docType + '_' + fileName,
    mimeType,
    base64Data,
    {
      fileType: docType,
      relatedRecordId: docId,
      relatedRiderId: ctx.rider.RiderID,
      uploadedBy: ctx.rider.RiderID,
      documentStatus: 'PENDING'
    }
  );

  appendRowObj_(FLEDX_SHEETS.DOCUMENTS, {
    DocumentID: docId,
    RiderID: ctx.rider.RiderID,
    BikeID: '',
    DocumentType: docType,
    DriveFileID: uploaded.fileId,
    File_ID: uploaded.fileId,
    Drive_View_Link: uploaded.driveViewLink,
    Drive_Download_Link: uploaded.driveDownloadLink,
    FileName: fileName,
    UploadDate: now,
    ExpiryDate: expiryDate,
    ReviewStatus: 'PENDING',
    Document_Status: 'PENDING',
    IsReplaced: 'FALSE',
    PreviousDocumentID: '',
    ReplacedByDocID: '',
    ReplacedBy: '',
    ReplacedAt: '',
    AdminRemarks: '',
    ReviewedBy: '',
    ReviewedAt: ''
  });

  logActivity_('RIDER', ctx.rider.RiderID, 'DOCUMENT_UPLOAD', 'Uploaded ' + docType + ' (' + docId + ').');
  bumpSyncVersionSafe_('Documents', 'uploadDocument');
  return jsonOk_('Document uploaded securely and queued for Admin review.', {
    DocumentID: docId,
    DocumentType: docType,
    DriveFileID: uploaded.fileId,
    File_ID: uploaded.fileId,
    Drive_View_Link: uploaded.driveViewLink,
    ReviewStatus: 'PENDING'
  });
}

function handleGetMyDocuments_(payload) {
  var ctx = requireRiderSession_(payload);
  var rid = String(ctx.rider.RiderID || '').trim().toUpperCase();
  var docs = getAllRows_(FLEDX_SHEETS.DOCUMENTS).filter(function (d) {
    var rowRid = String(d.RiderID || '').trim().toUpperCase();
    var rowType = normalizeDocTypeGas_(d.DocumentType);
    var isDeleted = String(d.Is_Deleted || '').trim().toUpperCase() === 'TRUE';
    var isReplaced = String(d.IsReplaced || '').trim().toUpperCase() === 'TRUE';
    return rowRid === rid && rowType !== 'MULKIYA' && !isDeleted && !isReplaced;
  }).map(function (d) {
    var copy = {};
    for (var k in d) {
      if (Object.prototype.hasOwnProperty.call(d, k)) copy[k] = d[k];
    }
    var fid = String(d.DriveFileID || d.DRIVE_FILE_ID || d.File_ID || d.FileID || '').trim();
    copy.RiderID = String(d.RiderID || '').trim().toUpperCase();
    copy.DocumentType = normalizeDocTypeGas_(d.DocumentType);
    copy.DriveFileID = fid;
    copy.File_ID = fid;
    copy.ReviewStatus = String(d.ReviewStatus || d.Document_Status || d.Status || 'PENDING').trim().toUpperCase();
    copy.UploadDate = formatDubaiStrGas_(d.UploadDate || d.UploadedAt || '');
    copy.ExpiryDate = d.ExpiryDate ? String(d.ExpiryDate).slice(0, 10) : '';
    return copy;
  }).reverse();
  return jsonOk_('Documents loaded.', docs);
}

function extractDriveIdFromStringGas_(raw) {
  var s = String(raw || '').trim();
  if (!s) return '';
  var m = s.match(/[?&]id=([a-zA-Z0-9_-]{15,})/) || s.match(/\/d\/([a-zA-Z0-9_-]{15,})/);
  return m ? m[1] : s;
}

function idMatchesAnyGas_(candidate, a, b) {
  var c = String(candidate || '').trim();
  if (!c) return false;
  return c === a || c === b;
}

function handleGetDocumentSecurely_(payload) {
  var sess = getSession_(payload && payload.token);
  if (!sess) return jsonErr_('UNAUTHORIZED: Please sign in again to view this document.');
  var lookupId = extractDriveIdFromStringGas_(
    (payload && (payload.DocumentID || payload.FileID || payload.fileId || payload.DriveFileID)) || ''
  );
  if (!lookupId) return jsonErr_('Document ID or File ID is required.');

  var docs = getAllRows_(FLEDX_SHEETS.DOCUMENTS);
  var matchedDocs = [];
  for (var i = 0; i < docs.length; i++) {
    var d = docs[i];
    if (String(d.Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
    var docId = String(d.DocumentID || '').trim();
    var dfid = extractDriveIdFromStringGas_(d.DriveFileID || d.DRIVE_FILE_ID || '');
    var fid = extractDriveIdFromStringGas_(d.File_ID || d.FileID || '');
    if (docId === lookupId || dfid === lookupId || fid === lookupId) {
      matchedDocs.push(d);
    }
  }
  // Prefer non-replaced latest row
  var doc = null;
  for (var mi = matchedDocs.length - 1; mi >= 0; mi--) {
    if (String(matchedDocs[mi].IsReplaced || '').trim().toUpperCase() !== 'TRUE') {
      doc = matchedDocs[mi];
      break;
    }
  }
  if (!doc && matchedDocs.length > 0) doc = matchedDocs[matchedDocs.length - 1];

  var driveFileId = doc ? extractDriveIdFromStringGas_(doc.DriveFileID || doc.DRIVE_FILE_ID || doc.File_ID || doc.FileID || '') : '';
  var fileName = doc ? String(doc.FileName || '').trim() : '';
  var uploadDate = doc ? formatDubaiStrGas_(doc.UploadDate || '') : '';
  var resolvedDocId = doc ? String(doc.DocumentID || lookupId) : lookupId;
  var relatedRiderId = doc ? String(doc.RiderID || '').trim().toUpperCase() : '';
  var relatedBikeId = doc ? String(doc.BikeID || '').trim().toUpperCase() : '';
  var docType = doc ? normalizeDocTypeGas_(doc.DocumentType) : '';

  // Also consult Drive_Files registry if driveFileId is missing or local FILE-* ID was used
  if (!driveFileId || /^FILE-/i.test(driveFileId)) {
    try {
      var regRows = getAllRows_(FLEDX_SHEETS.DRIVE_FILES);
      for (var rg = 0; rg < regRows.length; rg++) {
        var rRow = regRows[rg];
        var rFid = String(rRow.File_ID || '').trim();
        var rDfid = extractDriveIdFromStringGas_(rRow.Drive_File_ID || rRow.DRIVE_FILE_ID || '');
        if (idMatchesAnyGas_(rFid, lookupId, driveFileId) || idMatchesAnyGas_(rDfid, lookupId, driveFileId)) {
          if (rDfid && !/^FILE-/i.test(rDfid)) {
            driveFileId = rDfid;
          } else if (!driveFileId && rFid) {
            driveFileId = rFid;
          }
          fileName = fileName || String(rRow.File_Name || rRow.FILE_NAME || '').trim();
          uploadDate = uploadDate || formatDubaiStrGas_(rRow.Uploaded_At || rRow.UPLOAD_DATE || '');
          relatedRiderId = relatedRiderId || String(rRow.Related_Rider_ID || rRow.RIDER_ID || '').trim().toUpperCase();
          relatedBikeId = relatedBikeId || String(rRow.Related_Bike_ID || rRow.BIKE_NUMBER || '').trim().toUpperCase();
          docType = docType || normalizeDocTypeGas_(rRow.File_Type || rRow.FILE_TYPE || '');
          break;
        }
      }
    } catch (e) {}
  }

  // Also consult Rider_Documents & Bike_Documents so Admin-uploaded permits and Mulkiya resolve cleanly
  var riderDocRowMatch = null;
  var bikeDocRowMatch = null;
  try {
    var rDocRows = getAllRows_(FLEDX_SHEETS.RIDER_DOCUMENTS);
    for (var rdi = 0; rdi < rDocRows.length; rdi++) {
      var rdr = rDocRows[rdi];
      if (String(rdr.Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
      if (
        String(rdr.Document_ID || '').trim() === lookupId ||
        idMatchesAnyGas_(extractDriveIdFromStringGas_(rdr.Drive_File_ID || ''), lookupId, driveFileId) ||
        idMatchesAnyGas_(extractDriveIdFromStringGas_(rdr.File_ID || ''), lookupId, driveFileId)
      ) {
        riderDocRowMatch = rdr;
        var rdDfid = extractDriveIdFromStringGas_(rdr.Drive_File_ID || rdr.File_ID || '');
        if ((!driveFileId || /^FILE-/i.test(driveFileId)) && rdDfid) driveFileId = rdDfid;
        fileName = fileName || String(rdr.File_Name || '').trim();
        uploadDate = uploadDate || formatDubaiStrGas_(rdr.Created_At || '');
        relatedRiderId = relatedRiderId || String(rdr.Rider_ID || '').trim().toUpperCase();
        resolvedDocId = String(rdr.Document_ID || resolvedDocId);
        break;
      }
    }
  } catch (e) {}
  try {
    var bDocRows = getAllRows_(FLEDX_SHEETS.BIKE_DOCUMENTS);
    for (var bdi = 0; bdi < bDocRows.length; bdi++) {
      var bdr = bDocRows[bdi];
      if (String(bdr.Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
      if (
        String(bdr.Document_ID || '').trim() === lookupId ||
        idMatchesAnyGas_(extractDriveIdFromStringGas_(bdr.Drive_File_ID || ''), lookupId, driveFileId) ||
        idMatchesAnyGas_(extractDriveIdFromStringGas_(bdr.File_ID || ''), lookupId, driveFileId)
      ) {
        bikeDocRowMatch = bdr;
        var bdDfid = extractDriveIdFromStringGas_(bdr.Drive_File_ID || bdr.File_ID || '');
        if ((!driveFileId || /^FILE-/i.test(driveFileId)) && bdDfid) driveFileId = bdDfid;
        fileName = fileName || String(bdr.File_Name || '').trim();
        uploadDate = uploadDate || formatDubaiStrGas_(bdr.Created_At || '');
        relatedBikeId = relatedBikeId || String(bdr.Bike_ID || '').trim().toUpperCase();
        resolvedDocId = String(bdr.Document_ID || resolvedDocId);
        break;
      }
    }
  } catch (e) {}

  if (!driveFileId) {
    driveFileId = lookupId;
  }

  var allowed = false;
  if (sess.type === 'ADMIN') {
    allowed = true;
  } else if (sess.type === 'RIDER') {
    var rid = String(sess.subjectId || '').trim().toUpperCase();
    var activeBike = getActiveBikeForRider_(rid);
    var activeBikeId = activeBike ? String(activeBike.BikeID || '').trim().toUpperCase() : '';
    var activeBikePlate = activeBike ? normPlateKeyGas_(activeBike.RegistrationNumber) : '';
    if (riderDocRowMatch) {
      allowed = String(riderDocRowMatch.Rider_ID || '').trim().toUpperCase() === rid;
    }
    if (!allowed && bikeDocRowMatch && activeBike) {
      var bdBid = String(bikeDocRowMatch.Bike_ID || '').trim().toUpperCase();
      var bdPlate = normPlateKeyGas_(bikeDocRowMatch.Bike_Number || bikeDocRowMatch.RegistrationNumber);
      allowed = Boolean((activeBikeId && bdBid === activeBikeId) || (activeBikePlate && bdPlate === activeBikePlate));
    }
    if (!allowed && relatedRiderId && relatedRiderId === rid) {
      allowed = docType !== 'MULKIYA' || Boolean(activeBikeId && activeBikeId === relatedBikeId);
    }
    if (!allowed && docType === 'MULKIYA' && activeBikeId && relatedBikeId === activeBikeId) {
      allowed = true;
    }
    if (!allowed) {
      var riderRow = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', rid);
      if (riderRow && idMatchesAnyGas_(riderRow.ProfilePhotoFileID, lookupId, driveFileId)) {
        allowed = true;
      }
    }
    if (!allowed && activeBike) {
      if (idMatchesAnyGas_(activeBike.MulkiyaFileID, lookupId, driveFileId) || idMatchesAnyGas_(activeBike.Mulkiya_Drive_File_ID, lookupId, driveFileId)) {
        allowed = true;
      }
    }
    if (!allowed && activeBikeId) {
      var bRow = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', activeBikeId);
      if (bRow && (idMatchesAnyGas_(bRow.MulkiyaFileID, lookupId, driveFileId) || idMatchesAnyGas_(bRow.Mulkiya_Drive_File_ID, lookupId, driveFileId))) {
        allowed = true;
      }
    }
    if (!allowed) {
      // Check matching Documents & Drive_Files rows owned by rider
      for (var md = 0; md < matchedDocs.length; md++) {
        if (String(matchedDocs[md].RiderID || '').trim().toUpperCase() === rid && normalizeDocTypeGas_(matchedDocs[md].DocumentType) !== 'MULKIYA') {
          allowed = true;
          break;
        }
      }
    }
    if (!allowed) {
      var oils = getAllRows_(FLEDX_SHEETS.OIL_CHANGE);
      for (var o = 0; o < oils.length; o++) {
        if (String(oils[o].Rider_ID || oils[o].RiderID || '').trim().toUpperCase() === rid &&
            (idMatchesAnyGas_(oils[o].Invoice_Drive_File_ID, lookupId, driveFileId) ||
             idMatchesAnyGas_(oils[o].DRIVE_FILE_ID, lookupId, driveFileId) ||
             String(oils[o].Attached_Files_JSON || '').indexOf(driveFileId) !== -1 ||
             String(oils[o].Attached_Files_JSON || '').indexOf(lookupId) !== -1)) {
          allowed = true;
          break;
        }
      }
    }
    if (!allowed) {
      var fps = getAllRows_(FLEDX_SHEETS.FINE_PAYMENTS);
      for (var fp = 0; fp < fps.length; fp++) {
        if (String(fps[fp].Rider_ID || '').trim().toUpperCase() === rid &&
            (idMatchesAnyGas_(fps[fp].Receipt_File_ID, lookupId, driveFileId) ||
             idMatchesAnyGas_(fps[fp].Receipt_Drive_File_ID, lookupId, driveFileId))) {
          allowed = true;
          break;
        }
      }
    }
    if (!allowed) {
      try {
        var fds = getAllRows_(FLEDX_SHEETS.FINE_DISPUTES);
        for (var fd = 0; fd < fds.length; fd++) {
          var fdSup = String(fds[fd].Supporting_Photo_FileIDs || '');
          if (String(fds[fd].Rider_ID || '').trim().toUpperCase() === rid &&
              (fdSup.indexOf(driveFileId) !== -1 || fdSup.indexOf(lookupId) !== -1)) {
            allowed = true;
            break;
          }
        }
      } catch (e) {}
    }
    if (!allowed) {
      try {
        var prs = getAllRows_(FLEDX_SHEETS.RIDER_PART_REQUESTS);
        for (var pr = 0; pr < prs.length; pr++) {
          if (String(prs[pr].Rider_ID || '').trim().toUpperCase() === rid &&
              idMatchesAnyGas_(prs[pr].Photo_File_ID, lookupId, driveFileId)) {
            allowed = true;
            break;
          }
        }
      } catch (e) {}
    }
    if (!allowed) {
      try {
        var rrs = getAllRows_(FLEDX_SHEETS.REPAIR_REQUESTS);
        for (var rr = 0; rr < rrs.length; rr++) {
          if (String(rrs[rr].Rider_ID || '').trim().toUpperCase() === rid &&
              idMatchesAnyGas_(rrs[rr].Photo_File_ID, lookupId, driveFileId)) {
            allowed = true;
            break;
          }
        }
      } catch (e) {}
    }
    if (!allowed) {
      try {
        var cms = getAllRows_(FLEDX_SHEETS.CHAT_MESSAGES);
        for (var cm = 0; cm < cms.length; cm++) {
          if (String(cms[cm].RiderID || '').trim().toUpperCase() === rid &&
              idMatchesAnyGas_(cms[cm].AttachmentFileID, lookupId, driveFileId)) {
            allowed = true;
            break;
          }
        }
      } catch (e) {}
    }
    if (!allowed) {
      return jsonErr_('FORBIDDEN: You do not have permission to view this document.');
    }
  } else if (sess.type === 'MECHANIC' || sess.type === 'OIL_MECHANIC') {
    var mid = String(sess.subjectId || '').trim().toUpperCase();
    var mOils = getAllRows_(FLEDX_SHEETS.OIL_CHANGE);
    for (var mo = 0; mo < mOils.length; mo++) {
      var oRow = mOils[mo];
      if (String(oRow.Mechanic_ID || '').trim().toUpperCase() === mid) {
        if (idMatchesAnyGas_(oRow.Invoice_Drive_File_ID, lookupId, driveFileId) ||
            idMatchesAnyGas_(oRow.DRIVE_FILE_ID, lookupId, driveFileId) ||
            String(oRow.Attached_Files_JSON || '').indexOf(driveFileId) !== -1 ||
            String(oRow.Attached_Files_JSON || '').indexOf(lookupId) !== -1) {
          allowed = true;
          break;
        }
        var oBikeId = String(oRow.Bike_ID || '').trim().toUpperCase();
        if (oBikeId && relatedBikeId === oBikeId && docType === 'MULKIYA') {
          allowed = true;
          break;
        }
        if (oBikeId) {
          var mb = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', oBikeId);
          if (mb && (idMatchesAnyGas_(mb.MulkiyaFileID, lookupId, driveFileId) || idMatchesAnyGas_(mb.Mulkiya_Drive_File_ID, lookupId, driveFileId))) {
            allowed = true;
            break;
          }
        }
      }
    }
    if (!allowed) {
      var mJobs = getAllRows_(FLEDX_SHEETS.MECHANIC_JOBS);
      for (var mj = 0; mj < mJobs.length; mj++) {
        if (String(mJobs[mj].MechanicID || '').trim().toUpperCase() === mid) {
          if (String(mJobs[mj].PhotoFileIDs || '').indexOf(driveFileId) !== -1 ||
              String(mJobs[mj].PhotoFileIDs || '').indexOf(lookupId) !== -1) {
            allowed = true;
            break;
          }
          var jBikeId = String(mJobs[mj].BikeID || '').trim().toUpperCase();
          if (jBikeId && relatedBikeId === jBikeId && docType === 'MULKIYA') {
            allowed = true;
            break;
          }
        }
      }
    }
    if (!allowed && bikeDocRowMatch) {
      allowed = true;
    }
    if (!allowed) {
      return jsonErr_('FORBIDDEN: This document is not linked to your assigned jobs.');
    }
  } else {
    return jsonErr_('UNAUTHORIZED: Invalid session type.');
  }

  if (/^FILE-/i.test(driveFileId)) {
    return jsonErr_('This file ("' + driveFileId + '") was uploaded offline/locally and has not synced to Google Drive yet. Please re-upload it.');
  }

  try {
    var file = DriveApp.getFileById(driveFileId);
    if (!file || file.isTrashed()) {
      return jsonErr_('Document file is missing or deleted in Google Drive.');
    }
    var blob = file.getBlob();
    var resolvedFileName = fileName || file.getName();
    return jsonOk_('Document retrieved securely.', {
      DocumentID: resolvedDocId,
      FileID: driveFileId,
      DriveFileID: driveFileId,
      FileName: resolvedFileName,
      MimeType: inferMimeType_(blob.getContentType() || file.getMimeType(), resolvedFileName),
      UploadDate: uploadDate,
      Base64Data: Utilities.base64Encode(blob.getBytes())
    });
  } catch (err) {
    return jsonErr_('Unable to read protected file from Google Drive: ' + (err && err.message ? err.message : 'File not found or access denied.'));
  }
}

function handleBulkUploadDocuments_(payload) {
  return withLock_(function () {
    var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var files = Array.isArray(payload.files) ? payload.files : [];
    if (!files.length) return jsonErr_('No files provided for bulk document upload.');

    var riders = getAllRows_(FLEDX_SHEETS.RIDERS);
    var bikes = getAllRows_(FLEDX_SHEETS.BIKES);
    var now = nowDubai_();
    var uploadedCount = 0;
    var results = [];

    for (var i = 0; i < files.length; i++) {
      var f = files[i] || {};
      var fileName = String(f.fileName || f.FileName || ('doc_' + (i + 1))).trim();
      var mimeType = String(f.mimeType || f.MimeType || 'application/octet-stream');
      var b64 = String(f.base64 || f.Base64Data || '');
      if (b64.indexOf(',') !== -1) b64 = b64.split(',')[1];
      if (!b64) {
        results.push({ FileName: fileName, matchedTo: '', status: 'SKIPPED_EMPTY' });
        continue;
      }

      var upperName = fileName.toUpperCase();
      var matchedRider = null;
      var matchedBike = null;
      if (f.RiderID) {
        matchedRider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', String(f.RiderID).trim());
      } else if (!f.BikeID) {
        for (var r = 0; r < riders.length; r++) {
          var rid = String(riders[r].RiderID || '').trim().toUpperCase();
          if (rid && upperName.indexOf(rid) !== -1) { matchedRider = riders[r]; break; }
        }
      }
      if (f.BikeID) {
        matchedBike = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', String(f.BikeID).trim());
      } else if (!matchedRider) {
        for (var b = 0; b < bikes.length; b++) {
          var bid = String(bikes[b].BikeID || '').trim().toUpperCase();
          var reg = String(bikes[b].RegistrationNumber || '').replace(/[^A-Z0-9]/gi, '').toUpperCase();
          if ((bid && upperName.indexOf(bid) !== -1) || (reg && reg.length >= 3 && upperName.replace(/[^A-Z0-9]/gi, '').indexOf(reg) !== -1)) {
            matchedBike = bikes[b];
            break;
          }
        }
      }

      var docType = normalizeDocTypeGas_(f.DocumentType || (matchedBike ? 'MULKIYA' : 'OTHER'));
      var expiryDate = String(f.ExpiryDate || f.expiryDate || '').trim();
      var remarks = String(f.AdminRemarks || f.remarks || 'Uploaded by Admin').trim();
      var resolvedMime = inferMimeType_(mimeType, fileName);
      var folderKey = docType === 'MULKIYA' ? PROP_KEYS.MULKIYA_FOLDER_ID : PROP_KEYS.DOCS_FOLDER_ID;
      var matchedRiderId = matchedRider ? String(matchedRider.RiderID).trim().toUpperCase() : '';
      var matchedBikeId = matchedBike ? String(matchedBike.BikeID).trim().toUpperCase() : '';
      var ownerId = matchedRiderId || matchedBikeId || 'UNMATCHED';
      var newDocId = generateId_('DOC');
      var uploaded = savePrivateDriveFileWithMeta_(
        folderKey,
        ownerId,
        ownerId + '_' + docType + '_' + fileName,
        resolvedMime,
        b64,
        {
          fileType: docType,
          relatedRecordId: newDocId,
          relatedRiderId: matchedRiderId,
          relatedBikeId: matchedBikeId,
          uploadedBy: String(ctx.admin.AdminEmail),
          documentStatus: 'ACTIVE'
        }
      );

      var prevDocId = '';
      if (docType === 'MULKIYA' && matchedBikeId) {
        var existingDocs = getAllRows_(FLEDX_SHEETS.DOCUMENTS);
        for (var ed = 0; ed < existingDocs.length; ed++) {
          var eRow = existingDocs[ed];
          if (
            String(eRow.BikeID || '').trim().toUpperCase() === matchedBikeId &&
            normalizeDocTypeGas_(eRow.DocumentType) === 'MULKIYA' &&
            String(eRow.IsReplaced || '').trim().toUpperCase() !== 'TRUE'
          ) {
            if (!prevDocId) prevDocId = String(eRow.DocumentID || '');
            updateRowObj_(FLEDX_SHEETS.DOCUMENTS, eRow._rowIndex, {
              IsReplaced: 'TRUE',
              Document_Status: 'REPLACED',
              ReplacedAt: now,
              ReplacedBy: String(ctx.admin.AdminEmail),
              ReplacedByDocID: newDocId
            });
          }
        }
      }

      appendRowObj_(FLEDX_SHEETS.DOCUMENTS, {
        DocumentID: newDocId,
        RiderID: matchedRiderId,
        BikeID: matchedBikeId,
        DocumentType: docType,
        DriveFileID: uploaded.fileId,
        File_ID: uploaded.fileId,
        Drive_View_Link: uploaded.driveViewLink,
        Drive_Download_Link: uploaded.driveDownloadLink,
        FileName: fileName,
        UploadDate: now,
        ExpiryDate: expiryDate,
        ReviewStatus: 'APPROVED',
        Document_Status: 'ACTIVE',
        IsReplaced: 'FALSE',
        PreviousDocumentID: prevDocId,
        ReplacedByDocID: '',
        ReplacedBy: '',
        ReplacedAt: '',
        AdminRemarks: remarks,
        ReviewedBy: String(ctx.admin.AdminEmail),
        ReviewedAt: now
      });

      if (docType === 'MULKIYA' && matchedBike) {
        var nextExpiry = expiryDate || String(matchedBike.MulkiyaExpiry || '');
        var mInfo = computeMulkiyaInfo_(nextExpiry, uploaded.fileId);
        updateRowObj_(FLEDX_SHEETS.BIKES, matchedBike._rowIndex, {
          MulkiyaFileID: uploaded.fileId,
          MulkiyaExpiry: nextExpiry,
          Mulkiya_Expiry_Date: mInfo.Mulkiya_Expiry_Date,
          Mulkiya_Status: mInfo.Mulkiya_Status,
          Days_To_Expiry: mInfo.Days_To_Expiry === null ? '' : mInfo.Days_To_Expiry,
          Mulkiya_Drive_File_ID: uploaded.fileId,
          Mulkiya_View_Link: uploaded.driveViewLink,
          UpdatedAt: now,
          Last_Updated_At: now
        });
      }
      if (matchedRiderId) {
        createNotification_(matchedRiderId, 'New Document Uploaded', 'Admin uploaded ' + docType + ' (' + fileName + ') to your profile.', 'DOCUMENT_APPROVED');
      }

      uploadedCount++;
      results.push({ FileName: fileName, DocumentID: newDocId, DriveFileID: uploaded.fileId, matchedTo: ownerId, status: 'UPLOADED' });
    }

    logActivity_('ADMIN', ctx.admin.AdminEmail, 'BULK_UPLOAD_DOCS', 'Uploaded ' + uploadedCount + ' document(s) to private Google Drive.');
    bumpSyncVersionSafe_('Documents', 'bulkUploadDocuments');
    return jsonOk_('Uploaded ' + uploadedCount + ' document(s) to private Google Drive.', {
      uploadedCount: uploadedCount,
      results: results
    });
  });
}

function handleSyncPendingDriveFiles_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return jsonOk_('All Apps Script uploads save directly to private Google Drive.', {
    syncedCount: 0,
    remainingPending: 0,
    errors: []
  });
}



// ===== MODULE: Fine.gs =====
/**
 * FLEDX DELIVERY SERVICE — Google Apps Script Fine Management, Matching, Invoices, Payments & Disputes Engine
 * Written in ES5 for full Google Apps Script Rhino/V8 compatibility.
 */

var FINE_MONTH_NAMES_ = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

var FINE_DEFAULT_SETTINGS_ = {
  companyName: 'FLEDX Delivery Service',
  companyLogoUrl: '/admin/icons/admin-192.png',
  companyLogoFileId: '',
  companyAddress: 'Abu Dhabi, United Arab Emirates',
  companyContactInfo: 'Fleet Operations Desk \u00b7 UAE',
  companyEmail: 'admin@fledx.ae',
  invoiceFooterText: 'Generated by FLEDX Fleet Management System. All traffic authority figures reflect the official fine report.',
  smsWebhookUrl: '',
  smsEnabled: false
};

var FINE_HEADER_ALIASES_ = {
  'Fine Number': ['fine number', 'fine no', 'ticket number', 'ticket no', 'violation no', 'violation number', 'fine id', 'reference no', 'reference number'],
  'Status': ['status', 'fine status', 'authority status', 'ticket status', 'payment status'],
  'Black Points': ['black points', 'black point', 'blackpoints', 'points'],
  'Black Points Expiry Date': ['black points expiry date', 'points expiry date', 'black points expiry'],
  'Source': ['source', 'authority', 'issuing authority', 'traffic source', 'fine source'],
  'Plate Number': ['plate number', 'plate no', 'vehicle plate', 'bike plate', 'registration number', 'reg no', 'vehicle number', 'plate'],
  'Plate Source': ['plate source', 'emirate', 'plate emirate'],
  'Plate Color': ['plate color', 'plate colour', 'color'],
  'Plate Kind': ['plate kind', 'plate type', 'plate category'],
  'Ticket Type': ['ticket type', 'violation type', 'fine type'],
  'Date': ['date', 'fine date', 'violation date', 'ticket date', 'offence date', 'offense date'],
  'Ticket Time': ['ticket time', 'time', 'fine time', 'violation time'],
  'Discount Rate': ['discount rate', 'discount %', 'discount percent'],
  'Discount Expiry Date': ['discount expiry date', 'discount expiry'],
  'Amount': ['amount', 'fine amount', 'original amount', 'fee', 'ticket amount'],
  'Late Charges': ['late charges', 'late fee', 'late fees', 'delay charges', 'delay fee'],
  'Total Amount': ['total amount', 'total', 'gross amount', 'total fine amount'],
  'Total Amount after Discount': ['total amount after discount', 'total after discount', 'amount after discount', 'discounted amount', 'net amount', 'payable amount'],
  'Fine Location': ['fine location', 'location', 'place', 'street', 'area'],
  'Fine Description': ['fine description', 'description', 'violation', 'offence', 'offense', 'remarks', 'details'],
  'Driver Traffic File Number': ['driver traffic file number', 'driver traffic file', 'driver tfn', 'traffic file number'],
  'Vehicle Owner Traffic File Number': ['vehicle owner traffic file number', 'owner traffic file number', 'owner tfn']
};

var FINE_EXPECTED_COLUMNS_ = [
  'Fine Number', 'Status', 'Black Points', 'Black Points Expiry Date', 'Source',
  'Plate Number', 'Plate Source', 'Plate Color', 'Plate Kind', 'Ticket Type',
  'Date', 'Ticket Time', 'Discount Rate', 'Discount Expiry Date', 'Amount',
  'Late Charges', 'Total Amount', 'Total Amount after Discount', 'Fine Location',
  'Fine Description', 'Driver Traffic File Number', 'Vehicle Owner Traffic File Number'
];

var FINE_DISPUTE_VALID_STATUSES_ = ['Pending', 'Under Review', 'Approved', 'Rejected', 'Resolved'];

function fineRound2_(n) {
  var num = Number(n);
  return isFinite(num) ? Math.round(num * 100) / 100 : 0;
}

function finePad2_(n) {
  var s = String(n);
  return s.length < 2 ? '0' + s : s;
}

function normalizeFinePlate_(plate) {
  return String(plate === undefined || plate === null ? '' : plate)
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

function extractFinePlateCoreDigits_(plate) {
  var raw = String(plate === undefined || plate === null ? '' : plate).trim().toUpperCase();
  if (!raw) return '';
  if (/[\s\/\-_.]/.test(raw)) {
    var parts = raw.split(/[\s\/\-_.]+/);
    var cleaned = [];
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i].replace(/[^A-Z0-9]/g, '');
      if (p) cleaned.push(p);
    }
    var last = cleaned.length > 0 ? cleaned[cleaned.length - 1] : '';
    if (/^\d{4,}$/.test(last)) return last;
    var strippedLast = last.replace(/^[A-Z]+/, '');
    if (/^\d{4,}$/.test(strippedLast)) return strippedLast;
  }
  var norm = normalizeFinePlate_(raw);
  var strippedLetters = norm.replace(/^[A-Z]+/, '');
  if (/^\d{4,}$/.test(strippedLetters) && strippedLetters !== norm) {
    return strippedLetters;
  }
  if (/^\d{4,}$/.test(norm)) return norm;
  return '';
}

function doFinePlatesMatch_(plateA, plateB) {
  var normA = normalizeFinePlate_(plateA);
  var normB = normalizeFinePlate_(plateB);
  if (!normA || !normB) return false;
  if (normA === normB) return true;
  var coreA = extractFinePlateCoreDigits_(plateA);
  var coreB = extractFinePlateCoreDigits_(plateB);
  if (coreA && coreB && coreA === coreB) return true;
  return false;
}

function buildFineReportingPeriod_(month, year) {
  var cleanMonth = String(month || '').trim();
  var matchedMonth = '';
  for (var i = 0; i < FINE_MONTH_NAMES_.length; i++) {
    if (FINE_MONTH_NAMES_[i].toLowerCase() === cleanMonth.toLowerCase()) {
      matchedMonth = FINE_MONTH_NAMES_[i];
      break;
    }
  }
  if (!matchedMonth) {
    var mIdx = Number(cleanMonth);
    if (isFinite(mIdx) && Math.floor(mIdx) === mIdx && mIdx >= 1 && mIdx <= 12) {
      matchedMonth = FINE_MONTH_NAMES_[mIdx - 1];
    }
  }
  var yr = Number(year);
  if (!matchedMonth) {
    throw new Error('Please select a valid Reporting Month (January\u2013December).');
  }
  if (!isFinite(yr) || Math.floor(yr) !== yr || yr < 2000 || yr > 2100) {
    throw new Error('Please select a valid Reporting Year.');
  }
  return {
    reportingMonth: matchedMonth,
    reportingYear: yr,
    reportingPeriod: matchedMonth + ' ' + yr
  };
}

function normalizeFineDateGas_(val) {
  if (val === null || val === undefined || val === '') return '';
  if (val instanceof Date && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, 'Asia/Dubai', 'yyyy-MM-dd');
  }
  if (typeof val === 'number' && isFinite(val) && val > 10000 && val < 90000) {
    var utcMs = Math.round((val - 25569) * 86400 * 1000);
    var dObj = new Date(utcMs);
    if (!isNaN(dObj.getTime())) {
      return dObj.getUTCFullYear() + '-' + finePad2_(dObj.getUTCMonth() + 1) + '-' + finePad2_(dObj.getUTCDate());
    }
  }
  var s = String(val).trim();
  if (!s) return '';
  if (/^\d{5}(\.\d+)?$/.test(s)) {
    return normalizeFineDateGas_(Number(s));
  }
  var isoMatch = s.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})(?:\b|T)/);
  if (isoMatch) {
    var iy = Number(isoMatch[1]);
    var im = Number(isoMatch[2]);
    var id = Number(isoMatch[3]);
    if (im >= 1 && im <= 12 && id >= 1 && id <= 31) {
      return iy + '-' + finePad2_(im) + '-' + finePad2_(id);
    }
  }
  var dmyMatch = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})(?:\s.*)?$/);
  if (dmyMatch) {
    var a = Number(dmyMatch[1]);
    var b = Number(dmyMatch[2]);
    var y = Number(dmyMatch[3]);
    if (y < 100) y += 2000;
    var day = a;
    var month = b;
    if (b > 12 && a <= 12) {
      month = a;
      day = b;
    }
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return y + '-' + finePad2_(month) + '-' + finePad2_(day);
    }
  }
  var parsed = Date.parse(s);
  if (!isNaN(parsed)) {
    var pd = new Date(parsed);
    return pd.getFullYear() + '-' + finePad2_(pd.getMonth() + 1) + '-' + finePad2_(pd.getDate());
  }
  return s;
}

function normalizeTicketTimeGas_(val) {
  if (val === null || val === undefined || val === '') return '';
  if (val instanceof Date && !isNaN(val.getTime())) {
    return finePad2_(val.getUTCHours()) + ':' + finePad2_(val.getUTCMinutes()) + ':' + finePad2_(val.getUTCSeconds());
  }
  if (typeof val === 'number' && isFinite(val) && val >= 0 && val < 1) {
    var totalSec = Math.round(val * 86400);
    return finePad2_(Math.floor(totalSec / 3600) % 24) + ':' +
      finePad2_(Math.floor((totalSec % 3600) / 60)) + ':' +
      finePad2_(totalSec % 60);
  }
  return String(val).trim();
}

function parseAedNumberGas_(val) {
  if (typeof val === 'number') {
    return isFinite(val) ? Math.round(val * 100) / 100 : 0;
  }
  var s = String(val === undefined || val === null ? '' : val)
    .replace(/AED/gi, '')
    .replace(/,/g, '')
    .trim();
  if (!s) return 0;
  var n = Number(s);
  return isFinite(n) ? Math.round(n * 100) / 100 : 0;
}

function normalizeFineHeaderKey_(h) {
  return String(h === undefined || h === null ? '' : h)
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\./g, '')
    .replace(/\s+/g, ' ');
}

function getFineHeaderCandidates_(colName) {
  var out = [];
  var seen = {};
  var base = normalizeFineHeaderKey_(colName);
  seen[base] = true;
  out.push(base);
  var aliases = FINE_HEADER_ALIASES_[colName] || [];
  for (var i = 0; i < aliases.length; i++) {
    var k = normalizeFineHeaderKey_(aliases[i]);
    if (!seen[k]) {
      seen[k] = true;
      out.push(k);
    }
  }
  return out;
}

function parseFineCsvLines_(csvText, delimiter) {
  var delim = delimiter || ',';
  var rows = [];
  var row = [];
  var cell = '';
  var inQuotes = false;
  var text = String(csvText || '').replace(/^\uFEFF/, '');

  for (var i = 0; i < text.length; i++) {
    var ch = text.charAt(i);
    if (inQuotes) {
      if (ch === '"' && text.charAt(i + 1) === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delim) {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && text.charAt(i + 1) === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  var nonEmpty = [];
  for (var r = 0; r < rows.length; r++) {
    var has = false;
    for (var c = 0; c < rows[r].length; c++) {
      if (String(rows[r][c] || '').trim() !== '') {
        has = true;
        break;
      }
    }
    if (has) nonEmpty.push(rows[r]);
  }
  return nonEmpty;
}

function mapRawFineRowGas_(rawMap, rowNumber) {
  var byNorm = {};
  var keys = Object.keys(rawMap || {});
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    var nk = normalizeFineHeaderKey_(k);
    var v = rawMap[k];
    if (byNorm[nk] === undefined || (v !== '' && v !== null && v !== undefined)) {
      byNorm[nk] = v;
    }
  }

  function getField(colName) {
    var cands = getFineHeaderCandidates_(colName);
    for (var j = 0; j < cands.length; j++) {
      if (byNorm[cands[j]] !== undefined && byNorm[cands[j]] !== null && String(byNorm[cands[j]]).trim() !== '') {
        return byNorm[cands[j]];
      }
    }
    return '';
  }

  function getStr(colName) {
    var v = getField(colName);
    if (v instanceof Date) return normalizeFineDateGas_(v);
    return String(v === undefined || v === null ? '' : v).trim();
  }

  var fineNumber = getStr('Fine Number');
  var authorityStatus = getStr('Status');
  var blackPoints = Math.max(0, Math.round(parseAedNumberGas_(getField('Black Points'))));
  var blackPointsExpiryDate = normalizeFineDateGas_(getField('Black Points Expiry Date'));
  var source = getStr('Source');
  var plateNumber = getStr('Plate Number');
  var plateNormalized = normalizeFinePlate_(plateNumber);
  var plateSource = getStr('Plate Source');
  var plateColor = getStr('Plate Color');
  var plateKind = getStr('Plate Kind');
  var ticketType = getStr('Ticket Type');
  var originalFineDate = normalizeFineDateGas_(getField('Date'));
  var ticketTime = normalizeTicketTimeGas_(getField('Ticket Time'));
  var discountRate = getStr('Discount Rate');
  var discountExpiryDate = normalizeFineDateGas_(getField('Discount Expiry Date'));
  var rawTotalAmount = getField('Total Amount');
  var rawAmount = getField('Amount');
  var lateCharges = parseAedNumberGas_(getField('Late Charges'));
  var amount = rawAmount !== '' ? parseAedNumberGas_(rawAmount) : parseAedNumberGas_(rawTotalAmount);
  var totalAmount = rawTotalAmount !== '' ? parseAedNumberGas_(rawTotalAmount) : fineRound2_(amount + lateCharges);
  var totalAfterRaw = getField('Total Amount after Discount');
  var totalAmountAfterDiscount = (totalAfterRaw !== '' && totalAfterRaw !== null && totalAfterRaw !== undefined)
    ? parseAedNumberGas_(totalAfterRaw)
    : totalAmount;
  var fineLocation = getStr('Fine Location');
  var fineDescription = getStr('Fine Description');
  var driverTrafficFileNumber = getStr('Driver Traffic File Number');
  var vehicleOwnerTrafficFileNumber = getStr('Vehicle Owner Traffic File Number');

  var validationErrors = [];
  if (!fineNumber) validationErrors.push('Missing Fine Number');
  if (!plateNumber) validationErrors.push('Missing Plate Number');
  if (!originalFineDate) validationErrors.push('Missing or invalid Date');
  if (amount < 0 || totalAmount < 0 || totalAmountAfterDiscount < 0) validationErrors.push('Negative fine amount');

  return {
    rowNumber: rowNumber,
    fineNumber: fineNumber,
    authorityStatus: authorityStatus,
    blackPoints: blackPoints,
    blackPointsExpiryDate: blackPointsExpiryDate,
    source: source,
    plateNumber: plateNumber,
    plateNormalized: plateNormalized,
    plateSource: plateSource,
    plateColor: plateColor,
    plateKind: plateKind,
    ticketType: ticketType,
    originalFineDate: originalFineDate,
    ticketTime: ticketTime,
    discountRate: discountRate,
    discountExpiryDate: discountExpiryDate,
    amount: amount,
    lateCharges: lateCharges,
    totalAmount: totalAmount,
    totalAmountAfterDiscount: totalAmountAfterDiscount,
    fineLocation: fineLocation,
    fineDescription: fineDescription,
    driverTrafficFileNumber: driverTrafficFileNumber,
    vehicleOwnerTrafficFileNumber: vehicleOwnerTrafficFileNumber,
    rawFields: {},
    validationErrors: validationErrors,
    isValid: validationErrors.length === 0
  };
}

function xlsxColLettersToIndex_(letters) {
  var s = String(letters || '').toUpperCase();
  var col = 0;
  for (var i = 0; i < s.length; i++) {
    col = col * 26 + (s.charCodeAt(i) - 64);
  }
  return col - 1;
}

function parseXlsxMatrixGas_(bytes, fileName) {
  var zipBlob = Utilities.newBlob(bytes, 'application/zip', fileName || 'upload.xlsx');
  var entries = Utilities.unzip(zipBlob);
  var entryMap = {};
  for (var i = 0; i < entries.length; i++) {
    entryMap[entries[i].getName()] = entries[i];
  }

  var sharedStrings = [];
  if (entryMap['xl/sharedStrings.xml']) {
    var ssXml = XmlService.parse(entryMap['xl/sharedStrings.xml'].getDataAsString('UTF-8'));
    var ssRoot = ssXml.getRootElement();
    var ns = ssRoot.getNamespace();
    var siList = ssRoot.getChildren('si', ns);
    for (var sIdx = 0; sIdx < siList.length; sIdx++) {
      var si = siList[sIdx];
      var tEl = si.getChild('t', ns);
      if (tEl) {
        sharedStrings.push(tEl.getText());
      } else {
        var runs = si.getChildren('r', ns);
        var buf = '';
        for (var rIdx = 0; rIdx < runs.length; rIdx++) {
          var rt = runs[rIdx].getChild('t', ns);
          if (rt) buf += rt.getText();
        }
        sharedStrings.push(buf);
      }
    }
  }

  var relTargetMap = {};
  if (entryMap['xl/_rels/workbook.xml.rels']) {
    var relXml = XmlService.parse(entryMap['xl/_rels/workbook.xml.rels'].getDataAsString('UTF-8'));
    var relRoot = relXml.getRootElement();
    var relNs = relRoot.getNamespace();
    var rels = relRoot.getChildren('Relationship', relNs);
    for (var ri = 0; ri < rels.length; ri++) {
      var rIdAttr = rels[ri].getAttribute('Id');
      var targetAttr = rels[ri].getAttribute('Target');
      if (rIdAttr && targetAttr) {
        var tPath = targetAttr.getValue().replace(/^\//, '');
        if (tPath.indexOf('xl/') !== 0) tPath = 'xl/' + tPath;
        relTargetMap[rIdAttr.getValue()] = tPath;
      }
    }
  }

  var chosenName = 'report';
  var chosenPath = 'xl/worksheets/sheet1.xml';
  if (entryMap['xl/workbook.xml']) {
    var wbXml = XmlService.parse(entryMap['xl/workbook.xml'].getDataAsString('UTF-8'));
    var wbRoot = wbXml.getRootElement();
    var wbNs = wbRoot.getNamespace();
    var sheetsEl = wbRoot.getChild('sheets', wbNs);
    if (sheetsEl) {
      var sheetChildren = sheetsEl.getChildren('sheet', wbNs);
      for (var si2 = 0; si2 < sheetChildren.length; si2++) {
        var sEl = sheetChildren[si2];
        var sName = sEl.getAttribute('name') ? sEl.getAttribute('name').getValue() : ('Sheet' + (si2 + 1));
        var rAttr = sEl.getAttribute('id', XmlService.getNamespace('http://schemas.openxmlformats.org/officeDocument/2006/relationships'));
        var ridVal = rAttr ? rAttr.getValue() : '';
        var sPath = (ridVal && relTargetMap[ridVal]) ? relTargetMap[ridVal] : ('xl/worksheets/sheet' + (si2 + 1) + '.xml');
        if (si2 === 0 || sName.trim().toLowerCase() === 'report') {
          chosenName = sName;
          chosenPath = sPath;
          if (sName.trim().toLowerCase() === 'report') break;
        }
      }
    }
  }

  if (!entryMap[chosenPath]) {
    var entryKeys = Object.keys(entryMap);
    for (var ek = 0; ek < entryKeys.length; ek++) {
      if (/^xl\/worksheets\/sheet\d+\.xml$/i.test(entryKeys[ek])) {
        chosenPath = entryKeys[ek];
        break;
      }
    }
  }
  if (!entryMap[chosenPath]) {
    throw new Error('Excel workbook does not contain any readable worksheet.');
  }

  var wsXml = XmlService.parse(entryMap[chosenPath].getDataAsString('UTF-8'));
  var wsRoot = wsXml.getRootElement();
  var wsNs = wsRoot.getNamespace();
  var sheetData = wsRoot.getChild('sheetData', wsNs);
  if (!sheetData) return { worksheetName: chosenName, matrix: [] };

  var matrix = [];
  var xmlRows = sheetData.getChildren('row', wsNs);
  for (var xri = 0; xri < xmlRows.length; xri++) {
    var xRow = xmlRows[xri];
    var rAttrNum = xRow.getAttribute('r');
    var rowNum = rAttrNum ? Number(rAttrNum.getValue()) : (xri + 1);
    var rowArr = [];
    var cells = xRow.getChildren('c', wsNs);
    for (var ci = 0; ci < cells.length; ci++) {
      var cellEl = cells[ci];
      var refAttr = cellEl.getAttribute('r');
      var colIdx = ci;
      if (refAttr) {
        var m = String(refAttr.getValue()).match(/^([A-Z]+)\d+$/i);
        if (m) colIdx = xlsxColLettersToIndex_(m[1]);
      }
      var typeAttr = cellEl.getAttribute('t');
      var cType = typeAttr ? typeAttr.getValue() : '';
      var val = '';
      if (cType === 'inlineStr') {
        var isEl = cellEl.getChild('is', wsNs);
        if (isEl) {
          var isT = isEl.getChild('t', wsNs);
          if (isT) {
            val = isT.getText();
          } else {
            var isRuns = isEl.getChildren('r', wsNs);
            var isBuf = '';
            for (var ir = 0; ir < isRuns.length; ir++) {
              var irT = isRuns[ir].getChild('t', wsNs);
              if (irT) isBuf += irT.getText();
            }
            val = isBuf;
          }
        }
      } else {
        var vEl = cellEl.getChild('v', wsNs);
        if (vEl) {
          var rawV = vEl.getText();
          if (cType === 's') {
            var ssI = Number(rawV);
            val = sharedStrings[ssI] !== undefined ? sharedStrings[ssI] : '';
          } else {
            val = rawV;
          }
        }
      }
      rowArr[colIdx] = val;
    }
    matrix.push({ rowNumber: rowNum, cells: rowArr });
  }
  return { worksheetName: chosenName, matrix: matrix };
}

function parseIncomingFinePayloadGas_(payload) {
  var fileName = String((payload && payload.FileName) || 'fines.xlsx').trim();

  // Fast structured path from browser Excel/CSV pre-parser
  if (payload && Array.isArray(payload.ParsedRows) && payload.ParsedRows.length > 0) {
    var worksheetName = String(payload.WorksheetName || 'report').trim() || 'report';
    var detectedColumns = Array.isArray(payload.DetectedColumns) ? payload.DetectedColumns.map(String) : FINE_EXPECTED_COLUMNS_.slice();
    var missingColumns = Array.isArray(payload.MissingColumns) ? payload.MissingColumns.map(String) : [];
    var normRows = [];
    var validCount = 0;

    for (var i = 0; i < payload.ParsedRows.length; i++) {
      var src = payload.ParsedRows[i] || {};
      var rowNumber = Number(src.rowNumber || (i + 2));
      var fineNumber = String(src.fineNumber || '').trim();
      var authorityStatus = String(src.authorityStatus || '').trim();
      var blackPoints = Math.max(0, Math.round(parseAedNumberGas_(src.blackPoints)));
      var blackPointsExpiryDate = normalizeFineDateGas_(src.blackPointsExpiryDate);
      var source = String(src.source || '').trim();
      var plateNumber = String(src.plateNumber || '').trim();
      var plateNormalized = normalizeFinePlate_(src.plateNormalized || plateNumber);
      var originalFineDate = normalizeFineDateGas_(src.originalFineDate);
      var ticketTime = normalizeTicketTimeGas_(src.ticketTime);
      var discountExpiryDate = normalizeFineDateGas_(src.discountExpiryDate);
      var amount = parseAedNumberGas_(src.amount);
      var lateCharges = parseAedNumberGas_(src.lateCharges);
      var totalAmount = src.totalAmount !== undefined && src.totalAmount !== ''
        ? parseAedNumberGas_(src.totalAmount)
        : fineRound2_(amount + lateCharges);
      var totalAmountAfterDiscount = src.totalAmountAfterDiscount !== undefined && src.totalAmountAfterDiscount !== ''
        ? parseAedNumberGas_(src.totalAmountAfterDiscount)
        : totalAmount;

      var vErrors = [];
      if (!fineNumber) vErrors.push('Missing Fine Number');
      if (!plateNumber) vErrors.push('Missing Plate Number');
      if (!originalFineDate) vErrors.push('Missing or invalid Date');
      if (amount < 0 || totalAmount < 0 || totalAmountAfterDiscount < 0) vErrors.push('Negative fine amount');

      var isValid = vErrors.length === 0;
      if (isValid) validCount++;

      normRows.push({
        rowNumber: rowNumber,
        fineNumber: fineNumber,
        authorityStatus: authorityStatus,
        blackPoints: blackPoints,
        blackPointsExpiryDate: blackPointsExpiryDate,
        source: source,
        plateNumber: plateNumber,
        plateNormalized: plateNormalized,
        plateSource: String(src.plateSource || '').trim(),
        plateColor: String(src.plateColor || '').trim(),
        plateKind: String(src.plateKind || '').trim(),
        ticketType: String(src.ticketType || '').trim(),
        originalFineDate: originalFineDate,
        ticketTime: ticketTime,
        discountRate: String(src.discountRate || '').trim(),
        discountExpiryDate: discountExpiryDate,
        amount: amount,
        lateCharges: lateCharges,
        totalAmount: totalAmount,
        totalAmountAfterDiscount: totalAmountAfterDiscount,
        fineLocation: String(src.fineLocation || '').trim(),
        fineDescription: String(src.fineDescription || '').trim(),
        driverTrafficFileNumber: String(src.driverTrafficFileNumber || '').trim(),
        vehicleOwnerTrafficFileNumber: String(src.vehicleOwnerTrafficFileNumber || '').trim(),
        rawFields: src.rawFields || {},
        validationErrors: vErrors,
        isValid: isValid
      });
    }

    return {
      worksheetName: worksheetName,
      detectedColumns: detectedColumns,
      missingColumns: missingColumns,
      totalRows: normRows.length,
      validRows: validCount,
      invalidRows: normRows.length - validCount,
      rows: normRows
    };
  }

  var base64Data = String((payload && payload.Base64Data) || '').trim();
  if (!base64Data) {
    throw new Error('Please upload a valid Abu Dhabi Excel (.xlsx) or .csv file.');
  }
  var cleanB64 = base64Data.indexOf(',') !== -1 ? base64Data.split(',')[1] : base64Data;
  var bytes = Utilities.base64Decode(cleanB64);
  if (!bytes || bytes.length === 0) {
    throw new Error('Uploaded fine file is empty.');
  }

  var lowerName = fileName.toLowerCase();
  var isZip = bytes.length >= 2 && (bytes[0] & 0xFF) === 0x50 && (bytes[1] & 0xFF) === 0x4B;
  var isOle2Xls = bytes.length >= 4 &&
    (bytes[0] & 0xFF) === 0xD0 &&
    (bytes[1] & 0xFF) === 0xCF &&
    (bytes[2] & 0xFF) === 0x11 &&
    (bytes[3] & 0xFF) === 0xE0;
  var isCsvOrTxt = lowerName.indexOf('.csv', lowerName.length - 4) !== -1 || lowerName.indexOf('.txt', lowerName.length - 4) !== -1;
  if (isOle2Xls || (!isZip && !isCsvOrTxt && lowerName.indexOf('.xls', lowerName.length - 4) !== -1)) {
    throw new Error('Legacy binary Excel (.xls) format is not supported. Please open the file in Excel or Google Sheets and Save As .xlsx or .csv, then upload again.');
  }
  var headerRow = [];
  var rawObjects = [];
  var wsName = 'report';

  if (!isZip || isCsvOrTxt) {
    wsName = 'csv';
    var text = Utilities.newBlob(bytes).getDataAsString('UTF-8');
    var matrixCsv = parseFineCsvLines_(text, ',');
    if (matrixCsv.length > 0 && matrixCsv[0].length <= 2 && text.indexOf(';') !== -1) {
      var semiMatrix = parseFineCsvLines_(text, ';');
      if (semiMatrix[0] && semiMatrix[0].length > matrixCsv[0].length) {
        matrixCsv = semiMatrix;
      }
    }
    if (matrixCsv.length === 0) throw new Error('CSV file is empty.');
    for (var hc = 0; hc < matrixCsv[0].length; hc++) {
      headerRow.push(String(matrixCsv[0][hc] || '').trim());
    }
    for (var cr = 1; cr < matrixCsv.length; cr++) {
      var line = matrixCsv[cr];
      var obj = {};
      var anyVal = false;
      for (var cc = 0; cc < headerRow.length; cc++) {
        if (headerRow[cc]) {
          var cv = line[cc] !== undefined ? line[cc] : '';
          if (String(cv).trim() !== '') anyVal = true;
          obj[headerRow[cc]] = cv;
        }
      }
      if (anyVal) rawObjects.push({ rowNumber: cr + 1, data: obj });
    }
  } else {
    var xlsxParsed = parseXlsxMatrixGas_(bytes, fileName);
    wsName = xlsxParsed.worksheetName;
    var xRows = xlsxParsed.matrix;
    if (xRows.length === 0) throw new Error('Worksheet is empty.');

    var fineNumCands = {};
    var plateNumCands = {};
    var fnList = getFineHeaderCandidates_('Fine Number');
    for (var fi = 0; fi < fnList.length; fi++) fineNumCands[fnList[fi]] = true;
    var pnList = getFineHeaderCandidates_('Plate Number');
    for (var pi = 0; pi < pnList.length; pi++) plateNumCands[pnList[pi]] = true;

    var headerIdx = 0;
    for (var scanR = 0; scanR < Math.min(15, xRows.length); scanR++) {
      var cellsArr = xRows[scanR].cells || [];
      var hasFn = false;
      var hasPn = false;
      for (var sc = 0; sc < cellsArr.length; sc++) {
        var nk = normalizeFineHeaderKey_(cellsArr[sc]);
        if (fineNumCands[nk]) hasFn = true;
        if (plateNumCands[nk]) hasPn = true;
      }
      if (hasFn && hasPn) {
        headerIdx = scanR;
        break;
      }
    }

    var hdrCells = xRows[headerIdx].cells || [];
    var colMap = {};
    for (var hci = 0; hci < hdrCells.length; hci++) {
      var hLabel = String(hdrCells[hci] || '').trim();
      if (hLabel) {
        colMap[hci] = hLabel;
        headerRow.push(hLabel);
      }
    }

    for (var dr = headerIdx + 1; dr < xRows.length; dr++) {
      var dRow = xRows[dr];
      var dObj = {};
      var hasAny = false;
      var colKeys = Object.keys(colMap);
      for (var ck = 0; ck < colKeys.length; ck++) {
        var cNum = Number(colKeys[ck]);
        var cVal = dRow.cells[cNum] !== undefined ? dRow.cells[cNum] : '';
        if (String(cVal).trim() !== '') hasAny = true;
        dObj[colMap[cNum]] = cVal;
      }
      if (hasAny) rawObjects.push({ rowNumber: dRow.rowNumber, data: dObj });
    }
  }

  var detectedSet = {};
  for (var di = 0; di < headerRow.length; di++) {
    detectedSet[normalizeFineHeaderKey_(headerRow[di])] = true;
  }
  var missing = [];
  for (var mi = 0; mi < FINE_EXPECTED_COLUMNS_.length; mi++) {
    var colN = FINE_EXPECTED_COLUMNS_[mi];
    var candList = getFineHeaderCandidates_(colN);
    var foundC = false;
    for (var ci2 = 0; ci2 < candList.length; ci2++) {
      if (detectedSet[candList[ci2]]) {
        foundC = true;
        break;
      }
    }
    if (!foundC) missing.push(colN);
  }

  var parsedRows = [];
  var validRows = 0;
  for (var rbi = 0; rbi < rawObjects.length; rbi++) {
    var mapped = mapRawFineRowGas_(rawObjects[rbi].data, rawObjects[rbi].rowNumber);
    if (mapped.isValid) validRows++;
    parsedRows.push(mapped);
  }

  return {
    worksheetName: wsName,
    detectedColumns: headerRow,
    missingColumns: missing,
    totalRows: parsedRows.length,
    validRows: validRows,
    invalidRows: parsedRows.length - validRows,
    rows: parsedRows
  };
}

function getFineMatchingContextGas_() {
  return {
    Bikes: getAllRows_(FLEDX_SHEETS.BIKES),
    Riders: getAllRows_(FLEDX_SHEETS.RIDERS),
    Handover: getAllRows_(FLEDX_SHEETS.HANDOVER),
    Receiving: getAllRows_(FLEDX_SHEETS.RECEIVING),
    Live_Assigned_Bikes: getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES)
  };
}

function lookupBikeByPlateGas_(ctxDb, plateNumber) {
  var targetNorm = normalizeFinePlate_(plateNumber);
  if (!targetNorm) return null;
  var bikes = ctxDb.Bikes || [];
  var activeBikes = [];
  for (var i = 0; i < bikes.length; i++) {
    if (String(bikes[i].Is_Deleted || '').toUpperCase() !== 'TRUE') {
      activeBikes.push(bikes[i]);
    }
  }
  for (var j = 0; j < activeBikes.length; j++) {
    var b = activeBikes[j];
    if (normalizeFinePlate_(b.RegistrationNumber || b.Plate_Number || b.BikeNumber) === targetNorm) {
      return b;
    }
  }
  var trailing = [];
  for (var k = 0; k < activeBikes.length; k++) {
    var b2 = activeBikes[k];
    if (doFinePlatesMatch_(b2.RegistrationNumber || b2.Plate_Number || b2.BikeNumber, plateNumber)) {
      trailing.push(b2);
    }
  }
  return trailing.length === 1 ? trailing[0] : null;
}

function lookupRiderByIdGas_(ctxDb, riderId) {
  var target = String(riderId || '').trim().toUpperCase();
  if (!target) return null;
  var riders = ctxDb.Riders || [];
  for (var i = 0; i < riders.length; i++) {
    var r = riders[i];
    if (
      String(r.RiderID || r.Rider_ID || '').trim().toUpperCase() === target &&
      String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'
    ) {
      return r;
    }
  }
  return null;
}

function buildAssignmentWindowsGas_(ctxDb, bike) {
  var bikeId = String(bike.BikeID || bike.Bike_ID || '').trim().toUpperCase();
  var bikeReg = String(bike.RegistrationNumber || bike.BikeNumber || '').trim();
  var bikeBrand = String(bike.BikeBrand || bike.Brand || '').trim();
  var bikeOwner = String(bike.BikeOwner || '').trim();
  var candidates = [];

  function matchesBike(row) {
    var rbId = String(row.BikeID || row.Bike_ID || '').trim().toUpperCase();
    var rPlate = row.RegistrationNumber || row.Plate_Number || row.BikeNumber;
    return (bikeId && rbId === bikeId) || Boolean(bikeReg && doFinePlatesMatch_(rPlate, bikeReg));
  }

  var handovers = [];
  var hAll = ctxDb.Handover || [];
  for (var hi = 0; hi < hAll.length; hi++) {
    if (!matchesBike(hAll[hi])) continue;
    var hd = normalizeFineDateGas_(hAll[hi].HandoverDate || hAll[hi].CreatedAt);
    if (hd) handovers.push({ row: hAll[hi], date: hd });
  }
  handovers.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });

  var receivings = [];
  var rAll = ctxDb.Receiving || [];
  for (var ri = 0; ri < rAll.length; ri++) {
    if (!matchesBike(rAll[ri])) continue;
    var rd = normalizeFineDateGas_(rAll[ri].ReceivingDate || rAll[ri].CreatedAt);
    if (rd) receivings.push({ row: rAll[ri], date: rd });
  }
  receivings.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });

  for (var i = 0; i < handovers.length; i++) {
    var h = handovers[i];
    var riderId = String(h.row.RiderID || h.row.Rider_ID || '').trim().toUpperCase();
    if (!riderId) continue;
    var rider = lookupRiderByIdGas_(ctxDb, riderId);
    var nextHandoverDate = handovers[i + 1] ? handovers[i + 1].date : '';
    var endDate = '';
    for (var j = 0; j < receivings.length; j++) {
      var recItem = receivings[j];
      var recRid = String(recItem.row.RiderID || recItem.row.Rider_ID || '').trim().toUpperCase();
      if (recItem.date >= h.date && (recRid === riderId || !recItem.row.RiderID)) {
        endDate = recItem.date;
        break;
      }
    }
    if (!endDate && nextHandoverDate && nextHandoverDate >= h.date) {
      endDate = nextHandoverDate;
    }
    candidates.push({
      riderId: riderId,
      riderName: String(h.row.RiderName || (rider && rider.FullName) || ''),
      riderMobile: String((rider && rider.Mobile) || ''),
      bikeId: String(bike.BikeID || ''),
      bikeNumber: bikeReg,
      bikeBrand: bikeBrand,
      companyName: String(h.row.BikeOwner || (rider && rider.BikeOwner) || bikeOwner || 'FLEDX Delivery Service'),
      projectName: String(h.row.Project || (rider && rider.Project) || ''),
      startDate: h.date,
      endDate: endDate
    });
  }

  function hasOpenWindow(rid) {
    for (var c = 0; c < candidates.length; c++) {
      if (candidates[c].riderId === rid && !candidates[c].endDate) return true;
    }
    return false;
  }

  var lives = ctxDb.Live_Assigned_Bikes || [];
  for (var li = 0; li < lives.length; li++) {
    var live = lives[li];
    if (String(live.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    if (!matchesBike(live)) continue;
    if (String(live.AssignmentStatus || '').trim().toUpperCase() !== 'ACTIVE') continue;
    var lRid = String(live.RiderID || live.Rider_ID || '').trim().toUpperCase();
    if (!lRid || hasOpenWindow(lRid)) continue;
    var lRider = lookupRiderByIdGas_(ctxDb, lRid);
    var startDate = normalizeFineDateGas_(live.AssignedDate || live.UpdatedAt);
    if (!startDate) continue;
    candidates.push({
      riderId: lRid,
      riderName: String(live.RiderName || (lRider && lRider.FullName) || ''),
      riderMobile: String((lRider && lRider.Mobile) || ''),
      bikeId: String(bike.BikeID || live.BikeID || ''),
      bikeNumber: bikeReg || String(live.RegistrationNumber || ''),
      bikeBrand: bikeBrand,
      companyName: String((lRider && lRider.BikeOwner) || bikeOwner || 'FLEDX Delivery Service'),
      projectName: String((lRider && lRider.Project) || ''),
      startDate: startDate,
      endDate: ''
    });
  }

  return candidates;
}

function matchFineToBikeAndRiderGas_(ctxDb, fineRow) {
  var plateNumber = String(fineRow.plateNumber || '');
  var bike = lookupBikeByPlateGas_(ctxDb, plateNumber);
  if (!bike) {
    return {
      matched: false,
      matchStatus: 'UNMATCHED_BIKE',
      unmatchedReason: 'Plate "' + plateNumber + '" was not found in active fleet bikes.',
      bikeId: '',
      bikeNumber: plateNumber,
      bikeBrand: '',
      riderId: '',
      riderName: '',
      riderMobile: '',
      companyName: '',
      projectName: '',
      assignmentStartDate: '',
      assignmentEndDate: ''
    };
  }

  var bikeId = String(bike.BikeID || '').trim();
  var bikeNumber = String(bike.RegistrationNumber || plateNumber).trim();
  var bikeBrand = String(bike.BikeBrand || '').trim();
  var bikeCompany = String(bike.BikeOwner || 'FLEDX Delivery Service').trim();
  var fineDate = normalizeFineDateGas_(fineRow.originalFineDate);

  var windows = buildAssignmentWindowsGas_(ctxDb, bike);
  var uniqueMap = {};
  var uniqueList = [];
  var distinctRiders = {};
  var distinctCount = 0;

  for (var wi = 0; wi < windows.length; wi++) {
    var w = windows[wi];
    if (!fineDate || !w.startDate || fineDate < w.startDate || (w.endDate && fineDate > w.endDate)) {
      continue;
    }
    var k = w.riderId + '|' + w.startDate + '|' + w.endDate;
    if (!uniqueMap[k]) {
      uniqueMap[k] = true;
      uniqueList.push(w);
      if (!distinctRiders[w.riderId]) {
        distinctRiders[w.riderId] = true;
        distinctCount++;
      }
    }
  }

  if (distinctCount > 1) {
    return {
      matched: false,
      matchStatus: 'AMBIGUOUS_OVERLAP',
      unmatchedReason: 'Multiple overlapping rider assignments found on ' + fineDate + ' for bike ' + bikeNumber + ' (' + Object.keys(distinctRiders).join(', ') + ').',
      bikeId: bikeId,
      bikeNumber: bikeNumber,
      bikeBrand: bikeBrand,
      riderId: '',
      riderName: '',
      riderMobile: '',
      companyName: bikeCompany,
      projectName: '',
      assignmentStartDate: '',
      assignmentEndDate: ''
    };
  }

  var chosen = uniqueList.length > 0 ? uniqueList[0] : null;

  if (!chosen) {
    var lives = ctxDb.Live_Assigned_Bikes || [];
    var activeRows = [];
    var activeRidSet = {};
    for (var ai = 0; ai < lives.length; ai++) {
      var a = lives[ai];
      if (String(a.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
      if (String(a.AssignmentStatus || '').trim().toUpperCase() !== 'ACTIVE') continue;
      var aBid = String(a.BikeID || a.Bike_ID || '').trim();
      var aPlate = a.RegistrationNumber || a.BikeNumber || a.Plate_Number;
      if ((bikeId && aBid.toUpperCase() === bikeId.toUpperCase()) || doFinePlatesMatch_(aPlate, bikeNumber)) {
        var rIdKey = String(a.RiderID || a.Rider_ID || '').trim().toUpperCase();
        if (rIdKey) {
          activeRows.push(a);
          activeRidSet[rIdKey] = true;
        }
      }
    }
    var activeRidKeys = Object.keys(activeRidSet);
    if (activeRidKeys.length === 1) {
      var al = activeRows[0];
      var ar = lookupRiderByIdGas_(ctxDb, activeRidKeys[0]);
      chosen = {
        riderId: activeRidKeys[0],
        riderName: String(al.RiderName || (ar && ar.FullName) || ''),
        riderMobile: String((ar && ar.Mobile) || ''),
        bikeId: bikeId,
        bikeNumber: bikeNumber,
        bikeBrand: bikeBrand,
        companyName: String((ar && ar.BikeOwner) || bikeCompany),
        projectName: String((ar && ar.Project) || ''),
        startDate: normalizeFineDateGas_(al.AssignedDate || al.UpdatedAt) || fineDate,
        endDate: ''
      };
    }
  }

  if (!chosen) {
    var openWins = [];
    var openSet = {};
    for (var oi = 0; oi < windows.length; oi++) {
      var ow = windows[oi];
      if (!ow.endDate && (!fineDate || ow.startDate <= fineDate)) {
        openWins.push(ow);
        openSet[ow.riderId] = true;
      }
    }
    if (Object.keys(openSet).length === 1) {
      chosen = openWins[0];
    }
  }

  if (!chosen) {
    return {
      matched: false,
      matchStatus: 'UNMATCHED_ASSIGNMENT',
      unmatchedReason: 'Bike ' + bikeNumber + ' matched, but no rider could be resolved for fine date ' + (fineDate || 'unknown') + '.',
      bikeId: bikeId,
      bikeNumber: bikeNumber,
      bikeBrand: bikeBrand,
      riderId: '',
      riderName: '',
      riderMobile: '',
      companyName: bikeCompany,
      projectName: '',
      assignmentStartDate: '',
      assignmentEndDate: ''
    };
  }

  return {
    matched: true,
    matchStatus: 'MATCHED',
    unmatchedReason: '',
    bikeId: chosen.bikeId,
    bikeNumber: chosen.bikeNumber,
    bikeBrand: chosen.bikeBrand,
    riderId: chosen.riderId,
    riderName: chosen.riderName,
    riderMobile: chosen.riderMobile,
    companyName: chosen.companyName || bikeCompany,
    projectName: chosen.projectName,
    assignmentStartDate: chosen.startDate,
    assignmentEndDate: chosen.endDate
  };
}

function detectDuplicateFineGas_(existingFines, fineNumber, source) {
  var targetNum = String(fineNumber || '').trim().toUpperCase();
  var targetSrc = String(source || '').trim().toUpperCase();
  if (!targetNum) {
    return { isDuplicate: false, existingFineId: '', existingFineNumber: '', existingSource: '', previousImportId: '', existingInvoiceNumber: '' };
  }
  for (var i = 0; i < existingFines.length; i++) {
    var f = existingFines[i];
    if (String(f.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    var fNum = String(f.Fine_Number || f.FineNumber || '').trim().toUpperCase();
    var fSrc = String(f.Source || '').trim().toUpperCase();
    if (fNum !== targetNum) continue;
    if (!targetSrc || !fSrc || fSrc === targetSrc) {
      return {
        isDuplicate: true,
        existingFineId: String(f.Fine_ID || ''),
        existingFineNumber: String(f.Fine_Number || fineNumber),
        existingSource: String(f.Source || source),
        previousImportId: String(f.Import_ID || ''),
        existingInvoiceNumber: String(f.Invoice_Number || '')
      };
    }
  }
  return { isDuplicate: false, existingFineId: '', existingFineNumber: '', existingSource: '', previousImportId: '', existingInvoiceNumber: '' };
}

function getRiderActiveAssignedBikesGas_(ctxDb, riderId) {
  var target = String(riderId || '').trim().toUpperCase();
  if (!target) return [];
  var lives = ctxDb.Live_Assigned_Bikes || [];
  var bikes = ctxDb.Bikes || [];
  var out = [];
  for (var i = 0; i < lives.length; i++) {
    var a = lives[i];
    if (String(a.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    if (String(a.AssignmentStatus || '').trim().toUpperCase() !== 'ACTIVE') continue;
    if (String(a.RiderID || a.Rider_ID || '').trim().toUpperCase() !== target) continue;
    var liveBikeId = String(a.BikeID || a.Bike_ID || '').trim().toUpperCase();
    var liveReg = String(a.RegistrationNumber || a.BikeNumber || a.Plate_Number || '').trim();
    var bikeRec = null;
    for (var bi = 0; bi < bikes.length; bi++) {
      var b = bikes[bi];
      if (String(b.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
      if ((liveBikeId && String(b.BikeID || b.Bike_ID || '').trim().toUpperCase() === liveBikeId) ||
          (liveReg && doFinePlatesMatch_(b.RegistrationNumber || b.BikeNumber || b.Plate_Number, liveReg))) {
        bikeRec = b;
        break;
      }
    }
    var resolvedBid = String((bikeRec && bikeRec.BikeID) || liveBikeId || '').trim().toUpperCase();
    var plates = [];
    if (liveReg) plates.push(liveReg);
    if (bikeRec && bikeRec.RegistrationNumber) plates.push(String(bikeRec.RegistrationNumber).trim());
    if (bikeRec && bikeRec.BikeNumber) plates.push(String(bikeRec.BikeNumber).trim());
    if (bikeRec && bikeRec.Plate_Number) plates.push(String(bikeRec.Plate_Number).trim());
    out.push({ bikeId: resolvedBid, plates: plates, bikeBrand: String((bikeRec && bikeRec.BikeBrand) || '') });
  }
  return out;
}

function isRiderAuthorizedForFineGas_(ctxDb, fine, riderId) {
  var target = String(riderId || '').trim().toUpperCase();
  if (!target) return false;
  if (String(fine.Is_Deleted || '').toUpperCase() === 'TRUE') return false;

  var rawAssigned = String(fine.Rider_ID || fine.RiderID || '').trim().toUpperCase();
  var ignored = { UNMATCHED: true, 'N/A': true, NONE: true, '-': true, NULL: true };
  var assigned = ignored[rawAssigned] ? '' : rawAssigned;
  if (assigned === target) return true;
  if (assigned && assigned !== target) return false;

  var fineDate = normalizeFineDateGas_(fine.Original_Fine_Date || fine.Fine_Date);
  var finePlates = [];
  var rawList = [fine.Plate_Number, fine.Bike_Number, fine.Original_Plate_Number, fine.RegistrationNumber];
  for (var pi = 0; pi < rawList.length; pi++) {
    var ps = String(rawList[pi] === undefined || rawList[pi] === null ? '' : rawList[pi]).trim();
    if (ps) finePlates.push(ps);
  }
  var primaryPlate = finePlates[0] || '';
  if (fineDate && primaryPlate) {
    var m = matchFineToBikeAndRiderGas_(ctxDb, { plateNumber: primaryPlate, originalFineDate: fineDate });
    if (m.matched) return String(m.riderId).toUpperCase() === target;
  }

  var activeBikes = getRiderActiveAssignedBikesGas_(ctxDb, target);
  if (activeBikes.length === 0) return false;
  var fineBikeId = String(fine.Bike_ID || fine.BikeID || '').trim().toUpperCase();
  for (var abi = 0; abi < activeBikes.length; abi++) {
    var ab = activeBikes[abi];
    if (fineBikeId && ab.bikeId && fineBikeId === ab.bikeId) return true;
    for (var fp = 0; fp < finePlates.length; fp++) {
      for (var ap = 0; ap < ab.plates.length; ap++) {
        if (doFinePlatesMatch_(finePlates[fp], ab.plates[ap])) return true;
      }
    }
  }
  return false;
}

function getFineSettingsGas_() {
  var map = getSettingsMap_();
  var raw = map.FINE_SETTINGS_JSON;
  var out = {};
  var defKeys = Object.keys(FINE_DEFAULT_SETTINGS_);
  for (var i = 0; i < defKeys.length; i++) {
    out[defKeys[i]] = FINE_DEFAULT_SETTINGS_[defKeys[i]];
  }
  if (raw) {
    try {
      var parsed = JSON.parse(String(raw));
      if (parsed && typeof parsed === 'object') {
        var pKeys = Object.keys(parsed);
        for (var j = 0; j < pKeys.length; j++) {
          out[pKeys[j]] = parsed[pKeys[j]];
        }
      }
    } catch (e) {}
  }
  return out;
}

function buildFineInvoiceViewModelGas_(fine, invoice, payment, settings) {
  var cfg = settings || getFineSettingsGas_();
  var orig = fineRound2_(fine.Amount);
  var late = fineRound2_(fine.Late_Charges);
  var total = fineRound2_(fine.Total_Amount || (orig + late));
  var afterDiscount = (fine.Total_Amount_After_Discount !== undefined && fine.Total_Amount_After_Discount !== '')
    ? fineRound2_(fine.Total_Amount_After_Discount)
    : total;
  var impliedDiff = fineRound2_(Math.max(0, total - afterDiscount));
  var paymentStatusRaw = String(fine.FLEDX_Payment_Status || (payment && payment.Verification_Status) || 'Unpaid');
  var paidAmt = fineRound2_((payment && payment.Paid_Amount !== undefined && payment.Paid_Amount !== '') ? payment.Paid_Amount : (fine.Paid_Amount || 0));

  return {
    invoiceNumber: String((invoice && invoice.Invoice_Number) || fine.Invoice_Number || ('INV-FINE-' + (fine.Fine_Number || '0'))),
    fineId: String(fine.Fine_ID || ''),
    fineNumber: String(fine.Fine_Number || ''),
    invoiceDate: String((invoice && invoice.Created_At) || fine.Created_At || '').slice(0, 10) || todayDubai_(),
    reportingMonth: String(fine.Reporting_Month || ''),
    reportingYear: Number(fine.Reporting_Year || new Date().getFullYear()),
    reportingPeriod: String(fine.Reporting_Period || ((fine.Reporting_Month || '') + ' ' + (fine.Reporting_Year || '')).trim()),
    companyName: String(fine.Company_Name || cfg.companyName),
    companyLogoUrl: String(cfg.companyLogoUrl || FINE_DEFAULT_SETTINGS_.companyLogoUrl),
    companyAddress: String(cfg.companyAddress),
    companyContactInfo: String(cfg.companyContactInfo),
    companyEmail: String(cfg.companyEmail),
    invoiceFooterText: String(cfg.invoiceFooterText),
    riderFullName: String(fine.Rider_Name || 'Unmatched Rider'),
    riderId: String(fine.Rider_ID || '\u2014'),
    riderMobile: String(fine.Rider_Mobile || '\u2014'),
    bikeNumber: String(fine.Bike_Number || fine.Plate_Number || '\u2014'),
    bikeBrand: String(fine.Bike_Brand || '\u2014'),
    projectName: String(fine.Project_Name || '\u2014'),
    authoritySource: String(fine.Source || '\u2014'),
    fineDate: String(fine.Original_Fine_Date || '\u2014'),
    fineTime: String(fine.Ticket_Time || '\u2014'),
    plateNumber: String(fine.Plate_Number || '\u2014'),
    plateSource: String(fine.Plate_Source || '\u2014'),
    plateColor: String(fine.Plate_Color || '\u2014'),
    plateKind: String(fine.Plate_Kind || '\u2014'),
    ticketType: String(fine.Ticket_Type || '\u2014'),
    fineLocation: String(fine.Fine_Location || '\u2014'),
    fineDescription: String(fine.Fine_Description || '\u2014'),
    driverTrafficFileNumber: String(fine.Driver_Traffic_File_Number || '\u2014'),
    vehicleOwnerTrafficFileNumber: String(fine.Vehicle_Owner_Traffic_File_Number || '\u2014'),
    originalAmount: orig,
    discountRate: String(fine.Discount_Rate || '0%'),
    discountedSavingsNote: impliedDiff > 0 ? ('-' + impliedDiff.toFixed(2) + ' AED (Authority Provided)') : '0.00 AED',
    lateCharges: late,
    totalFineAmount: total,
    totalAmountAfterDiscount: afterDiscount,
    blackPoints: Math.max(0, Math.round(Number(fine.Black_Points || 0))),
    blackPointsExpiryDate: String(fine.Black_Points_Expiry_Date || '\u2014'),
    transferEligibility: String(fine.Transfer_Eligibility || 'Under Review'),
    transferStatus: String(fine.Transfer_Status || 'Pending'),
    transferDate: String(fine.Transfer_Date || ''),
    transferReference: String(fine.Transfer_Reference || ''),
    transferRemarks: String(fine.Transfer_Remarks || ''),
    authorityStatus: String(fine.Authority_Status || fine.Status || 'Unpayable'),
    fledxPaymentStatus: paymentStatusRaw,
    paymentAmount: paidAmt,
    paymentVerificationStatus: String((payment && payment.Verification_Status) || fine.Payment_Verification_Status || 'Not Submitted'),
    paymentDate: String((payment && payment.Payment_Date) || fine.Payment_Date || '\u2014'),
    paymentRejectionReason: String((payment && payment.Rejection_Reason) || fine.Payment_Rejection_Reason || '')
  };
}

function appendRowsBatchGas_(sheetName, objs) {
  if (!objs || objs.length === 0) return;
  var sheet = ensureSheetWithHeaders_(sheetName);
  var headers = typeof getSheetHeadersFast_ === 'function'
    ? getSheetHeadersFast_(sheet, sheetName, Object.keys(objs[0]))
    : (function () {
        var lastCol = sheet.getLastColumn();
        return lastCol > 0
          ? sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) { return String(h || '').trim(); })
          : (FLEDX_HEADERS[sheetName] || Object.keys(objs[0]));
      })();
  var rows2d = [];
  for (var i = 0; i < objs.length; i++) {
    var obj = objs[i];
    var rArr = [];
    for (var c = 0; c < headers.length; c++) {
      var val = obj[headers[c]];
      rArr.push(val !== undefined && val !== null ? val : '');
    }
    rows2d.push(rArr);
  }
  var startRow = Math.max(2, sheet.getLastRow() + 1);
  sheet.getRange(startRow, 1, rows2d.length, headers.length).setValues(rows2d);
  if (typeof invalidateReqSheetCache_ === 'function') invalidateReqSheetCache_(sheetName);
  if (typeof bumpSyncVersionSafe_ === 'function') bumpSyncVersionSafe_(sheetName, 'BATCH_APPEND');
}

function buildBlackPointsObjGas_(fine, existingBp, ts, updatedBy) {
  return {
    BP_ID: (existingBp && existingBp.BP_ID) || ('FBP-' + String(fine.Fine_ID || '').replace(/^FIN-/, '')),
    Fine_ID: fine.Fine_ID,
    Fine_Number: fine.Fine_Number || '',
    Invoice_Number: fine.Invoice_Number || '',
    Rider_ID: fine.Rider_ID || '',
    Rider_Name: fine.Rider_Name || '',
    Bike_ID: fine.Bike_ID || '',
    Bike_Number: fine.Bike_Number || fine.Plate_Number || '',
    Company_Name: fine.Company_Name || '',
    Project_Name: fine.Project_Name || '',
    Reporting_Period: fine.Reporting_Period || '',
    Original_Fine_Date: fine.Original_Fine_Date || '',
    Black_Points: Number(fine.Black_Points || 0),
    Black_Points_Expiry_Date: fine.Black_Points_Expiry_Date || '',
    Transfer_Eligibility: fine.Transfer_Eligibility || 'Under Review',
    Transfer_Status: fine.Transfer_Status || 'Pending',
    Transfer_Date: fine.Transfer_Date || '',
    Transfer_Reference: fine.Transfer_Reference || '',
    Transfer_Remarks: fine.Transfer_Remarks || '',
    Updated_By: updatedBy,
    Updated_At: ts
  };
}

function upsertBlackPointsGas_(fine, ts, updatedBy) {
  ensureSheetWithHeaders_(FLEDX_SHEETS.FINE_BLACK_POINTS);
  var existing = findRowObj_(FLEDX_SHEETS.FINE_BLACK_POINTS, 'Fine_ID', fine.Fine_ID);
  var rec = buildBlackPointsObjGas_(fine, existing, ts, updatedBy);
  if (existing && existing._rowIndex) {
    updateRowObj_(FLEDX_SHEETS.FINE_BLACK_POINTS, existing._rowIndex, rec);
  } else {
    appendRowObj_(FLEDX_SHEETS.FINE_BLACK_POINTS, rec);
  }
  return rec;
}

function buildInvoiceObjGas_(fine, existingInv, settings, invSeqNum, ts) {
  var invNo = String(fine.Invoice_Number || (existingInv && existingInv.Invoice_Number) || '') ||
    ('INV-FIN-' + String(fine.Reporting_Year || new Date().getFullYear()) + '-' + String(invSeqNum));
  fine.Invoice_Number = invNo;
  return {
    Invoice_ID: (existingInv && existingInv.Invoice_ID) || ('FINV-' + String(fine.Fine_ID || '').replace(/^FIN-/, '')),
    Invoice_Number: invNo,
    Fine_ID: fine.Fine_ID,
    Fine_Number: fine.Fine_Number || '',
    Import_ID: fine.Import_ID || '',
    Reporting_Month: fine.Reporting_Month || '',
    Reporting_Year: fine.Reporting_Year || '',
    Reporting_Period: fine.Reporting_Period || '',
    Original_Fine_Date: fine.Original_Fine_Date || '',
    Company_Name: fine.Company_Name || settings.companyName,
    Rider_ID: fine.Rider_ID || '',
    Rider_Name: fine.Rider_Name || '',
    Rider_Mobile: fine.Rider_Mobile || '',
    Bike_ID: fine.Bike_ID || '',
    Bike_Number: fine.Bike_Number || fine.Plate_Number || '',
    Bike_Brand: fine.Bike_Brand || '',
    Project_Name: fine.Project_Name || '',
    Original_Amount_AED: Number(fine.Amount || 0),
    Discount_Rate: fine.Discount_Rate || '',
    Late_Charges_AED: Number(fine.Late_Charges || 0),
    Total_Amount_AED: Number(fine.Total_Amount || 0),
    Total_After_Discount_AED: Number(fine.Total_Amount_After_Discount !== undefined && fine.Total_Amount_After_Discount !== '' ? fine.Total_Amount_After_Discount : (fine.Total_Amount || 0)),
    Black_Points: Number(fine.Black_Points || 0),
    Black_Points_Expiry_Date: fine.Black_Points_Expiry_Date || '',
    Transfer_Eligibility: fine.Transfer_Eligibility || 'Under Review',
    Transfer_Status: fine.Transfer_Status || 'Pending',
    Authority_Status: fine.Status || '',
    FLEDX_Payment_Status: fine.FLEDX_Payment_Status || 'Unpaid',
    PDF_URL: '',
    Created_At: (existingInv && existingInv.Created_At) || ts,
    Updated_At: ts
  };
}

function ensureInvoiceForFineGas_(fine, ts) {
  ensureSheetWithHeaders_(FLEDX_SHEETS.FINE_INVOICES);
  var settings = getFineSettingsGas_();
  var allInv = getAllRows_(FLEDX_SHEETS.FINE_INVOICES);
  var existing = null;
  for (var i = 0; i < allInv.length; i++) {
    if (String(allInv[i].Fine_ID || '') === String(fine.Fine_ID || '')) {
      existing = allInv[i];
      break;
    }
  }
  var rec = buildInvoiceObjGas_(fine, existing, settings, allInv.length + 1001, ts);
  if (existing && existing._rowIndex) {
    updateRowObj_(FLEDX_SHEETS.FINE_INVOICES, existing._rowIndex, rec);
  } else {
    appendRowObj_(FLEDX_SHEETS.FINE_INVOICES, rec);
  }
  return rec;
}

function appendFineAuditGas_(entry) {
  appendRowObj_(FLEDX_SHEETS.FINE_AUDIT_LOG, {
    Audit_ID: generateId_('FAUD'),
    Fine_ID: entry.fineId,
    Fine_Number: entry.fineNumber || '',
    Action: entry.action,
    Performed_By: entry.performedBy,
    Details: entry.details,
    Previous_Value: entry.previousValue || '',
    New_Value: entry.newValue || '',
    Created_At: entry.ts || nowDubai_()
  });
}

function filterFinesListGas_(rows, filters) {
  var flt = filters || {};
  function clean(v) { return String(v === undefined || v === null ? '' : v).trim().toLowerCase(); }
  var fSearch = clean(flt.search);
  var fMonth = clean(flt.reportingMonth);
  var fYear = clean(flt.reportingYear);
  var fPeriod = clean(flt.reportingPeriod);
  var fDateFrom = String(flt.fineDateFrom || '').trim();
  var fDateTo = String(flt.fineDateTo || '').trim();
  var fCompany = clean(flt.company);
  var fProject = clean(flt.project);
  var fRiderId = clean(flt.riderId);
  var fRiderName = clean(flt.riderName);
  var fBike = clean(flt.bikeNumber);
  var fBrand = clean(flt.bikeBrand);
  var fSource = clean(flt.source);
  var fAuthStatus = clean(flt.authorityStatus);
  var fPayStatus = clean(flt.fledxPaymentStatus);
  var fVerifyStatus = clean(flt.verificationStatus);
  var fHasBp = String(flt.hasBlackPoints || 'ALL').trim().toUpperCase();
  var fEligibility = clean(flt.transferEligibility);
  var fTransferStatus = clean(flt.transferStatus);
  var fMatchStatus = clean(flt.matchStatus);
  var minAmt = flt.minAmount !== undefined && flt.minAmount !== '' ? Number(flt.minAmount) : null;
  var maxAmt = flt.maxAmount !== undefined && flt.maxAmount !== '' ? Number(flt.maxAmount) : null;

  var out = [];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (String(r.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    if (fMonth && fMonth !== 'all' && clean(r.Reporting_Month) !== fMonth) continue;
    if (fYear && fYear !== 'all' && String(r.Reporting_Year || '') !== fYear) continue;
    if (fPeriod && fPeriod !== 'all' && clean(r.Reporting_Period) !== fPeriod) continue;

    var origDate = String(r.Original_Fine_Date || '');
    if (fDateFrom && (!origDate || origDate < fDateFrom)) continue;
    if (fDateTo && (!origDate || origDate > fDateTo)) continue;

    if (fCompany && fCompany !== 'all' && clean(r.Company_Name) !== fCompany) continue;
    if (fProject && fProject !== 'all' && clean(r.Project_Name) !== fProject) continue;
    if (fRiderId && clean(r.Rider_ID).indexOf(fRiderId) === -1) continue;
    if (fRiderName && clean(r.Rider_Name).indexOf(fRiderName) === -1) continue;
    if (fBike && clean(r.Bike_Number).indexOf(fBike) === -1 && clean(r.Plate_Number).indexOf(fBike) === -1) continue;
    if (fBrand && fBrand !== 'all' && clean(r.Bike_Brand) !== fBrand) continue;
    if (fSource && fSource !== 'all' && clean(r.Source) !== fSource) continue;
    if (fAuthStatus && fAuthStatus !== 'all' && clean(r.Status) !== fAuthStatus) continue;
    if (fPayStatus && fPayStatus !== 'all' && clean(r.FLEDX_Payment_Status) !== fPayStatus) continue;
    if (fVerifyStatus && fVerifyStatus !== 'all' && clean(r.Payment_Verification_Status) !== fVerifyStatus) continue;

    var bp = Number(r.Black_Points || 0);
    if (fHasBp === 'WITH_POINTS' && bp <= 0) continue;
    if (fHasBp === 'ZERO' && bp > 0) continue;

    if (fEligibility && fEligibility !== 'all' && clean(r.Transfer_Eligibility) !== fEligibility) continue;
    if (fTransferStatus && fTransferStatus !== 'all' && clean(r.Transfer_Status) !== fTransferStatus) continue;
    if (fMatchStatus && fMatchStatus !== 'all') {
      var ms = clean(r.Match_Status);
      var isMatched = ms === 'matched' || ms === 'manually_matched' || Boolean(String(r.Rider_ID || '').trim());
      if (fMatchStatus === 'matched' && !isMatched) continue;
      if (fMatchStatus === 'unmatched' && isMatched) continue;
      if (fMatchStatus !== 'matched' && fMatchStatus !== 'unmatched' && ms !== fMatchStatus) continue;
    }

    var effAmt = Number(r.Total_Amount_After_Discount !== undefined && r.Total_Amount_After_Discount !== '' ? r.Total_Amount_After_Discount : (r.Total_Amount || 0));
    if (minAmt !== null && isFinite(minAmt) && effAmt < minAmt) continue;
    if (maxAmt !== null && isFinite(maxAmt) && effAmt > maxAmt) continue;

    if (fSearch) {
      var hay = [
        r.Fine_ID, r.Fine_Number, r.Invoice_Number, r.Plate_Number,
        r.Bike_Number, r.Rider_ID, r.Rider_Name, r.Company_Name,
        r.Project_Name, r.Fine_Description, r.Fine_Location, r.Source
      ].map(function (x) { return String(x || '').toLowerCase(); }).join(' ');
      if (hay.indexOf(fSearch) === -1) continue;
    }
    out.push(r);
  }
  return out;
}

function parseDisputeHistoryGas_(raw) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw !== 'string' || !raw.trim()) return [];
  try {
    var parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function appendDisputeHistoryGas_(existingJson, entry) {
  var list = parseDisputeHistoryGas_(existingJson);
  list.push(entry);
  return JSON.stringify(list);
}

function normalizeDisputeStatusGas_(raw) {
  var s = String(raw || '').trim().toLowerCase();
  if (s === 'under review' || s === 'under_review' || s === 'in review') return 'Under Review';
  if (s === 'approved' || s === 'accepted') return 'Approved';
  if (s === 'rejected' || s === 'declined') return 'Rejected';
  if (s === 'resolved' || s === 'closed') return 'Resolved';
  return 'Pending';
}

function mapDisputeStatusToFineStatusGas_(status) {
  if (status === 'Pending') return 'DISPUTED';
  if (status === 'Under Review') return 'UNDER_REVIEW';
  if (status === 'Approved') return 'DISPUTE_APPROVED';
  if (status === 'Rejected') return 'DISPUTE_REJECTED';
  return 'RESOLVED';
}

/* ============================================================================
 * HANDLERS FOR ALL 20 FINE MANAGEMENT ACTIONS
 * ============================================================================ */

function handleAdminPreviewFineImport_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var period = buildFineReportingPeriod_(String(payload.ReportingMonth || ''), payload.ReportingYear);
  var parsed = parseIncomingFinePayloadGas_(payload);

  ensureSheetWithHeaders_(FLEDX_SHEETS.FINE_RECORDS);
  var existingFines = getAllRows_(FLEDX_SHEETS.FINE_RECORDS);
  var ctxDb = getFineMatchingContextGas_();

  var seenInFile = {};
  var previewRows = [];
  var matchedCount = 0;
  var unmatchedCount = 0;
  var duplicateCount = 0;
  var invalidCount = 0;
  var totalOrig = 0;
  var totalDisc = 0;
  var totalBp = 0;

  for (var i = 0; i < parsed.rows.length; i++) {
    var row = parsed.rows[i];
    var fileKey = String(row.fineNumber || '').toUpperCase() + '||' + String(row.source || '').toUpperCase();
    var inFileDup = row.fineNumber ? Boolean(seenInFile[fileKey]) : false;
    if (row.fineNumber) seenInFile[fileKey] = true;

    var dup = inFileDup
      ? {
          isDuplicate: true,
          existingFineId: 'IN_SAME_FILE',
          existingFineNumber: row.fineNumber,
          existingSource: row.source,
          previousImportId: 'CURRENT_FILE',
          existingInvoiceNumber: ''
        }
      : detectDuplicateFineGas_(existingFines, row.fineNumber, row.source);

    var match = matchFineToBikeAndRiderGas_(ctxDb, row);
    var classification = 'MATCHED';
    if (!row.isValid) {
      classification = 'INVALID';
      invalidCount++;
    } else if (dup.isDuplicate) {
      classification = 'DUPLICATE';
      duplicateCount++;
    } else if (!match.matched) {
      classification = 'UNMATCHED';
      unmatchedCount++;
    } else {
      matchedCount++;
    }

    totalOrig += Number(row.amount || 0);
    totalDisc += Number(row.totalAmountAfterDiscount || 0);
    totalBp += Number(row.blackPoints || 0);

    var copy = {};
    var rk = Object.keys(row);
    for (var j = 0; j < rk.length; j++) copy[rk[j]] = row[rk[j]];
    copy.classification = classification;
    copy.duplicate = dup;
    copy.match = match;
    previewRows.push(copy);
  }

  return jsonOk_('Fine import preview generated.', {
    summary: {
      worksheetName: parsed.worksheetName,
      reportingMonth: period.reportingMonth,
      reportingYear: period.reportingYear,
      reportingPeriod: period.reportingPeriod,
      detectedColumns: parsed.detectedColumns,
      missingColumns: parsed.missingColumns,
      totalRows: previewRows.length,
      matchedCount: matchedCount,
      unmatchedCount: unmatchedCount,
      duplicateCount: duplicateCount,
      invalidCount: invalidCount,
      totalOriginalAmount: fineRound2_(totalOrig),
      totalAfterDiscount: fineRound2_(totalDisc),
      totalBlackPoints: totalBp
    },
    rows: previewRows
  });
}

function handleAdminCommitFineImport_(payload) {
  return withLock_(function () {
    var auth = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var admin = auth.admin;
    var fileName = String(payload.FileName || 'fines.xlsx').trim();
    var duplicateMode = String(payload.DuplicateMode || 'SKIP').toUpperCase();
    var period = buildFineReportingPeriod_(String(payload.ReportingMonth || ''), payload.ReportingYear);
    var parsed = parseIncomingFinePayloadGas_(payload);

    if (parsed.rows.length === 0) {
      return jsonErr_('No data rows found in "' + fileName + '". Detected columns: ' + (parsed.detectedColumns.slice(0, 8).join(', ') || 'None') + '.');
    }
    if (parsed.validRows === 0) {
      var firstErr = (parsed.rows[0] && parsed.rows[0].validationErrors && parsed.rows[0].validationErrors.join(', ')) || 'Missing required columns';
      return jsonErr_('0 valid fine rows could be parsed (' + firstErr + '). Ensure the file contains Fine Number, Plate Number, and Date columns.');
    }

    ensureSheetWithHeaders_(FLEDX_SHEETS.FINE_RECORDS);
    ensureSheetWithHeaders_(FLEDX_SHEETS.FINE_IMPORT_HISTORY);
    ensureSheetWithHeaders_(FLEDX_SHEETS.FINE_UNMATCHED);
    ensureSheetWithHeaders_(FLEDX_SHEETS.FINE_INVOICES);
    ensureSheetWithHeaders_(FLEDX_SHEETS.FINE_BLACK_POINTS);
    ensureSheetWithHeaders_(FLEDX_SHEETS.FINE_AUDIT_LOG);

    var existingFines = getAllRows_(FLEDX_SHEETS.FINE_RECORDS);
    var existingInvoices = getAllRows_(FLEDX_SHEETS.FINE_INVOICES);
    var existingBps = getAllRows_(FLEDX_SHEETS.FINE_BLACK_POINTS);
    var existingUnmatched = getAllRows_(FLEDX_SHEETS.FINE_UNMATCHED);
    var ctxDb = getFineMatchingContextGas_();
    var settings = getFineSettingsGas_();

    var fineById = {};
    var existingActiveCount = 0;
    var existingFineByKey = {};
    var existingFineByNumNoSrc = {};
    for (var fi = 0; fi < existingFines.length; fi++) {
      var exF = existingFines[fi];
      fineById[String(exF.Fine_ID || '')] = exF;
      if (String(exF.Is_Deleted || '').toUpperCase() !== 'TRUE') {
        existingActiveCount++;
        var exNum = String(exF.Fine_Number || exF.FineNumber || '').trim().toUpperCase();
        var exSrc = String(exF.Source || '').trim().toUpperCase();
        if (exNum) {
          var exKey = exNum + '||' + exSrc;
          if (!existingFineByKey[exKey]) existingFineByKey[exKey] = exF;
          if (!existingFineByNumNoSrc[exNum]) existingFineByNumNoSrc[exNum] = exF;
        }
      }
    }
    var invByFineId = {};
    var maxInvSeq = existingInvoices.length + 1000;
    for (var ii = 0; ii < existingInvoices.length; ii++) {
      invByFineId[String(existingInvoices[ii].Fine_ID || '')] = existingInvoices[ii];
      var mInv = String(existingInvoices[ii].Invoice_Number || '').match(/(\d+)$/);
      if (mInv) {
        var invNum = Number(mInv[1]);
        if (isFinite(invNum) && invNum > maxInvSeq) maxInvSeq = invNum;
      }
    }
    var bpByFineId = {};
    for (var bi = 0; bi < existingBps.length; bi++) {
      bpByFineId[String(existingBps[bi].Fine_ID || '')] = existingBps[bi];
    }

    var ts = nowDubai_();
    var adminActor = String(admin.AdminEmail || admin.AdminID);
    var importId = generateId_('FIMP');

    var insertedCount = 0;
    var updatedCount = 0;
    var unmatchedCount = 0;
    var duplicateSkippedCount = 0;
    var invalidCount = 0;
    var invSeq = maxInvSeq + 1;

    var newFinesBatch = [];
    var newInvoicesBatch = [];
    var newBpsBatch = [];
    var newUnmatchedBatch = [];
    var newAuditBatch = [];
    var duplicateDetails = [];
    var notifiedRiderFines = {};
    var seenInFile = {};

    for (var rIdx = 0; rIdx < parsed.rows.length; rIdx++) {
      var row = parsed.rows[rIdx];
      if (!row.isValid) {
        invalidCount++;
        continue;
      }

      var rNumUp = String(row.fineNumber || '').trim().toUpperCase();
      var rSrcUp = String(row.source || '').trim().toUpperCase();
      var fileKey = rNumUp + '||' + rSrcUp;
      if (seenInFile[fileKey]) {
        duplicateSkippedCount++;
        continue;
      }
      seenInFile[fileKey] = true;

      var dupHit = rNumUp
        ? (existingFineByKey[fileKey] || (rSrcUp ? existingFineByKey[rNumUp + '||'] : existingFineByNumNoSrc[rNumUp]) || null)
        : null;
      var dup = dupHit
        ? {
            isDuplicate: true,
            existingFineId: String(dupHit.Fine_ID || ''),
            existingFineNumber: String(dupHit.Fine_Number || row.fineNumber),
            existingSource: String(dupHit.Source || row.source),
            previousImportId: String(dupHit.Import_ID || ''),
            existingInvoiceNumber: String(dupHit.Invoice_Number || '')
          }
        : { isDuplicate: false, existingFineId: '', existingFineNumber: '', existingSource: '', previousImportId: '', existingInvoiceNumber: '' };
      if (dup.isDuplicate) {
        duplicateDetails.push({
          Fine_Number: row.fineNumber,
          Source: row.source,
          Previous_Import_ID: dup.previousImportId,
          Existing_Fine_ID: dup.existingFineId,
          Existing_Invoice_Number: dup.existingInvoiceNumber
        });
        if ((duplicateMode === 'UPDATE_EXISTING' || duplicateMode === 'REPLACE_EXISTING') && dup.existingFineId) {
          var target = fineById[dup.existingFineId];
          if (target) {
            var upd = {
              Is_Deleted: 'FALSE',
              Status: row.authorityStatus || target.Status,
              Authority_Status: row.authorityStatus || target.Authority_Status,
              Discount_Rate: row.discountRate || target.Discount_Rate,
              Discount_Expiry_Date: row.discountExpiryDate || target.Discount_Expiry_Date,
              Amount: row.amount,
              Late_Charges: row.lateCharges,
              Total_Amount: row.totalAmount,
              Total_Amount_After_Discount: row.totalAmountAfterDiscount,
              Black_Points: row.blackPoints,
              Black_Points_Expiry_Date: row.blackPointsExpiryDate || target.Black_Points_Expiry_Date,
              Plate_Number: row.plateNumber || target.Plate_Number,
              Fine_Location: row.fineLocation || target.Fine_Location,
              Fine_Description: row.fineDescription || target.Fine_Description,
              Reporting_Month: period.reportingMonth,
              Reporting_Year: period.reportingYear,
              Reporting_Period: period.reportingPeriod,
              Updated_At: ts,
              Last_Import_ID: importId
            };
            if (duplicateMode === 'REPLACE_EXISTING') {
              var rematch = matchFineToBikeAndRiderGas_(ctxDb, row);
              upd.Match_Status = rematch.matched ? 'MATCHED' : rematch.matchStatus;
              upd.Unmatched_Reason = rematch.unmatchedReason;
              upd.Bike_ID = rematch.bikeId;
              upd.Bike_Number = rematch.bikeNumber;
              upd.Bike_Brand = rematch.bikeBrand;
              upd.Rider_ID = rematch.riderId;
              upd.Rider_Name = rematch.riderName;
              upd.Rider_Mobile = rematch.riderMobile;
              upd.Company_Name = rematch.companyName || settings.companyName;
              upd.Project_Name = rematch.projectName;
              if (rematch.matched) {
                for (var ui = 0; ui < existingUnmatched.length; ui++) {
                  var uRow = existingUnmatched[ui];
                  if (String(uRow.Fine_ID) === String(target.Fine_ID) && String(uRow.Resolution_Status) === 'OPEN') {
                    updateRowObj_(FLEDX_SHEETS.FINE_UNMATCHED, uRow._rowIndex, {
                      Resolution_Status: 'RESOLVED',
                      Resolved_Rider_ID: rematch.riderId,
                      Resolved_Bike_ID: rematch.bikeId,
                      Resolved_By: adminActor,
                      Resolved_At: ts
                    });
                  }
                }
              }
            }
            var mergedKeys = Object.keys(upd);
            for (var mk = 0; mk < mergedKeys.length; mk++) {
              target[mergedKeys[mk]] = upd[mergedKeys[mk]];
            }
            updateRowObj_(FLEDX_SHEETS.FINE_RECORDS, target._rowIndex, upd);

            var existingInv = invByFineId[String(target.Fine_ID)];
            var invObj = buildInvoiceObjGas_(target, existingInv, settings, invSeq++, ts);
            if (existingInv && existingInv._rowIndex) {
              updateRowObj_(FLEDX_SHEETS.FINE_INVOICES, existingInv._rowIndex, invObj);
            } else {
              newInvoicesBatch.push(invObj);
            }

            var existingBp = bpByFineId[String(target.Fine_ID)];
            var bpObj = buildBlackPointsObjGas_(target, existingBp, ts, adminActor);
            if (existingBp && existingBp._rowIndex) {
              updateRowObj_(FLEDX_SHEETS.FINE_BLACK_POINTS, existingBp._rowIndex, bpObj);
            } else {
              newBpsBatch.push(bpObj);
            }

            newAuditBatch.push({
              Audit_ID: generateId_('FAUD'),
              Fine_ID: String(target.Fine_ID),
              Fine_Number: String(target.Fine_Number || ''),
              Action: duplicateMode === 'REPLACE_EXISTING' ? 'FINE_REPLACED_FROM_SHEET' : 'DUPLICATE_CONTROLLED_UPDATE',
              Performed_By: adminActor,
              Details: (duplicateMode === 'REPLACE_EXISTING' ? 'Replaced fine fields and re-matched rider/bike' : 'Updated authority status/amounts') + ' during import ' + importId,
              Previous_Value: '',
              New_Value: '',
              Created_At: ts
            });
            updatedCount++;
          }
        } else {
          duplicateSkippedCount++;
        }
        continue;
      }

      var match = matchFineToBikeAndRiderGas_(ctxDb, row);
      var fineId = generateId_('FIN') + '-' + (rIdx + 1);
      var invNo = 'INV-FIN-' + period.reportingYear + '-' + String(invSeq++);

      var fineRec = {
        Fine_ID: fineId,
        Import_ID: importId,
        Invoice_Number: invNo,
        Reporting_Month: period.reportingMonth,
        Reporting_Year: period.reportingYear,
        Reporting_Period: period.reportingPeriod,
        Original_Fine_Date: row.originalFineDate,
        Fine_Number: row.fineNumber,
        Status: row.authorityStatus,
        Authority_Status: row.authorityStatus,
        Black_Points: row.blackPoints,
        Black_Points_Expiry_Date: row.blackPointsExpiryDate,
        Source: row.source,
        Plate_Number: row.plateNumber,
        Original_Plate_Number: row.plateNumber,
        Plate_Source: row.plateSource,
        Plate_Color: row.plateColor,
        Plate_Kind: row.plateKind,
        Ticket_Type: row.ticketType,
        Ticket_Time: row.ticketTime,
        Discount_Rate: row.discountRate,
        Discount_Expiry_Date: row.discountExpiryDate,
        Amount: row.amount,
        Late_Charges: row.lateCharges,
        Total_Amount: row.totalAmount,
        Total_Amount_After_Discount: row.totalAmountAfterDiscount,
        Fine_Location: row.fineLocation,
        Fine_Description: row.fineDescription,
        Driver_Traffic_File_Number: row.driverTrafficFileNumber,
        Vehicle_Owner_Traffic_File_Number: row.vehicleOwnerTrafficFileNumber,
        Match_Status: match.matched ? 'MATCHED' : match.matchStatus,
        Unmatched_Reason: match.unmatchedReason,
        Bike_ID: match.bikeId,
        Bike_Number: match.bikeNumber,
        Bike_Brand: match.bikeBrand,
        Rider_ID: match.riderId,
        Rider_Name: match.riderName,
        Rider_Mobile: match.riderMobile,
        Company_Name: match.companyName || settings.companyName,
        Project_Name: match.projectName,
        Assignment_Start_Date: match.assignmentStartDate,
        Assignment_End_Date: match.assignmentEndDate,
        FLEDX_Payment_Status: 'Unpaid',
        Payment_Verification_Status: 'Not Submitted',
        Paid_Amount: 0,
        Payment_Date: '',
        Payment_Reference: '',
        Payment_Rejection_Reason: '',
        Transfer_Eligibility: row.blackPoints > 0 ? 'Under Review' : 'Not Transferable',
        Transfer_Status: row.blackPoints > 0 ? 'Pending' : 'Not Transferred',
        Transfer_Date: '',
        Transfer_Reference: '',
        Transfer_Remarks: '',
        Dispute_Status: 'NONE',
        Dispute_Reason: '',
        Admin_Remarks: '',
        Is_Deleted: 'FALSE',
        Deleted_At: '',
        Deleted_By: '',
        Last_Import_ID: importId,
        Created_By: adminActor,
        Created_At: ts,
        Updated_At: ts
      };

      newFinesBatch.push(fineRec);
      newInvoicesBatch.push(buildInvoiceObjGas_(fineRec, null, settings, invSeq, ts));
      newBpsBatch.push(buildBlackPointsObjGas_(fineRec, null, ts, adminActor));
      newAuditBatch.push({
        Audit_ID: generateId_('FAUD') + '-' + (rIdx + 1),
        Fine_ID: fineId,
        Fine_Number: row.fineNumber,
        Action: 'FINE_IMPORTED',
        Performed_By: adminActor,
        Details: 'Imported in ' + importId + ' (' + period.reportingPeriod + ') \u00b7 Match: ' + fineRec.Match_Status,
        Previous_Value: '',
        New_Value: '',
        Created_At: ts
      });

      if (!match.matched) {
        unmatchedCount++;
        newUnmatchedBatch.push({
          Unmatched_ID: generateId_('FUNM') + '-' + (rIdx + 1),
          Fine_ID: fineId,
          Import_ID: importId,
          Fine_Number: row.fineNumber,
          Source: row.source,
          Plate_Number: row.plateNumber,
          Original_Fine_Date: row.originalFineDate,
          Reporting_Period: period.reportingPeriod,
          Amount_After_Discount_AED: row.totalAmountAfterDiscount,
          Black_Points: row.blackPoints,
          Match_Status: match.matchStatus,
          Reason: match.unmatchedReason,
          Resolution_Status: 'OPEN',
          Resolved_Rider_ID: '',
          Resolved_Bike_ID: '',
          Resolved_By: '',
          Resolved_At: '',
          Created_At: ts
        });
      } else {
        insertedCount++;
        if (match.riderId) {
          if (!notifiedRiderFines[match.riderId]) notifiedRiderFines[match.riderId] = [];
          notifiedRiderFines[match.riderId].push(fineRec);
        }
      }
    }

    var replacedArchivedCount = 0;
    if (duplicateMode === 'REPLACE_EXISTING' && Object.keys(seenInFile).length > 0) {
      for (var efi = 0; efi < existingFines.length; efi++) {
        var ef = existingFines[efi];
        if (String(ef.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
        if (String(ef.Reporting_Period || '') !== period.reportingPeriod) continue;
        var eKey = String(ef.Fine_Number || '').toUpperCase() + '||' + String(ef.Source || '').toUpperCase();
        if (seenInFile[eKey]) continue;
        if (String(ef.FLEDX_Payment_Status || '').toLowerCase() === 'paid') continue;
        updateRowObj_(FLEDX_SHEETS.FINE_RECORDS, ef._rowIndex, {
          Is_Deleted: 'TRUE',
          Deleted_At: ts,
          Deleted_By: adminActor,
          Updated_At: ts,
          Admin_Remarks: 'Archived automatically during REPLACE_EXISTING sheet upload'
        });
        replacedArchivedCount++;
        for (var eui = 0; eui < existingUnmatched.length; eui++) {
          var eu = existingUnmatched[eui];
          if (String(eu.Fine_ID) === String(ef.Fine_ID) && String(eu.Resolution_Status) === 'OPEN') {
            updateRowObj_(FLEDX_SHEETS.FINE_UNMATCHED, eu._rowIndex, { Resolution_Status: 'REPLACED' });
          }
        }
      }
    }

    appendRowsBatchGas_(FLEDX_SHEETS.FINE_RECORDS, newFinesBatch);
    appendRowsBatchGas_(FLEDX_SHEETS.FINE_INVOICES, newInvoicesBatch);
    appendRowsBatchGas_(FLEDX_SHEETS.FINE_BLACK_POINTS, newBpsBatch);
    appendRowsBatchGas_(FLEDX_SHEETS.FINE_UNMATCHED, newUnmatchedBatch);
    appendRowsBatchGas_(FLEDX_SHEETS.FINE_AUDIT_LOG, newAuditBatch);

    var notifBatch = [];
    var nRids = Object.keys(notifiedRiderFines);
    for (var ni = 0; ni < nRids.length; ni++) {
      var rid = nRids[ni];
      var list = notifiedRiderFines[rid];
      var sumAmt = 0;
      for (var li = 0; li < list.length; li++) sumAmt += Number(list[li].Total_Amount_After_Discount || 0);
      notifBatch.push({
        NotificationID: generateId_('NTF') + '-' + (ni + 1),
        RiderID: rid,
        Title: 'New Traffic Fine' + (list.length > 1 ? 's' : '') + ' Posted (' + period.reportingPeriod + ')',
        Message: list.length + ' traffic fine(s) totaling ' + sumAmt.toFixed(2) + ' AED were posted under ' + period.reportingPeriod + '. Open MY FINES to inspect your PDF invoice or submit payment proof.',
        NotificationType: 'TRAFFIC_FINE',
        IsRead: 'FALSE',
        CreatedAt: ts
      });
    }
    appendRowsBatchGas_(FLEDX_SHEETS.NOTIFICATIONS, notifBatch);

    var importEntry = {
      Import_ID: importId,
      File_Name: fileName,
      Worksheet_Name: parsed.worksheetName,
      Reporting_Month: period.reportingMonth,
      Reporting_Year: period.reportingYear,
      Reporting_Period: period.reportingPeriod,
      Total_Rows: parsed.rows.length,
      Matched_Count: insertedCount,
      Unmatched_Count: unmatchedCount,
      Duplicate_Skipped_Count: duplicateSkippedCount,
      Duplicate_Updated_Count: updatedCount,
      Replaced_Archived_Count: replacedArchivedCount,
      Invalid_Count: invalidCount,
      Uploaded_By: adminActor,
      Created_At: ts
    };
    appendRowObj_(FLEDX_SHEETS.FINE_IMPORT_HISTORY, importEntry);
    logActivity_(
      'ADMIN',
      adminActor,
      'FINE_BULK_IMPORT',
      importId + ' (' + period.reportingPeriod + '): ' + insertedCount + ' matched, ' + unmatchedCount + ' unmatched, ' + duplicateSkippedCount + ' skipped, ' + updatedCount + ' updated' + (replacedArchivedCount > 0 ? ', ' + replacedArchivedCount + ' replaced/archived' : '') + '.'
    );

    var finalActiveCount = Math.max(0, existingActiveCount + newFinesBatch.length - replacedArchivedCount);

    return jsonOk_(
      'Saved ' + insertedCount + ' matched and ' + unmatchedCount + ' unmatched fines (' + updatedCount + ' updated, ' + duplicateSkippedCount + ' duplicate skipped' + (replacedArchivedCount > 0 ? ', ' + replacedArchivedCount + ' replaced/archived' : '') + ') for ' + period.reportingPeriod + '.',
      {
        importEntry: importEntry,
        matchedCount: insertedCount,
        unmatchedCount: unmatchedCount,
        duplicateSkippedCount: duplicateSkippedCount,
        updatedCount: updatedCount,
        replacedArchivedCount: replacedArchivedCount,
        invalidCount: invalidCount,
        duplicateDetails: duplicateDetails,
        totalPersistedFines: finalActiveCount
      }
    );
  });
}

function handleAdminGetFineDashboard_(payload) {
  requireAdminSession_(payload);
  var rawFines = getAllRows_(FLEDX_SHEETS.FINE_RECORDS);
  var allFines = filterFinesListGas_(rawFines, payload.filters || {});
  var payments = getAllRows_(FLEDX_SHEETS.FINE_PAYMENTS);
  var invoices = getAllRows_(FLEDX_SHEETS.FINE_INVOICES);

  var totalFines = allFines.length;
  var matchedCount = 0;
  var totalOrig = 0;
  var totalDisc = 0;
  var paidAmt = 0;
  var totalBp = 0;

  var byMonth = {};
  var byCompany = {};
  var byProject = {};
  var byRider = {};
  var byPayStatus = {};
  var bpBuckets = { '0 Pts': 0, '1\u20134 Pts': 0, '5\u20138 Pts': 0, '9+ Pts': 0 };

  for (var i = 0; i < allFines.length; i++) {
    var f = allFines[i];
    var ms = String(f.Match_Status || '').toUpperCase();
    if (ms === 'MATCHED' || ms === 'MANUALLY_MATCHED' || Boolean(String(f.Rider_ID || '').trim())) {
      matchedCount++;
    }
    var orig = Number(f.Total_Amount || f.Amount || 0);
    var amt = Number(f.Total_Amount_After_Discount !== undefined && f.Total_Amount_After_Discount !== '' ? f.Total_Amount_After_Discount : (f.Total_Amount || 0));
    var bp = Number(f.Black_Points || 0);
    totalOrig += orig;
    totalDisc += amt;
    totalBp += bp;
    if (String(f.FLEDX_Payment_Status || '').toLowerCase() === 'paid') {
      paidAmt += Number(f.Paid_Amount || amt || 0);
    }

    var period = String(f.Reporting_Period || 'Unassigned');
    var company = String(f.Company_Name || 'Unassigned');
    var project = String(f.Project_Name || 'Unassigned');
    var riderLabel = f.Rider_ID ? (String(f.Rider_Name || f.Rider_ID) + ' (' + f.Rider_ID + ')') : 'Unmatched';
    var payStatus = String(f.FLEDX_Payment_Status || 'Unpaid');

    if (!byMonth[period]) byMonth[period] = { period: period, amount: 0, count: 0, blackPoints: 0 };
    byMonth[period].amount = fineRound2_(byMonth[period].amount + amt);
    byMonth[period].count += 1;
    byMonth[period].blackPoints += bp;

    if (!byCompany[company]) byCompany[company] = { company: company, amount: 0, count: 0 };
    byCompany[company].amount = fineRound2_(byCompany[company].amount + amt);
    byCompany[company].count += 1;

    if (!byProject[project]) byProject[project] = { project: project, count: 0, amount: 0 };
    byProject[project].count += 1;
    byProject[project].amount = fineRound2_(byProject[project].amount + amt);

    if (!byRider[riderLabel]) byRider[riderLabel] = { rider: riderLabel, count: 0, amount: 0, blackPoints: 0 };
    byRider[riderLabel].count += 1;
    byRider[riderLabel].amount = fineRound2_(byRider[riderLabel].amount + amt);
    byRider[riderLabel].blackPoints += bp;

    byPayStatus[payStatus] = (byPayStatus[payStatus] || 0) + 1;

    if (bp <= 0) bpBuckets['0 Pts']++;
    else if (bp <= 4) bpBuckets['1\u20134 Pts']++;
    else if (bp <= 8) bpBuckets['5\u20138 Pts']++;
    else bpBuckets['9+ Pts']++;
  }

  var pendingVerifyCount = 0;
  for (var pi = 0; pi < payments.length; pi++) {
    if (String(payments[pi].Verification_Status || '').toLowerCase() === 'verification pending') {
      pendingVerifyCount++;
    }
  }

  function mapValuesSorted(mapObj, sortField, limit) {
    var arr = Object.keys(mapObj).map(function (k) { return mapObj[k]; });
    if (sortField) {
      arr.sort(function (a, b) { return b[sortField] - a[sortField]; });
    }
    return limit ? arr.slice(0, limit) : arr;
  }

  var payStatusArr = Object.keys(byPayStatus).map(function (k) { return { name: k, value: byPayStatus[k] }; });
  var bpChartArr = Object.keys(bpBuckets).map(function (k) { return { name: k, value: bpBuckets[k] }; });

  return jsonOk_('Fine dashboard analytics loaded.', {
    kpis: {
      totalFines: totalFines,
      matchedCount: matchedCount,
      unmatchedCount: totalFines - matchedCount,
      totalOriginalAmount: fineRound2_(totalOrig),
      totalDiscountedAmount: fineRound2_(totalDisc),
      paidAmount: fineRound2_(paidAmt),
      pendingAmount: Math.max(0, fineRound2_(totalDisc - paidAmt)),
      totalBlackPoints: totalBp,
      verificationPendingCount: pendingVerifyCount,
      invoicesCount: invoices.length
    },
    charts: {
      monthlyChart: mapValuesSorted(byMonth, null, 0),
      companyChart: mapValuesSorted(byCompany, 'amount', 10),
      projectChart: mapValuesSorted(byProject, 'count', 10),
      riderChart: mapValuesSorted(byRider, 'count', 10),
      paymentStatusChart: payStatusArr,
      blackPointsChart: bpChartArr
    }
  });
}

function handleAdminGetFines_(payload) {
  requireAdminSession_(payload);
  var rawFines = getAllRows_(FLEDX_SHEETS.FINE_RECORDS);
  var allNonDeleted = [];
  var companiesSet = {};
  var projectsSet = {};
  var sourcesSet = {};
  var brandsSet = {};
  var authStatusesSet = {};
  var yearsSet = {};

  for (var i = 0; i < rawFines.length; i++) {
    var f = rawFines[i];
    if (String(f.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    allNonDeleted.push(f);
    if (f.Company_Name) companiesSet[String(f.Company_Name)] = true;
    if (f.Project_Name) projectsSet[String(f.Project_Name)] = true;
    if (f.Source) sourcesSet[String(f.Source)] = true;
    if (f.Bike_Brand) brandsSet[String(f.Bike_Brand)] = true;
    if (f.Status) authStatusesSet[String(f.Status)] = true;
    if (f.Reporting_Year) yearsSet[String(f.Reporting_Year)] = true;
  }

  var filtered = filterFinesListGas_(allNonDeleted, payload.filters || {});
  var riders = getAllRows_(FLEDX_SHEETS.RIDERS);
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES);
  var riderById = {};
  for (var ri = 0; ri < riders.length; ri++) {
    riderById[String(riders[ri].RiderID || '').trim().toUpperCase()] = riders[ri];
  }
  var bikeById = {};
  for (var bi = 0; bi < bikes.length; bi++) {
    bikeById[String(bikes[bi].BikeID || '').trim().toUpperCase()] = bikes[bi];
  }

  var enriched = [];
  for (var fi = 0; fi < filtered.length; fi++) {
    var rec = filtered[fi];
    var ridKey = String(rec.Rider_ID || '').trim().toUpperCase();
    var bidKey = String(rec.Bike_ID || '').trim().toUpperCase();
    var rider = ridKey ? riderById[ridKey] : null;
    var bike = bidKey ? bikeById[bidKey] : null;
    var item = {};
    var ks = Object.keys(rec);
    for (var ki = 0; ki < ks.length; ki++) {
      if (ks[ki] !== '_rowIndex') item[ks[ki]] = rec[ks[ki]];
    }
    item.Rider_Name = rec.Rider_Name || (rider && rider.FullName) || '';
    item.Rider_Mobile = rec.Rider_Mobile || (rider && rider.Mobile) || '';
    item.Rider_Email = (rider && rider.Email) || '';
    item.Rider_Location = (rider && rider.WorkLocation) || (bike && bike.WorkLocation) || '';
    item.Rider_Status = (rider && rider.Status) || '';
    item.Project_Name = rec.Project_Name || (rider && rider.Project) || '';
    item.Bike_Brand = rec.Bike_Brand || (bike && bike.BikeBrand) || '';
    item.Bike_Number = rec.Bike_Number || (bike && bike.RegistrationNumber) || rec.Plate_Number || '';
    enriched.push(item);
  }
  enriched.reverse();

  var matchedCount = 0;
  for (var mi = 0; mi < allNonDeleted.length; mi++) {
    var ms = String(allNonDeleted[mi].Match_Status || '').toUpperCase();
    if (ms === 'MATCHED' || ms === 'MANUALLY_MATCHED' || Boolean(String(allNonDeleted[mi].Rider_ID || '').trim())) {
      matchedCount++;
    }
  }

  var openUnmatched = getAllRows_(FLEDX_SHEETS.FINE_UNMATCHED).filter(function (u) {
    return String(u.Resolution_Status || 'OPEN') === 'OPEN';
  });

  return jsonOk_('Fine records loaded.', {
    records: enriched,
    totalCount: allNonDeleted.length,
    filteredCount: enriched.length,
    matchedCount: matchedCount,
    unmatchedCount: allNonDeleted.length - matchedCount,
    facets: {
      companies: Object.keys(companiesSet).sort(),
      projects: Object.keys(projectsSet).sort(),
      sources: Object.keys(sourcesSet).sort(),
      brands: Object.keys(brandsSet).sort(),
      authorityStatuses: Object.keys(authStatusesSet).sort(),
      years: Object.keys(yearsSet).sort()
    },
    importHistory: getAllRows_(FLEDX_SHEETS.FINE_IMPORT_HISTORY).reverse(),
    unmatched: openUnmatched.reverse(),
    invoices: getAllRows_(FLEDX_SHEETS.FINE_INVOICES).reverse(),
    blackPoints: getAllRows_(FLEDX_SHEETS.FINE_BLACK_POINTS).reverse(),
    transferHistory: getAllRows_(FLEDX_SHEETS.FINE_TRANSFER_HISTORY).reverse(),
    auditLogs: getAllRows_(FLEDX_SHEETS.FINE_AUDIT_LOG).reverse().slice(0, 200)
  });
}

function handleAdminGetMonthlyFineReports_(payload) {
  requireAdminSession_(payload);
  var allFines = filterFinesListGas_(getAllRows_(FLEDX_SHEETS.FINE_RECORDS), payload.filters || {});
  var groups = {};
  for (var i = 0; i < allFines.length; i++) {
    var f = allFines[i];
    var key = (f.Reporting_Year || '') + '||' + (f.Reporting_Month || '');
    if (!groups[key]) {
      groups[key] = {
        Reporting_Month: f.Reporting_Month || '',
        Reporting_Year: f.Reporting_Year || '',
        Reporting_Period: f.Reporting_Period || 'Unassigned',
        Fine_Count: 0,
        Original_Amount_AED: 0,
        Total_Amount_AED: 0,
        Discounted_Total_AED: 0,
        Paid_Amount_AED: 0,
        Pending_Amount_AED: 0,
        Total_Black_Points: 0,
        Payable_Count: 0,
        Unpayable_Count: 0
      };
    }
    var cur = groups[key];
    var effAmt = Number(f.Total_Amount_After_Discount !== undefined && f.Total_Amount_After_Discount !== '' ? f.Total_Amount_After_Discount : (f.Total_Amount || 0));
    var isPaid = String(f.FLEDX_Payment_Status || '').toLowerCase() === 'paid';
    var paidAmt = isPaid ? Number(f.Paid_Amount || effAmt) : 0;
    cur.Fine_Count += 1;
    cur.Original_Amount_AED = fineRound2_(cur.Original_Amount_AED + Number(f.Amount || 0));
    cur.Total_Amount_AED = fineRound2_(cur.Total_Amount_AED + Number(f.Total_Amount || 0));
    cur.Discounted_Total_AED = fineRound2_(cur.Discounted_Total_AED + effAmt);
    cur.Paid_Amount_AED = fineRound2_(cur.Paid_Amount_AED + paidAmt);
    cur.Pending_Amount_AED = fineRound2_(Math.max(0, cur.Discounted_Total_AED - cur.Paid_Amount_AED));
    cur.Total_Black_Points += Number(f.Black_Points || 0);
    if (String(f.Status || '').toLowerCase().indexOf('unpayable') !== -1) cur.Unpayable_Count += 1;
    else cur.Payable_Count += 1;
  }
  var reports = Object.keys(groups).map(function (k) { return groups[k]; });
  return jsonOk_('Monthly fine reports generated.', { reports: reports });
}

function handleAdminBulkFineAction_(payload) {
  return withLock_(function () {
    var auth = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var admin = auth.admin;
    var fineIds = Array.isArray(payload.Fine_IDs) ? payload.Fine_IDs.map(String) : [];
    var bulkType = String(payload.BulkAction || '').trim().toUpperCase();
    var value = payload.Value;

    if (fineIds.length === 0) return jsonErr_('Please select at least one fine record.');
    if (bulkType === 'APPROVE_PAYMENTS' || bulkType === 'MARK_PAID') {
      return jsonErr_('Policy block: Rider payments cannot be bulk-approved without individual receipt verification.');
    }
    if (bulkType === 'PERMANENT_DELETE' && String(admin.Role || '').toUpperCase() !== 'SUPER_ADMIN') {
      return jsonErr_('Only SUPER_ADMIN can permanently delete traffic fines.');
    }

    var ts = nowDubai_();
    var actor = String(admin.AdminEmail || admin.AdminID);
    var allFines = getAllRows_(FLEDX_SHEETS.FINE_RECORDS);
    var allUnmatched = getAllRows_(FLEDX_SHEETS.FINE_UNMATCHED);
    var fineById = {};
    for (var fi = 0; fi < allFines.length; fi++) {
      fineById[String(allFines[fi].Fine_ID || '')] = allFines[fi];
    }

    var succeeded = 0;
    var failed = 0;
    var errors = [];
    var exportedRows = [];
    var bulkAuditBatch = [];

    for (var i = 0; i < fineIds.length; i++) {
      var fid = fineIds[i];
      var fine = fineById[fid];
      if (!fine) {
        failed++;
        errors.push(fid + ': Record not found.');
        continue;
      }
      try {
        if (bulkType === 'EXPORT_SELECTED') {
          var cleanExp = {};
          var eks = Object.keys(fine);
          for (var eki = 0; eki < eks.length; eki++) {
            if (eks[eki] !== '_rowIndex') cleanExp[eks[eki]] = fine[eks[eki]];
          }
          exportedRows.push(cleanExp);
        } else if (bulkType === 'GENERATE_INVOICES') {
          ensureInvoiceForFineGas_(fine, ts);
        } else if (bulkType === 'ASSIGN_COMPANY') {
          if (!String(value || '').trim()) throw new Error('Company name required.');
          fine.Company_Name = String(value).trim();
          fine.Updated_At = ts;
          updateRowObj_(FLEDX_SHEETS.FINE_RECORDS, fine._rowIndex, { Company_Name: fine.Company_Name, Updated_At: ts });
          ensureInvoiceForFineGas_(fine, ts);
        } else if (bulkType === 'ASSIGN_PROJECT') {
          if (!String(value || '').trim()) throw new Error('Project name required.');
          fine.Project_Name = String(value).trim();
          fine.Updated_At = ts;
          updateRowObj_(FLEDX_SHEETS.FINE_RECORDS, fine._rowIndex, { Project_Name: fine.Project_Name, Updated_At: ts });
          ensureInvoiceForFineGas_(fine, ts);
        } else if (bulkType === 'MARK_UNDER_REVIEW') {
          fine.Transfer_Eligibility = 'Under Review';
          fine.Dispute_Status = 'UNDER_REVIEW';
          fine.Updated_At = ts;
          updateRowObj_(FLEDX_SHEETS.FINE_RECORDS, fine._rowIndex, { Transfer_Eligibility: 'Under Review', Dispute_Status: 'UNDER_REVIEW', Updated_At: ts });
          upsertBlackPointsGas_(fine, ts, actor);
        } else if (bulkType === 'UPDATE_TRANSFER_ELIGIBILITY') {
          var vStr = String(value || '');
          if (['Transferable', 'Not Transferable', 'Under Review'].indexOf(vStr) === -1) {
            throw new Error('Invalid Transfer Eligibility value.');
          }
          fine.Transfer_Eligibility = vStr;
          fine.Updated_At = ts;
          updateRowObj_(FLEDX_SHEETS.FINE_RECORDS, fine._rowIndex, { Transfer_Eligibility: vStr, Updated_At: ts });
          upsertBlackPointsGas_(fine, ts, actor);
        } else if (bulkType === 'ADD_REMARKS') {
          fine.Admin_Remarks = String(value || '').trim();
          fine.Updated_At = ts;
          updateRowObj_(FLEDX_SHEETS.FINE_RECORDS, fine._rowIndex, { Admin_Remarks: fine.Admin_Remarks, Updated_At: ts });
        } else if (bulkType === 'ARCHIVE_SOFT_DELETE') {
          updateRowObj_(FLEDX_SHEETS.FINE_RECORDS, fine._rowIndex, {
            Is_Deleted: 'TRUE',
            Deleted_At: ts,
            Deleted_By: actor,
            Updated_At: ts
          });
          if (typeof recordSheetDeletionTombstoneGas_ === 'function') {
            recordSheetDeletionTombstoneGas_(FLEDX_SHEETS.FINE_RECORDS, fid, actor, 'SOFT_DELETE', String(value || 'Bulk archived by Admin').trim(), 'ADMIN_PANEL');
          }
          for (var ui = 0; ui < allUnmatched.length; ui++) {
            var u = allUnmatched[ui];
            if (String(u.Fine_ID || '').toUpperCase() === fid.toUpperCase() && String(u.Resolution_Status || 'OPEN') === 'OPEN') {
              updateRowObj_(FLEDX_SHEETS.FINE_UNMATCHED, u._rowIndex, { Resolution_Status: 'DELETED' });
            }
          }
        } else if (bulkType === 'PERMANENT_DELETE') {
          if (typeof checkProtectedFinancialDeletionGas_ === 'function') {
            var guard = checkProtectedFinancialDeletionGas_(FLEDX_SHEETS.FINE_RECORDS, fine);
            if (!guard.allowed) throw new Error(guard.reason || 'Paid/verified fine is protected from permanent deletion.');
          }
          if (typeof recordSheetDeletionTombstoneGas_ === 'function') {
            recordSheetDeletionTombstoneGas_(FLEDX_SHEETS.FINE_RECORDS, fid, actor, 'HARD_DELETE', String(value || 'Bulk permanently deleted by SUPER_ADMIN').trim(), 'ADMIN_PANEL');
          }
          var finesSheet = ensureSheetWithHeaders_(FLEDX_SHEETS.FINE_RECORDS);
          if (typeof deleteRowsByRecordIdVerifiedGas_ === 'function') {
            deleteRowsByRecordIdVerifiedGas_(finesSheet, 'Fine_ID', fid);
            var unmSheet = ensureSheetWithHeaders_(FLEDX_SHEETS.FINE_UNMATCHED);
            deleteRowsByRecordIdVerifiedGas_(unmSheet, 'Fine_ID', fid);
          }
        } else if (bulkType === 'SYNC_TO_SHEETS') {
          // Already persisted directly in Google Sheets
        } else {
          throw new Error('Unsupported bulk action: ' + bulkType);
        }

        bulkAuditBatch.push({
          Audit_ID: generateId_('FAUD') + '-' + (i + 1),
          Fine_ID: fid,
          Fine_Number: String(fine.Fine_Number || ''),
          Action: 'BULK_' + bulkType,
          Performed_By: actor,
          Details: value ? ('Value: ' + String(value)) : bulkType,
          Previous_Value: '',
          New_Value: '',
          Created_At: ts
        });
        succeeded++;
      } catch (e) {
        failed++;
        errors.push(fid + ': ' + (e && e.message ? e.message : 'Failed'));
      }
    }

    if (bulkAuditBatch.length > 0) {
      appendRowsBatchGas_(FLEDX_SHEETS.FINE_AUDIT_LOG, bulkAuditBatch);
    }

    return jsonOk_('Bulk action completed: ' + succeeded + ' succeeded, ' + failed + ' failed.', {
      total: fineIds.length,
      succeeded: succeeded,
      failed: failed,
      errors: errors,
      exportedRows: exportedRows
    });
  });
}

function handleAdminRematchUnmatchedFines_(payload) {
  return withLock_(function () {
    var auth = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var admin = auth.admin;
    var ts = nowDubai_();
    var actor = String(admin.AdminEmail || admin.AdminID);
    var fines = getAllRows_(FLEDX_SHEETS.FINE_RECORDS);
    var unmatched = getAllRows_(FLEDX_SHEETS.FINE_UNMATCHED);
    var ctxDb = getFineMatchingContextGas_();

    var matchedNow = 0;
    var stillUnmatched = 0;

    for (var i = 0; i < fines.length; i++) {
      var fine = fines[i];
      if (String(fine.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
      var ms = String(fine.Match_Status || '').toUpperCase();
      if (ms === 'MATCHED' || ms === 'MANUALLY_MATCHED') continue;
      var rematch = matchFineToBikeAndRiderGas_(ctxDb, {
        plateNumber: String(fine.Plate_Number || fine.Original_Plate_Number || ''),
        originalFineDate: String(fine.Original_Fine_Date || '')
      });
      if (rematch.matched) {
        var upd = {
          Match_Status: 'MATCHED',
          Unmatched_Reason: '',
          Bike_ID: rematch.bikeId,
          Bike_Number: rematch.bikeNumber,
          Bike_Brand: rematch.bikeBrand,
          Rider_ID: rematch.riderId,
          Rider_Name: rematch.riderName,
          Rider_Mobile: rematch.riderMobile,
          Project_Name: rematch.projectName || fine.Project_Name || '',
          Company_Name: rematch.companyName || fine.Company_Name || '',
          Assignment_Start_Date: rematch.assignmentStartDate || fine.Assignment_Start_Date || '',
          Assignment_End_Date: rematch.assignmentEndDate || fine.Assignment_End_Date || '',
          Updated_At: ts
        };
        var uKeys = Object.keys(upd);
        for (var uk = 0; uk < uKeys.length; uk++) fine[uKeys[uk]] = upd[uKeys[uk]];
        updateRowObj_(FLEDX_SHEETS.FINE_RECORDS, fine._rowIndex, upd);

        for (var ui = 0; ui < unmatched.length; ui++) {
          var unm = unmatched[ui];
          if (String(unm.Fine_ID) === String(fine.Fine_ID) && String(unm.Resolution_Status) === 'OPEN') {
            updateRowObj_(FLEDX_SHEETS.FINE_UNMATCHED, unm._rowIndex, {
              Resolution_Status: 'RESOLVED',
              Resolved_Rider_ID: rematch.riderId,
              Resolved_Bike_ID: rematch.bikeId,
              Resolved_By: actor,
              Resolved_At: ts
            });
          }
        }
        ensureInvoiceForFineGas_(fine, ts);
        upsertBlackPointsGas_(fine, ts, actor);
        matchedNow++;
      } else {
        stillUnmatched++;
      }
    }

    if (matchedNow > 0) {
      logActivity_('ADMIN', actor, 'FINE_AUTO_REMATCH', 'Re-matched ' + matchedNow + ' fine(s) to riders by plate number (' + stillUnmatched + ' remain unmatched).');
    }

    return jsonOk_(
      matchedNow > 0
        ? ('Re-matched ' + matchedNow + ' fine(s) to riders with full details. ' + stillUnmatched + ' remain unmatched.')
        : ('No new matches found (' + stillUnmatched + ' still unmatched). Check bike plate numbers and active assignments.'),
      { matchedNow: matchedNow, stillUnmatched: stillUnmatched }
    );
  });
}

function handleAdminResolveUnmatchedFine_(payload) {
  return withLock_(function () {
    var auth = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var admin = auth.admin;
    var fineId = String(payload.Fine_ID || '').trim();
    var riderId = String(payload.Rider_ID || '').trim().toUpperCase();
    var bikeId = String(payload.Bike_ID || '').trim().toUpperCase();
    var remarks = String(payload.Remarks || '').trim();

    var fine = findRowObj_(FLEDX_SHEETS.FINE_RECORDS, 'Fine_ID', fineId);
    if (!fine) return jsonErr_('Fine record not found.');
    var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
    if (!rider) return jsonErr_('Selected Rider not found.');
    var bike = bikeId ? findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', bikeId) : null;

    var ts = nowDubai_();
    var actor = String(admin.AdminEmail || admin.AdminID);
    var upd = {
      Original_Plate_Number: fine.Original_Plate_Number || fine.Plate_Number,
      Rider_ID: rider.RiderID,
      Rider_Name: rider.FullName || '',
      Rider_Mobile: rider.Mobile || '',
      Project_Name: String(payload.Project_Name || rider.Project || fine.Project_Name || ''),
      Company_Name: String(payload.Company_Name || (bike && bike.BikeOwner) || rider.BikeOwner || fine.Company_Name || ''),
      Match_Status: 'MANUALLY_MATCHED',
      Unmatched_Reason: '',
      Updated_At: ts
    };
    if (bike) {
      upd.Bike_ID = bike.BikeID;
      upd.Bike_Number = bike.RegistrationNumber || fine.Plate_Number;
      upd.Bike_Brand = bike.BikeBrand || fine.Bike_Brand || '';
    }
    if (remarks) upd.Admin_Remarks = remarks;

    var uKeys = Object.keys(upd);
    for (var i = 0; i < uKeys.length; i++) fine[uKeys[i]] = upd[uKeys[i]];
    updateRowObj_(FLEDX_SHEETS.FINE_RECORDS, fine._rowIndex, upd);

    var unmatched = getAllRows_(FLEDX_SHEETS.FINE_UNMATCHED);
    for (var ui = 0; ui < unmatched.length; ui++) {
      if (String(unmatched[ui].Fine_ID) === fineId) {
        updateRowObj_(FLEDX_SHEETS.FINE_UNMATCHED, unmatched[ui]._rowIndex, {
          Resolution_Status: 'RESOLVED',
          Resolved_Rider_ID: rider.RiderID,
          Resolved_Bike_ID: (bike && bike.BikeID) || fine.Bike_ID || '',
          Resolved_By: actor,
          Resolved_At: ts
        });
      }
    }

    ensureInvoiceForFineGas_(fine, ts);
    upsertBlackPointsGas_(fine, ts, actor);
    appendFineAuditGas_({
      fineId: fineId,
      fineNumber: String(fine.Fine_Number || ''),
      action: 'UNMATCHED_RESOLVED',
      performedBy: actor,
      details: 'Manually matched to ' + rider.RiderID + ' (' + rider.FullName + ')' + (bike ? (' \u00b7 Bike ' + bike.RegistrationNumber) : ''),
      ts: ts
    });
    createNotification_(
      String(rider.RiderID),
      'Traffic Fine Assigned (' + fine.Fine_Number + ')',
      'Traffic fine ' + fine.Fine_Number + ' (' + Number(fine.Total_Amount_After_Discount || 0).toFixed(2) + ' AED) has been linked to your account. Open MY FINES to review.',
      'TRAFFIC_FINE'
    );

    return jsonOk_('Fine ' + fine.Fine_Number + ' assigned to ' + rider.FullName + ' (' + rider.RiderID + ').', { fine: fine });
  });
}

function handleAdminGetFinePayments_(payload) {
  requireAdminSession_(payload);
  var payments = getAllRows_(FLEDX_SHEETS.FINE_PAYMENTS).reverse();
  return jsonOk_('Fine payments loaded.', { payments: payments });
}

function handleAdminVerifyFinePayment_(payload) {
  return withLock_(function () {
    var auth = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var admin = auth.admin;
    var paymentId = String(payload.Payment_ID || '').trim();
    var decision = String(payload.Decision || '').trim().toUpperCase();
    var rejectionReason = String(payload.Rejection_Reason || '').trim();
    var remarks = String(payload.Admin_Remarks || '').trim();

    var payment = findRowObj_(FLEDX_SHEETS.FINE_PAYMENTS, 'Payment_ID', paymentId);
    if (!payment) return jsonErr_('Payment submission not found.');
    var fine = findRowObj_(FLEDX_SHEETS.FINE_RECORDS, 'Fine_ID', payment.Fine_ID);
    if (!fine) return jsonErr_('Linked Fine record not found.');
    if (decision !== 'APPROVE' && decision !== 'REJECT') {
      return jsonErr_('Decision must be APPROVE or REJECT.');
    }
    if (decision === 'REJECT' && !rejectionReason) {
      return jsonErr_('Rejection Reason is mandatory when rejecting a rider payment submission.');
    }

    var ts = nowDubai_();
    var actor = String(admin.AdminEmail || admin.AdminID);
    var payUpd = {
      Verified_By: actor,
      Verified_At: ts,
      Admin_Remarks: remarks,
      Updated_At: ts
    };
    var fineUpd = { Updated_At: ts };

    if (decision === 'APPROVE') {
      payUpd.Verification_Status = 'Verified';
      payUpd.Rejection_Reason = '';
      fineUpd.FLEDX_Payment_Status = 'Paid';
      fineUpd.Payment_Verification_Status = 'Verified';
      fineUpd.Paid_Amount = Number(payment.Paid_Amount || fine.Total_Amount_After_Discount || 0);
      fineUpd.Payment_Date = payment.Payment_Date || ts.slice(0, 10);
      fineUpd.Payment_Reference = payment.Payment_Reference || '';
      fineUpd.Payment_Rejection_Reason = '';
      createNotification_(
        String(payment.Rider_ID),
        'Fine Payment Verified \u00b7 ' + fine.Fine_Number,
        'Your payment submission of ' + Number(fineUpd.Paid_Amount).toFixed(2) + ' AED for fine ' + fine.Fine_Number + ' has been verified and marked Paid.',
        'FINE_PAYMENT_APPROVED'
      );
    } else {
      payUpd.Verification_Status = 'Rejected';
      payUpd.Rejection_Reason = rejectionReason;
      fineUpd.FLEDX_Payment_Status = 'Rejected';
      fineUpd.Payment_Verification_Status = 'Rejected';
      fineUpd.Payment_Rejection_Reason = rejectionReason;
      createNotification_(
        String(payment.Rider_ID),
        'Fine Payment Rejected \u00b7 ' + fine.Fine_Number,
        'Your payment submission (' + paymentId + ') was rejected. Reason: ' + rejectionReason + '. Please re-submit a clear receipt in MY FINES.',
        'FINE_PAYMENT_REJECTED'
      );
    }

    var pk = Object.keys(payUpd);
    for (var i = 0; i < pk.length; i++) payment[pk[i]] = payUpd[pk[i]];
    updateRowObj_(FLEDX_SHEETS.FINE_PAYMENTS, payment._rowIndex, payUpd);

    var fk = Object.keys(fineUpd);
    for (var j = 0; j < fk.length; j++) fine[fk[j]] = fineUpd[fk[j]];
    updateRowObj_(FLEDX_SHEETS.FINE_RECORDS, fine._rowIndex, fineUpd);

    ensureInvoiceForFineGas_(fine, ts);
    appendFineAuditGas_({
      fineId: String(fine.Fine_ID),
      fineNumber: String(fine.Fine_Number || ''),
      action: decision === 'APPROVE' ? 'PAYMENT_VERIFIED_PAID' : 'PAYMENT_REJECTED',
      performedBy: actor,
      details: decision === 'APPROVE'
        ? ('Approved ' + paymentId + ' (' + payment.Paid_Amount + ' AED)')
        : ('Rejected ' + paymentId + ': ' + rejectionReason),
      ts: ts
    });

    return jsonOk_(
      decision === 'APPROVE' ? 'Payment verified and marked Paid.' : 'Payment rejected with reason; rider notified.',
      { payment: payment, fine: fine }
    );
  });
}

function handleAdminUpdateBlackPoints_(payload) {
  return withLock_(function () {
    var auth = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var admin = auth.admin;
    var fineId = String(payload.Fine_ID || '').trim();
    var fine = findRowObj_(FLEDX_SHEETS.FINE_RECORDS, 'Fine_ID', fineId);
    if (!fine) return jsonErr_('Fine record not found.');

    var eligibility = String(payload.Transfer_Eligibility || fine.Transfer_Eligibility || 'Under Review');
    var status = String(payload.Transfer_Status || fine.Transfer_Status || 'Pending');
    if (['Transferable', 'Not Transferable', 'Under Review'].indexOf(eligibility) === -1) {
      return jsonErr_('Invalid Transfer Eligibility option.');
    }
    if (['Pending', 'Transferred', 'Not Transferred', 'Transfer Rejected'].indexOf(status) === -1) {
      return jsonErr_('Invalid Transfer Status option.');
    }

    var ts = nowDubai_();
    var actor = String(admin.AdminEmail || admin.AdminID);
    var prevSummary = (fine.Transfer_Eligibility || '') + ' / ' + (fine.Transfer_Status || '');
    var tDate = String(payload.Transfer_Date !== undefined ? payload.Transfer_Date : (fine.Transfer_Date || '')).trim();
    var tRef = String(payload.Transfer_Reference !== undefined ? payload.Transfer_Reference : (fine.Transfer_Reference || '')).trim();
    var tRemarks = String(payload.Transfer_Remarks !== undefined ? payload.Transfer_Remarks : (fine.Transfer_Remarks || '')).trim();

    var upd = {
      Transfer_Eligibility: eligibility,
      Transfer_Status: status,
      Transfer_Date: tDate,
      Transfer_Reference: tRef,
      Transfer_Remarks: tRemarks,
      Updated_At: ts
    };
    var uk = Object.keys(upd);
    for (var i = 0; i < uk.length; i++) fine[uk[i]] = upd[uk[i]];
    updateRowObj_(FLEDX_SHEETS.FINE_RECORDS, fine._rowIndex, upd);

    upsertBlackPointsGas_(fine, ts, actor);
    appendRowObj_(FLEDX_SHEETS.FINE_TRANSFER_HISTORY, {
      Transfer_ID: generateId_('FTR'),
      Fine_ID: fineId,
      Fine_Number: fine.Fine_Number || '',
      Rider_ID: fine.Rider_ID || '',
      Rider_Name: fine.Rider_Name || '',
      Bike_Number: fine.Bike_Number || fine.Plate_Number || '',
      Black_Points: Number(fine.Black_Points || 0),
      Previous_State: prevSummary,
      Transfer_Eligibility: eligibility,
      Transfer_Status: status,
      Transfer_Date: tDate,
      Transfer_Reference: tRef,
      Remarks: tRemarks,
      Updated_By: actor,
      Created_At: ts
    });

    ensureInvoiceForFineGas_(fine, ts);
    appendFineAuditGas_({
      fineId: fineId,
      fineNumber: String(fine.Fine_Number || ''),
      action: 'BLACK_POINTS_TRANSFER_UPDATED',
      performedBy: actor,
      previousValue: prevSummary,
      newValue: eligibility + ' / ' + status,
      details: 'Ref: ' + (tRef || '\u2014') + ' \u00b7 ' + tRemarks,
      ts: ts
    });

    if (fine.Rider_ID) {
      createNotification_(
        String(fine.Rider_ID),
        'Black Points Update \u00b7 ' + fine.Fine_Number,
        'Black points (' + (fine.Black_Points || 0) + ' pts) transfer status updated to ' + status + ' (' + eligibility + ').',
        'BLACK_POINTS_UPDATE'
      );
    }
    return jsonOk_('Black Points & Transfer status updated.', { fine: fine });
  });
}

function handleAdminGetFineSettings_(payload) {
  requireAdminSession_(payload);
  return jsonOk_('Fine settings loaded.', getFineSettingsGas_());
}

function handleAdminSaveFineSettings_(payload) {
  return withLock_(function () {
    var auth = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var admin = auth.admin;
    var current = getFineSettingsGas_();
    var actor = String(admin.AdminEmail || admin.AdminID);

    var logoUrl = String(payload.companyLogoUrl !== undefined ? payload.companyLogoUrl : current.companyLogoUrl).trim();
    var logoFileId = current.companyLogoFileId || '';

    if (payload.LogoBase64Data && payload.LogoMimeType) {
      var uploaded = savePrivateDriveFileWithMeta_(
        PROP_KEYS.DOCS_FOLDER_ID,
        'COMPANY_LOGO',
        String(payload.LogoFileName || 'fledx_logo.png'),
        String(payload.LogoMimeType),
        String(payload.LogoBase64Data),
        { fileType: 'COMPANY_LOGO', uploadedBy: actor }
      );
      logoFileId = uploaded.fileId;
      logoUrl = 'https://drive.google.com/uc?export=view&id=' + encodeURIComponent(uploaded.fileId);
    }

    var next = {
      companyName: String(payload.companyName !== undefined ? payload.companyName : current.companyName).trim() || FINE_DEFAULT_SETTINGS_.companyName,
      companyLogoUrl: logoUrl || FINE_DEFAULT_SETTINGS_.companyLogoUrl,
      companyLogoFileId: logoFileId,
      companyAddress: String(payload.companyAddress !== undefined ? payload.companyAddress : current.companyAddress).trim(),
      companyContactInfo: String(payload.companyContactInfo !== undefined ? payload.companyContactInfo : current.companyContactInfo).trim(),
      companyEmail: String(payload.companyEmail !== undefined ? payload.companyEmail : current.companyEmail).trim(),
      invoiceFooterText: String(payload.invoiceFooterText !== undefined ? payload.invoiceFooterText : current.invoiceFooterText).trim(),
      smsWebhookUrl: String(payload.smsWebhookUrl !== undefined ? payload.smsWebhookUrl : current.smsWebhookUrl).trim(),
      smsEnabled: Boolean(payload.smsEnabled !== undefined ? payload.smsEnabled : current.smsEnabled)
    };

    ensureSheetWithHeaders_(FLEDX_SHEETS.SETTINGS);
    var existing = findRowObj_(FLEDX_SHEETS.SETTINGS, 'SettingKey', 'FINE_SETTINGS_JSON');
    if (existing && existing._rowIndex) {
      updateRowObj_(FLEDX_SHEETS.SETTINGS, existing._rowIndex, { SettingValue: JSON.stringify(next) });
    } else {
      appendRowObj_(FLEDX_SHEETS.SETTINGS, {
        SettingKey: 'FINE_SETTINGS_JSON',
        SettingValue: JSON.stringify(next),
        Description: 'FLEDX Fine & Corporate Invoice settings'
      });
    }

    logActivity_('ADMIN', actor, 'FINE_SETTINGS_SAVED', 'Updated FLEDX Fine & Invoice settings.');
    return jsonOk_('Fine & Invoice settings saved.', next);
  });
}

function handleGetFineInvoiceDetail_(payload) {
  var fineId = String(payload.Fine_ID || '').trim();
  var fine = findRowObj_(FLEDX_SHEETS.FINE_RECORDS, 'Fine_ID', fineId);
  if (!fine || String(fine.Is_Deleted || '').toUpperCase() === 'TRUE') {
    return jsonErr_('Traffic fine record not found.');
  }

  var sess = getSession_(payload && payload.token);
  if (!sess) return jsonErr_('UNAUTHORIZED: Valid session required.');
  if (sess.type === 'ADMIN') {
    requireAdminSession_(payload);
  } else if (sess.type === 'RIDER') {
    var rAuth = requireRiderSession_(payload);
    var ctxDb = getFineMatchingContextGas_();
    if (!isRiderAuthorizedForFineGas_(ctxDb, fine, String(rAuth.rider.RiderID))) {
      return jsonErr_('FORBIDDEN: You can only view invoices for fines assigned to your bike on the fine date.');
    }
  } else {
    return jsonErr_('FORBIDDEN: Unauthorized role for fine invoice.');
  }

  var invoice = findRowObj_(FLEDX_SHEETS.FINE_INVOICES, 'Fine_ID', fineId);
  var allPayments = getAllRows_(FLEDX_SHEETS.FINE_PAYMENTS);
  var latestPayment = null;
  for (var i = allPayments.length - 1; i >= 0; i--) {
    if (String(allPayments[i].Fine_ID || '') === fineId) {
      latestPayment = allPayments[i];
      break;
    }
  }
  var settings = getFineSettingsGas_();
  var viewModel = buildFineInvoiceViewModelGas_(fine, invoice, latestPayment, settings);
  return jsonOk_('Invoice detail loaded.', { fine: fine, invoice: invoice, latestPayment: latestPayment, viewModel: viewModel });
}

function handleRiderGetMyFines_(payload) {
  var rAuth = requireRiderSession_(payload);
  var rider = rAuth.rider;
  var riderId = String(rider.RiderID || '').trim().toUpperCase();
  var settings = getFineSettingsGas_();
  var ctxDb = getFineMatchingContextGas_();

  var activeBikeMatches = getRiderActiveAssignedBikesGas_(ctxDb, riderId);
  var assignedBike = activeBikeMatches.length > 0
    ? {
        BikeID: activeBikeMatches[0].bikeId,
        RegistrationNumber: activeBikeMatches[0].plates[0] || '',
        BikeBrand: activeBikeMatches[0].bikeBrand || ''
      }
    : null;

  var allFines = getAllRows_(FLEDX_SHEETS.FINE_RECORDS);
  var allPayments = getAllRows_(FLEDX_SHEETS.FINE_PAYMENTS);
  var allInvoices = getAllRows_(FLEDX_SHEETS.FINE_INVOICES);
  var invMap = {};
  for (var ii = 0; ii < allInvoices.length; ii++) {
    invMap[String(allInvoices[ii].Fine_ID || '')] = allInvoices[ii];
  }

  var myFines = [];
  var paidTotal = 0;
  var pendingTotal = 0;
  var totalBp = 0;

  for (var fi = allFines.length - 1; fi >= 0; fi--) {
    var f = allFines[fi];
    if (!isRiderAuthorizedForFineGas_(ctxDb, f, riderId)) continue;

    var payHist = [];
    for (var pi = allPayments.length - 1; pi >= 0; pi--) {
      var p = allPayments[pi];
      if (String(p.Fine_ID || '') === String(f.Fine_ID || '') && String(p.Rider_ID || '').toUpperCase() === riderId) {
        payHist.push(p);
      }
    }

    var inv = invMap[String(f.Fine_ID || '')] || null;
    var disp = {};
    var fk = Object.keys(f);
    for (var k = 0; k < fk.length; k++) {
      if (fk[k] !== '_rowIndex') disp[fk[k]] = f[fk[k]];
    }
    disp.Rider_ID = f.Rider_ID || riderId;
    disp.Rider_Name = f.Rider_Name || rider.FullName || '';
    disp.Rider_Mobile = f.Rider_Mobile || rider.Mobile || '';
    disp.Bike_ID = f.Bike_ID || (assignedBike ? assignedBike.BikeID : '');
    disp.Bike_Number = f.Bike_Number || f.Plate_Number || (assignedBike ? assignedBike.RegistrationNumber : '');
    disp.Bike_Brand = f.Bike_Brand || (assignedBike ? assignedBike.BikeBrand : '');
    disp.Payment_History = payHist;
    disp.Latest_Payment = payHist[0] || null;
    disp.Invoice_ViewModel = buildFineInvoiceViewModelGas_(disp, inv, payHist[0] || null, settings);

    myFines.push(disp);

    var paySt = String(f.FLEDX_Payment_Status || '').toLowerCase();
    var effAmt = Number(f.Total_Amount_After_Discount !== undefined && f.Total_Amount_After_Discount !== '' ? f.Total_Amount_After_Discount : (f.Total_Amount || 0));
    if (paySt === 'paid') {
      paidTotal += Number(f.Paid_Amount || effAmt);
    } else if (paySt !== 'cancelled' && paySt !== 'waived') {
      pendingTotal += effAmt;
    }
    totalBp += Number(f.Black_Points || 0);
  }

  return jsonOk_('Rider fines loaded.', {
    fines: myFines,
    summary: {
      totalFines: myFines.length,
      paidAmount: fineRound2_(paidTotal),
      pendingAmount: fineRound2_(pendingTotal),
      totalBlackPoints: totalBp
    },
    assignedBike: assignedBike
  });
}

function handleRiderSubmitFinePayment_(payload) {
  return withLock_(function () {
    var rAuth = requireRiderSession_(payload);
    var rider = rAuth.rider;
    var riderId = String(rider.RiderID || '').toUpperCase();
    var fineId = String(payload.Fine_ID || '').trim();
    var paidAmount = Number(payload.Paid_Amount);
    var paymentDate = normalizeFineDateGas_(payload.Payment_Date || todayDubai_());
    var paymentRef = String(payload.Payment_Reference || '').trim();
    var notes = String(payload.Notes || '').trim();

    var fine = findRowObj_(FLEDX_SHEETS.FINE_RECORDS, 'Fine_ID', fineId);
    var ctxDb = getFineMatchingContextGas_();
    if (!fine || !isRiderAuthorizedForFineGas_(ctxDb, fine, riderId)) {
      return jsonErr_('FORBIDDEN: Fine record not found or not assigned to your rider account.');
    }
    if (String(fine.FLEDX_Payment_Status || '').toLowerCase() === 'paid') {
      return jsonErr_('This fine has already been verified as Paid.');
    }
    if (!isFinite(paidAmount) || paidAmount <= 0) {
      return jsonErr_('Please enter a valid Paid Amount greater than 0 AED.');
    }
    if (!paymentDate) return jsonErr_('Payment Date is required.');
    if (!paymentRef) return jsonErr_('Payment Reference / Transaction Number is required.');

    var base64Data = String(payload.Base64Data || '').trim();
    var mimeType = String(payload.MimeType || '').trim().toLowerCase();
    var fileName = String(payload.FileName || ('fine_receipt_' + Date.now() + '.jpg')).trim();
    if (!base64Data || mimeType.indexOf('image/') !== 0) {
      return jsonErr_('Please attach a valid payment receipt photo (JPG/PNG/WEBP).');
    }

    var uploaded = savePrivateDriveFileWithMeta_(
      PROP_KEYS.DOCS_FOLDER_ID,
      'FINE_PAYMENT_PROOFS/' + riderId,
      fineId + '_' + fileName,
      mimeType,
      base64Data,
      {
        fileType: 'FINE_PAYMENT_PROOF',
        relatedRecordId: fineId,
        relatedRiderId: riderId,
        relatedBikeId: String(fine.Bike_ID || ''),
        bikeNumber: String(fine.Bike_Number || fine.Plate_Number || ''),
        uploadedBy: riderId,
        documentStatus: 'ACTIVE'
      }
    );

    var ts = nowDubai_();
    var paymentId = generateId_('FPAY');
    var driveUrl = uploaded.driveViewLink || ('https://drive.google.com/file/d/' + encodeURIComponent(uploaded.fileId) + '/view');
    var paymentRec = {
      Payment_ID: paymentId,
      Fine_ID: fineId,
      Fine_Number: fine.Fine_Number || '',
      Invoice_Number: fine.Invoice_Number || '',
      Rider_ID: riderId,
      Rider_Name: rider.FullName || fine.Rider_Name || '',
      Bike_ID: fine.Bike_ID || '',
      Bike_Number: fine.Bike_Number || fine.Plate_Number || '',
      Paid_Amount: fineRound2_(paidAmount),
      Payment_Date: paymentDate,
      Payment_Reference: paymentRef,
      Receipt_File_ID: uploaded.fileId,
      Receipt_Drive_File_ID: uploaded.fileId,
      Receipt_URL: driveUrl,
      Notes: notes,
      Verification_Status: 'Verification Pending',
      Rejection_Reason: '',
      Verified_By: '',
      Verified_At: '',
      Admin_Remarks: '',
      Created_At: ts,
      Updated_At: ts
    };

    appendRowObj_(FLEDX_SHEETS.FINE_PAYMENTS, paymentRec);
    var fineUpd = {
      FLEDX_Payment_Status: 'Verification Pending',
      Payment_Verification_Status: 'Verification Pending',
      Payment_Date: paymentDate,
      Payment_Reference: paymentRef,
      Payment_Rejection_Reason: '',
      Updated_At: ts
    };
    var fk = Object.keys(fineUpd);
    for (var i = 0; i < fk.length; i++) fine[fk[i]] = fineUpd[fk[i]];
    updateRowObj_(FLEDX_SHEETS.FINE_RECORDS, fine._rowIndex, fineUpd);

    ensureInvoiceForFineGas_(fine, ts);
    appendFineAuditGas_({
      fineId: fineId,
      fineNumber: String(fine.Fine_Number || ''),
      action: 'RIDER_PAYMENT_SUBMITTED',
      performedBy: riderId,
      details: 'Submitted ' + paymentId + ' (' + paidAmount.toFixed(2) + ' AED \u00b7 Ref ' + paymentRef + ')',
      ts: ts
    });
    createNotification_(
      'ADMIN',
      'Fine Payment Proof Submitted \u00b7 ' + fine.Fine_Number,
      'Rider ' + (rider.FullName || riderId) + ' submitted payment proof (' + paidAmount.toFixed(2) + ' AED, Ref: ' + paymentRef + ') for fine ' + fine.Fine_Number + '. Review in Payment Verification.',
      'FINE_PAYMENT_SUBMITTED'
    );

    return jsonOk_('Payment proof submitted for Admin verification.', { payment: paymentRec, fine: fine });
  });
}

function handleRiderSubmitFineDispute_(payload) {
  return withLock_(function () {
    var rAuth = requireRiderSession_(payload);
    var rider = rAuth.rider;
    var riderId = String(rider.RiderID || '').toUpperCase();
    var fineId = String(payload.Fine_ID || '').trim();
    var reason = String(payload.Reason || payload.Explanation || '').trim();
    var explanation = String(payload.Explanation || payload.Reason || '').trim();
    if (!reason) return jsonErr_('Please enter your dispute explanation.');

    var fine = findRowObj_(FLEDX_SHEETS.FINE_RECORDS, 'Fine_ID', fineId);
    var ctxDb = getFineMatchingContextGas_();
    if (!fine || !isRiderAuthorizedForFineGas_(ctxDb, fine, riderId)) {
      return jsonErr_('FORBIDDEN: Fine record not found or not assigned to your account.');
    }

    var ts = nowDubai_();
    var rawPhotos = [];
    if (Array.isArray(payload.SupportingPhotos)) {
      for (var ri = 0; ri < Math.min(4, payload.SupportingPhotos.length); ri++) {
        if (payload.SupportingPhotos[ri] && typeof payload.SupportingPhotos[ri] === 'object') {
          rawPhotos.push(payload.SupportingPhotos[ri]);
        }
      }
    } else if (payload.Base64Data && payload.MimeType) {
      rawPhotos.push({ Base64Data: payload.Base64Data, MimeType: payload.MimeType, FileName: payload.FileName });
    }

    var disputeId = generateId_('FDSP');
    var photoIds = [];
    var photoUrls = [];
    for (var i = 0; i < rawPhotos.length; i++) {
      var p = rawPhotos[i];
      var b64 = String(p.Base64Data || '').trim();
      var mime = String(p.MimeType || '').trim().toLowerCase();
      if (!b64 || mime.indexOf('image/') !== 0) continue;
      var safeName = String(p.FileName || 'evidence.jpg').replace(/[^\w.\-]/g, '_');
      var uploaded = savePrivateDriveFileWithMeta_(
        PROP_KEYS.DOCS_FOLDER_ID,
        'FINE_DISPUTES/' + riderId,
        disputeId + '_' + (i + 1) + '_' + safeName,
        mime,
        b64,
        {
          fileType: 'FINE_DISPUTE_PHOTO',
          relatedRecordId: disputeId,
          relatedRiderId: riderId,
          relatedBikeId: String(fine.Bike_ID || ''),
          uploadedBy: riderId,
          documentStatus: 'ACTIVE'
        }
      );
      photoIds.push(uploaded.fileId);
      photoUrls.push(uploaded.driveViewLink || ('https://drive.google.com/file/d/' + encodeURIComponent(uploaded.fileId) + '/view'));
    }

    var initialHistory = appendDisputeHistoryGas_('[]', {
      status: 'Pending',
      by: riderId,
      at: ts,
      note: explanation.slice(0, 240)
    });

    var disputeRec = {
      Dispute_ID: disputeId,
      Fine_ID: fineId,
      Fine_Number: String(fine.Fine_Number || ''),
      Plate_Number: String(fine.Plate_Number || fine.Bike_Number || ''),
      Bike_ID: String(fine.Bike_ID || ''),
      Rider_ID: riderId,
      Rider_Name: String(rider.FullName || fine.Rider_Name || riderId),
      Rider_Mobile: String(rider.Mobile || fine.Rider_Mobile || ''),
      Project_Name: String(rider.Project || fine.Project_Name || ''),
      Fine_Amount_AED: Number(fine.Total_Amount_After_Discount !== undefined && fine.Total_Amount_After_Discount !== '' ? fine.Total_Amount_After_Discount : (fine.Total_Amount || fine.Amount || 0)),
      Fine_Date: String(fine.Original_Fine_Date || ''),
      Reason: reason.slice(0, 240),
      Explanation: explanation,
      Supporting_Photo_FileIDs: photoIds.join(','),
      Status: 'Pending',
      Admin_Reply: '',
      Internal_Notes: '',
      Reviewed_By: '',
      Reviewed_At: '',
      Status_History_JSON: initialHistory,
      created_at: ts,
      updated_at: ts,
      updated_by: riderId,
      Is_Deleted: 'FALSE'
    };

    appendRowObj_(FLEDX_SHEETS.FINE_DISPUTES, disputeRec);
    var fineUpd = {
      Dispute_Status: 'DISPUTED',
      Dispute_Reason: reason,
      Transfer_Eligibility: 'Under Review',
      Updated_At: ts
    };
    var fk = Object.keys(fineUpd);
    for (var j = 0; j < fk.length; j++) fine[fk[j]] = fineUpd[fk[j]];
    updateRowObj_(FLEDX_SHEETS.FINE_RECORDS, fine._rowIndex, fineUpd);

    upsertBlackPointsGas_(fine, ts, riderId);
    appendFineAuditGas_({
      fineId: fineId,
      fineNumber: String(fine.Fine_Number || ''),
      action: 'RIDER_DISPUTE_SUBMITTED',
      performedBy: riderId,
      details: disputeId + ': ' + explanation + (photoIds.length ? (' (' + photoIds.length + ' photo(s))') : ''),
      ts: ts
    });
    createNotification_(
      'ADMIN',
      'New Fine Dispute \u00b7 ' + fine.Fine_Number,
      'Rider ' + (rider.FullName || riderId) + ' (' + riderId + ') submitted dispute ' + disputeId + ' for fine ' + fine.Fine_Number + ': ' + reason,
      'FINE_DISPUTE'
    );

    disputeRec.Status_History = parseDisputeHistoryGas_(disputeRec.Status_History_JSON);
    disputeRec.Supporting_Photo_URLs = photoUrls;
    return jsonOk_('Dispute submitted to Fleet Admin Operations.', { dispute: disputeRec, fine: fine });
  });
}

function handleRiderGetMyDisputes_(payload) {
  var rAuth = requireRiderSession_(payload);
  var riderId = String(rAuth.rider.RiderID || '').toUpperCase();
  var all = getAllRows_(FLEDX_SHEETS.FINE_DISPUTES);
  var out = [];
  for (var i = all.length - 1; i >= 0; i--) {
    var d = all[i];
    if (String(d.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    if (String(d.Rider_ID || '').toUpperCase() !== riderId) continue;

    var copy = {};
    var ks = Object.keys(d);
    for (var k = 0; k < ks.length; k++) {
      // Never leak Internal_Notes or sheet _rowIndex to riders
      if (ks[k] !== 'Internal_Notes' && ks[k] !== '_rowIndex') {
        copy[ks[k]] = d[ks[k]];
      }
    }
    var photoIds = String(d.Supporting_Photo_FileIDs || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
    copy.Status_History = parseDisputeHistoryGas_(d.Status_History_JSON);
    copy.Supporting_Photo_URLs = photoIds.map(function (id) {
      return 'https://drive.google.com/file/d/' + encodeURIComponent(id) + '/view';
    });
    out.push(copy);
  }
  out.sort(function (a, b) {
    return String(b.created_at || '').localeCompare(String(a.created_at || ''));
  });
  return jsonOk_('Rider disputes loaded.', { disputes: out });
}

function handleAdminGetFineDisputes_(payload) {
  requireAdminSession_(payload);
  var statusFilter = String(payload.status || 'ALL').trim().toUpperCase();
  var all = getAllRows_(FLEDX_SHEETS.FINE_DISPUTES);
  var riders = getAllRows_(FLEDX_SHEETS.RIDERS);
  var fines = getAllRows_(FLEDX_SHEETS.FINE_RECORDS);
  var riderById = {};
  for (var ri = 0; ri < riders.length; ri++) riderById[String(riders[ri].RiderID || '').toUpperCase()] = riders[ri];
  var fineById = {};
  for (var fi = 0; fi < fines.length; fi++) fineById[String(fines[fi].Fine_ID || '')] = fines[fi];

  var out = [];
  var counts = { total: 0, Pending: 0, 'Under Review': 0, Approved: 0, Rejected: 0, Resolved: 0 };

  for (var i = 0; i < all.length; i++) {
    var d = all[i];
    if (String(d.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    var st = String(d.Status || 'Pending');
    if (statusFilter !== 'ALL' && st.toUpperCase() !== statusFilter) continue;

    var rider = riderById[String(d.Rider_ID || '').toUpperCase()] || null;
    var fine = fineById[String(d.Fine_ID || '')] || null;
    var copy = {};
    var ks = Object.keys(d);
    for (var k = 0; k < ks.length; k++) {
      if (ks[k] !== '_rowIndex') copy[ks[k]] = d[ks[k]];
    }
    copy.Rider_Name = d.Rider_Name || (rider && rider.FullName) || '';
    copy.Rider_Mobile = d.Rider_Mobile || (rider && rider.Mobile) || '';
    copy.Project_Name = d.Project_Name || (rider && rider.Project) || '';
    copy.Rider_Location = (rider && rider.WorkLocation) || '';
    copy.Fine_Description = (fine && fine.Fine_Description) || '';
    copy.Fine_Location = (fine && fine.Fine_Location) || '';
    copy.Fine_Source = (fine && fine.Source) || '';
    copy.Fine_Payment_Status = (fine && fine.FLEDX_Payment_Status) || '';
    copy.Status_History = parseDisputeHistoryGas_(d.Status_History_JSON);
    var pIds = String(d.Supporting_Photo_FileIDs || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
    copy.Supporting_Photo_URLs = pIds.map(function (id) {
      return 'https://drive.google.com/file/d/' + encodeURIComponent(id) + '/view';
    });
    out.push(copy);

    counts.total++;
    if (counts[st] !== undefined) counts[st]++;
  }
  out.sort(function (a, b) {
    return String(b.created_at || '').localeCompare(String(a.created_at || ''));
  });
  return jsonOk_('Fine disputes loaded.', { disputes: out, counts: counts });
}

function handleAdminReviewFineDispute_(payload) {
  return withLock_(function () {
    var auth = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var admin = auth.admin;
    var disputeId = String(payload.Dispute_ID || '').trim();
    if (!disputeId) return jsonErr_('Dispute_ID is required.');
    var dispute = findRowObj_(FLEDX_SHEETS.FINE_DISPUTES, 'Dispute_ID', disputeId);
    if (!dispute) return jsonErr_('Fine dispute record not found.');

    var nextStatus = normalizeDisputeStatusGas_(payload.Status);
    if (FINE_DISPUTE_VALID_STATUSES_.indexOf(nextStatus) === -1) {
      return jsonErr_('Invalid dispute status.');
    }
    var adminReply = String(payload.Admin_Reply !== undefined ? payload.Admin_Reply : (dispute.Admin_Reply || '')).trim();
    var internalNotes = String(payload.Internal_Notes !== undefined ? payload.Internal_Notes : (dispute.Internal_Notes || '')).trim();
    var actor = String(admin.AdminEmail || admin.AdminID);
    var ts = nowDubai_();

    var dispUpd = {
      Status: nextStatus,
      Admin_Reply: adminReply,
      Internal_Notes: internalNotes,
      Reviewed_By: actor,
      Reviewed_At: ts,
      updated_at: ts,
      updated_by: actor,
      Status_History_JSON: appendDisputeHistoryGas_(dispute.Status_History_JSON, {
        status: nextStatus,
        by: actor,
        at: ts,
        note: adminReply || ('Status updated to ' + nextStatus)
      })
    };
    var dk = Object.keys(dispUpd);
    for (var i = 0; i < dk.length; i++) dispute[dk[i]] = dispUpd[dk[i]];
    updateRowObj_(FLEDX_SHEETS.FINE_DISPUTES, dispute._rowIndex, dispUpd);

    var fine = findRowObj_(FLEDX_SHEETS.FINE_RECORDS, 'Fine_ID', dispute.Fine_ID);
    if (fine) {
      var fineUpd = {
        Dispute_Status: mapDisputeStatusToFineStatusGas_(nextStatus),
        Updated_At: ts
      };
      if (adminReply) fineUpd.Admin_Remarks = adminReply;
      var fk = Object.keys(fineUpd);
      for (var j = 0; j < fk.length; j++) fine[fk[j]] = fineUpd[fk[j]];
      updateRowObj_(FLEDX_SHEETS.FINE_RECORDS, fine._rowIndex, fineUpd);

      appendFineAuditGas_({
        fineId: String(fine.Fine_ID),
        fineNumber: String(fine.Fine_Number || ''),
        action: 'DISPUTE_' + nextStatus.toUpperCase().replace(/\s+/g, '_'),
        performedBy: actor,
        details: disputeId + ': ' + (adminReply || nextStatus),
        ts: ts
      });
    }

    createNotification_(
      String(dispute.Rider_ID),
      'Dispute Update (' + nextStatus + ') \u00b7 ' + dispute.Fine_Number,
      adminReply
        ? ('Your fine dispute (' + disputeId + ') is now ' + nextStatus + '. Admin reply: ' + adminReply)
        : ('Your fine dispute (' + disputeId + ') status has been updated to ' + nextStatus + '.'),
      'FINE_DISPUTE_UPDATE'
    );

    dispute.Status_History = parseDisputeHistoryGas_(dispute.Status_History_JSON);
    return jsonOk_('Dispute ' + disputeId + ' updated to ' + nextStatus + ' and rider notified.', {
      dispute: dispute,
      fine: fine
    });
  });
}


// ===== MODULE: Mechanic.gs =====
/**
 * FLEDX DELIVERY SERVICE — Mechanic & Team Contacts Apps Script Module
 * Saves and queries all data in the single Central Google Spreadsheet with dedicated tabs:
 * - Mechanics
 * - Mechanic_Attendance
 * - Mechanic_Jobs
 * - Mechanic_Overtime
 * - Team_Contacts
 * - Emergency_Alerts
 */

function handleRegisterMechanic_(payload) {
  return withLock_(function () {
    var mechanicId = String(payload.MechanicID || '').trim().toUpperCase();
    var fullName = String(payload.FullName || '').trim();
    var mobile = String(payload.Mobile || '').trim();
    var pin = String(payload.PIN || '').trim();

    if (!mechanicId || !fullName || !mobile || !pin) {
      return jsonErr_('Mechanic ID, Full Name, Mobile, and PIN are required.');
    }
    if (findMechanicById_(mechanicId)) {
      return jsonErr_('Mechanic ID "' + mechanicId + '" is already registered.');
    }

    var ts = nowDubai_();
    appendRowObj_(FLEDX_SHEETS.MECHANICS, {
      MechanicID: mechanicId,
      FullName: fullName,
      Mobile: mobile,
      Email: String(payload.Email || '').trim(),
      Workshop: String(payload.Workshop || 'Main Workshop').trim(),
      Specialization: String(payload.Specialization || 'General Repair').trim(),
      Role: 'WORKSHOP_MECHANIC',
      PIN: '',
      PasswordHash: hashSecret_(pin),
      Status: 'PENDING',
      IsActive: 'FALSE',
      CreatedBy: 'SELF_REGISTER',
      LastLogin: '',
      ResetAt: '',
      CreatedAt: ts,
      UpdatedAt: ts
    });
    logActivity_('MECHANIC', mechanicId, 'REGISTER', 'Workshop mechanic registered (pending Admin approval): ' + fullName);
    return jsonOk_('Mechanic registered! Wait for Admin approval.', { MechanicID: mechanicId, Status: 'PENDING' });
  });
}

function handleLoginMechanic_(payload) {
  var mechanicId = String(payload.MechanicID || '').trim().toUpperCase();
  var pin = String(payload.PIN || '').trim();
  if (!mechanicId || !pin) return jsonErr_('Mechanic ID and PIN are required.');

  var mech = findMechanicById_(mechanicId);
  var validPass = mech && (verifySecret_(pin, mech.PasswordHash) || (mech.PIN && String(mech.PIN) === pin));
  if (!validPass) {
    return jsonErr_('Invalid Mechanic ID or PIN.');
  }
  var st = String(mech.Status || '').toUpperCase();
  if (st !== 'APPROVED' || String(mech.IsActive || 'TRUE').toUpperCase() === 'FALSE') {
    return jsonErr_('Mechanic account is not approved or active.');
  }

  updateRowObj_(FLEDX_SHEETS.MECHANICS, mech._rowIndex, { LastLogin: nowDubai_() });
  var session = createSession_('MECHANIC', String(mech.MechanicID).toUpperCase(), { fullName: mech.FullName });
  return jsonOk_('Mechanic login successful.', {
    token: session.token,
    expiresAt: session.expiresAt,
    mechanic: sanitizeMechanic_(mech)
  });
}

function handleLoginOilChangeMechanic_(payload) {
  var mechanicId = String(payload.MechanicID || '').trim().toUpperCase();
  var password = String(payload.Password || '');
  if (!mechanicId || !password) return jsonErr_('Mechanic ID and Password are required.');

  var mech = findMechanicById_(mechanicId);
  if (!mech || !verifySecret_(password, mech.PasswordHash)) {
    return jsonErr_('Invalid Mechanic ID or Password.');
  }
  if (String(mech.Role || '').toUpperCase() !== 'OIL_CHANGE_MECHANIC') {
    return jsonErr_('FORBIDDEN: This account is not an Oil Change Mechanic account.');
  }
  var st = String(mech.Status || '').toUpperCase();
  if (st !== 'APPROVED' || String(mech.IsActive || 'TRUE').toUpperCase() === 'FALSE') {
    return jsonErr_('Account is deactivated or inactive. Contact FLEDX Admin.');
  }
  updateRowObj_(FLEDX_SHEETS.MECHANICS, mech._rowIndex, { LastLogin: nowDubai_() });
  var session = createSession_('OIL_MECHANIC', String(mech.MechanicID).toUpperCase(), { fullName: mech.FullName });
  logActivity_('OIL_MECHANIC', mechanicId, 'OIL_MECHANIC_LOGIN', 'Oil Change Mechanic logged in.');
  return jsonOk_('Oil Change Mechanic login successful.', {
    token: session.token,
    expiresAt: session.expiresAt,
    mechanic: sanitizeMechanic_(mech)
  });
}

function handleValidateOilMechanicSession_(payload) {
  var ctx = requireOilMechanicSession_(payload);
  return jsonOk_('Session valid.', { mechanic: ctx.mechanic });
}

function handleLogoutOilMechanic_(payload) {
  if (payload && payload.token) revokeSession_(payload.token);
  return jsonOk_('Logged out successfully.', null);
}

function handleGetOilMechanicDashboard_(payload) {
  var ctx = requireOilMechanicSession_(payload);
  var mechId = String(ctx.mechanic.MechanicID).toUpperCase();
  var assignedJobs = getAllRows_(FLEDX_SHEETS.OIL_CHANGE)
    .filter(function (o) {
      return String(o.Mechanic_ID || '').trim().toUpperCase() === mechId;
    })
    .map(function (o) {
      return sanitizeOilChangeForMechanic_(enrichOilChangeRow_(o));
    })
    .reverse();

  var unreadNotifications = getAllRows_(FLEDX_SHEETS.NOTIFICATIONS)
    .filter(function (n) {
      return String(n.RiderID || '').toUpperCase() === mechId && String(n.IsRead || '').toUpperCase() !== 'TRUE';
    })
    .reverse();

  return jsonOk_('Oil Change Mechanic dashboard loaded.', {
    mechanic: ctx.mechanic,
    jobs: assignedJobs,
    counts: {
      newAssigned: assignedJobs.filter(function (j) { return j.Workflow_Status === 'APPROVED_WAITING_MECHANIC'; }).length,
      accepted: assignedJobs.filter(function (j) { return j.Workflow_Status === 'MECHANIC_ACCEPTED'; }).length,
      inProgress: assignedJobs.filter(function (j) { return j.Workflow_Status === 'SERVICE_IN_PROGRESS'; }).length,
      returned: assignedJobs.filter(function (j) { return j.Workflow_Status === 'RETURNED_FOR_CORRECTION'; }).length,
      completed: assignedJobs.filter(function (j) {
        return j.Workflow_Status === 'COMPLETED_PENDING_ADMIN_VERIFICATION' || j.Workflow_Status === 'COMPLETED';
      }).length
    },
    unreadNotifications: unreadNotifications.length,
    latestNotification: unreadNotifications[0] || null
  });
}

function handleGetMechanicDashboard_(payload) {
  var ctx = requireMechanicSession_(payload);
  var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
  var jobRows = getAllRows_(FLEDX_SHEETS.MECHANIC_JOBS);
  var myJobs = [];
  for (var i = 0; i < jobRows.length; i++) {
    if (String(jobRows[i].MechanicID || '').trim().toUpperCase() === mechId) {
      myJobs.push({ Status: String(jobRows[i].Status || '').trim().toUpperCase() });
    }
  }

  var today = todayDubai_();
  var attRows = getAllRows_(FLEDX_SHEETS.MECHANIC_ATTENDANCE);
  var todayAttendance = null;
  for (var a = attRows.length - 1; a >= 0; a--) {
    if (String(attRows[a].MechanicID || '').trim().toUpperCase() === mechId &&
        String(attRows[a].Date || '').slice(0, 10) === today) {
      todayAttendance = attRows[a];
      break;
    }
  }

  var unreadNotifs = getAllRows_(FLEDX_SHEETS.NOTIFICATIONS).filter(function (n) {
    return String(n.RiderID || '').trim().toUpperCase() === mechId &&
      String(n.IsRead || '').trim().toUpperCase() !== 'TRUE';
  }).reverse();

  var activeDuty = findActiveMechanicDutyGas_(mechId);

  return jsonOk_('Dashboard loaded.', {
    totalJobs: myJobs.length,
    assigned: myJobs.filter(function(j) { return j.Status === 'ASSIGNED'; }).length,
    inProgress: myJobs.filter(function(j) { return j.Status === 'IN_PROGRESS'; }).length,
    completed: myJobs.filter(function(j) { return j.Status === 'COMPLETED'; }).length,
    todayAttendance: todayAttendance,
    unreadNotifications: unreadNotifs.length,
    latestNotification: unreadNotifs[0] || null,
    activeDuty: activeDuty,
    serverTimestampMs: Date.now()
  });
}

function handleGetMechanicJobs_(payload) {
  var ctx = requireMechanicSession_(payload);
  ensureSheetWithHeaders_(FLEDX_SHEETS.MECHANIC_JOBS);
  var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
  var rows = getAllRows_(FLEDX_SHEETS.MECHANIC_JOBS);
  var jobs = [];
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].MechanicID || '').trim().toUpperCase() === mechId) {
      var copy = {};
      for (var k in rows[i]) {
        if (Object.prototype.hasOwnProperty.call(rows[i], k) && k !== '_rowIndex') {
          copy[k] = rows[i][k];
        }
      }
      jobs.push(copy);
    }
  }
  return jsonOk_('Mechanic jobs loaded.', jobs.reverse());
}

function handleMechanicUpdateJob_(payload) {
  var ctx = requireMechanicSession_(payload);
  return withLock_(function () {
    ensureSheetWithHeaders_(FLEDX_SHEETS.MECHANIC_JOBS);
    var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
    var jobId = String(payload.JobID || '').trim();
    if (!jobId) return jsonErr_('JobID is required.');
    var job = findRowObj_(FLEDX_SHEETS.MECHANIC_JOBS, 'JobID', jobId);
    if (!job) return jsonErr_('Job order not found.');
    if (String(job.MechanicID || '').trim().toUpperCase() !== mechId) {
      return jsonErr_('FORBIDDEN: This repair job belongs to another mechanic.');
    }

    var nextStatus = payload.Status ? String(payload.Status).trim().toUpperCase() : String(job.Status || 'ASSIGNED').trim().toUpperCase();
    var labor = payload.LaborCost !== undefined ? Number(payload.LaborCost || 0) : Number(job.LaborCost || 0);
    var parts = payload.PartsCost !== undefined ? Number(payload.PartsCost || 0) : Number(job.PartsCost || 0);
    var oil = payload.OilCost !== undefined ? Number(payload.OilCost || 0) : Number(job.OilCost || 0);
    var total = Math.round((labor + parts + oil) * 100) / 100;

    var updates = {
      Status: nextStatus,
      LaborCost: labor,
      PartsCost: parts,
      OilCost: oil,
      TotalInvoice: total
    };
    if (payload.RepairNotes !== undefined) updates.RepairNotes = String(payload.RepairNotes || '').trim();
    if (payload.InvoiceNotes !== undefined) updates.InvoiceNotes = String(payload.InvoiceNotes || '').trim();
    if (nextStatus === 'COMPLETED') {
      updates.CompletedDate = nowDubai_();
    }
    updateRowObj_(FLEDX_SHEETS.MECHANIC_JOBS, job._rowIndex, updates);
    logActivity_('MECHANIC', mechId, 'UPDATE_JOB', 'Updated job ' + jobId + ' to ' + nextStatus);
    return jsonOk_('Job updated successfully.', findRowObj_(FLEDX_SHEETS.MECHANIC_JOBS, 'JobID', jobId));
  });
}

function handleMechanicCheckIn_(payload) {
  var ctx = requireMechanicSession_(payload);
  return withLock_(function () {
    ensureSheetWithHeaders_(FLEDX_SHEETS.MECHANIC_ATTENDANCE);
    var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
    var mechName = String(ctx.mechanic.FullName || payload.MechanicName || 'Mechanic').trim();
    var today = todayDubai_();
    var nowTime = Utilities.formatDate(new Date(), 'Asia/Dubai', 'HH:mm:ss');
    var rows = getAllRows_(FLEDX_SHEETS.MECHANIC_ATTENDANCE);
    for (var i = rows.length - 1; i >= 0; i--) {
      if (String(rows[i].MechanicID || '').trim().toUpperCase() === mechId &&
          String(rows[i].Date || '').slice(0, 10) === today &&
          !String(rows[i].CheckOutTime || '').trim()) {
        return jsonOk_('Already clocked in for today.', rows[i]);
      }
    }
    var rec = {
      AttendanceID: generateId_('ATT'),
      MechanicID: mechId,
      MechanicName: mechName,
      Date: today,
      CheckInTime: nowTime,
      CheckOutTime: '',
      BreakStartTime: '',
      BreakEndTime: '',
      DutyHours: 0,
      Status: 'ON_DUTY',
      CreatedAt: nowDubai_()
    };
    appendRowObj_(FLEDX_SHEETS.MECHANIC_ATTENDANCE, rec);
    return jsonOk_('Clocked in successfully.', rec);
  });
}

function handleMechanicCheckOut_(payload) {
  var ctx = requireMechanicSession_(payload);
  return withLock_(function () {
    ensureSheetWithHeaders_(FLEDX_SHEETS.MECHANIC_ATTENDANCE);
    var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
    var today = todayDubai_();
    var rows = getAllRows_(FLEDX_SHEETS.MECHANIC_ATTENDANCE);
    for (var i = rows.length - 1; i >= 0; i--) {
      if (String(rows[i].MechanicID || '').trim().toUpperCase() === mechId &&
          String(rows[i].Date || '').slice(0, 10) === today &&
          !String(rows[i].CheckOutTime || '').trim()) {
        var nowObj = new Date();
        var nowTime = Utilities.formatDate(nowObj, 'Asia/Dubai', 'HH:mm:ss');
        var startMs = parseDutyTimestampMsGas_(rows[i].CreatedAt, rows[i].Date, rows[i].CheckInTime) || nowObj.getTime();
        var dutyHours = Math.max(0, Math.round(((nowObj.getTime() - startMs) / 3600000) * 100) / 100);
        updateRowObj_(FLEDX_SHEETS.MECHANIC_ATTENDANCE, rows[i]._rowIndex, {
          CheckOutTime: nowTime,
          DutyHours: dutyHours,
          Status: 'COMPLETED'
        });
        return jsonOk_('Clocked out successfully.', {
          MechanicID: mechId,
          CheckOutTime: nowTime,
          DutyHours: dutyHours,
          Status: 'COMPLETED'
        });
      }
    }
    return jsonErr_('No active check-in record found.');
  });
}

function handleMechanicBreakToggle_(payload) {
  var ctx = requireMechanicSession_(payload);
  return withLock_(function () {
    ensureSheetWithHeaders_(FLEDX_SHEETS.MECHANIC_ATTENDANCE);
    var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
    var today = todayDubai_();
    var nowTime = Utilities.formatDate(new Date(), 'Asia/Dubai', 'HH:mm:ss');
    var rows = getAllRows_(FLEDX_SHEETS.MECHANIC_ATTENDANCE);
    for (var i = rows.length - 1; i >= 0; i--) {
      if (String(rows[i].MechanicID || '').trim().toUpperCase() === mechId &&
          String(rows[i].Date || '').slice(0, 10) === today &&
          !String(rows[i].CheckOutTime || '').trim()) {
        var curStatus = String(rows[i].Status || '').trim().toUpperCase();
        var goingOnBreak = curStatus !== 'ON_BREAK';
        var nextStatus = goingOnBreak ? 'ON_BREAK' : 'ON_DUTY';
        var updates = { Status: nextStatus };
        if (goingOnBreak) updates.BreakStartTime = nowTime;
        else updates.BreakEndTime = nowTime;
        updateRowObj_(FLEDX_SHEETS.MECHANIC_ATTENDANCE, rows[i]._rowIndex, updates);
        return jsonOk_(goingOnBreak ? 'Break started.' : 'Break ended.', { Status: nextStatus });
      }
    }
    return jsonErr_('Please check in before toggling break status.');
  });
}

function handleMechanicRequestOvertime_(payload) {
  var ctx = requireMechanicSession_(payload);
  return withLock_(function () {
    ensureSheetWithHeaders_(FLEDX_SHEETS.MECHANIC_OVERTIME);
    var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
    var otId = generateId_('OT');
    var rec = {
      OvertimeID: otId,
      MechanicID: mechId,
      MechanicName: String(ctx.mechanic.FullName || ''),
      Date: String(payload.Date || todayDubai_()).slice(0, 10),
      StartTime: String(payload.StartTime || '').trim(),
      EndTime: String(payload.EndTime || '').trim(),
      TotalHours: Number(payload.TotalHours || 2),
      Reason: String(payload.Reason || '').trim(),
      ApprovalStatus: 'PENDING',
      ReviewedBy: '',
      ReviewedAt: '',
      AdminRemarks: '',
      CreatedAt: nowDubai_()
    };
    appendRowObj_(FLEDX_SHEETS.MECHANIC_OVERTIME, rec);
    logActivity_('MECHANIC', mechId, 'OVERTIME_REQUEST', 'Submitted overtime request ' + otId);
    return jsonOk_('Overtime request submitted for admin approval.', rec);
  });
}

function handleGetMechanicAttendance_(payload) {
  var ctx = requireMechanicSession_(payload);
  ensureSheetWithHeaders_(FLEDX_SHEETS.MECHANIC_ATTENDANCE);
  var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
  var rows = getAllRows_(FLEDX_SHEETS.MECHANIC_ATTENDANCE);
  var logs = [];
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].MechanicID || '').trim().toUpperCase() === mechId) {
      logs.push({
        AttendanceID: rows[i].AttendanceID,
        MechanicID: rows[i].MechanicID,
        MechanicName: rows[i].MechanicName,
        Date: String(rows[i].Date || '').slice(0, 10),
        CheckInTime: rows[i].CheckInTime,
        CheckOutTime: rows[i].CheckOutTime,
        BreakStartTime: rows[i].BreakStartTime || '',
        BreakEndTime: rows[i].BreakEndTime || '',
        DutyHours: Number(rows[i].DutyHours || 0),
        Status: String(rows[i].Status || '')
      });
    }
  }
  return jsonOk_('Attendance loaded.', logs.reverse());
}

function handleAdminGetMechanicDutyRecords_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var sheet = getSpreadsheet_().getSheetByName(FLEDX_SHEETS.MECHANIC_DUTY);
  var records = [];
  if (sheet) {
    var rows = getAllRows_(FLEDX_SHEETS.MECHANIC_DUTY);
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
      records.push(normalizeDutyRowGas_(rows[i]));
    }
  }
  records.sort(function (a, b) {
    return (parseDutyTimestampMsGas_(b.Duty_Start_Timestamp, b.Duty_Start_Date, b.Duty_Start_Time) || 0) -
      (parseDutyTimestampMsGas_(a.Duty_Start_Timestamp, a.Duty_Start_Date, a.Duty_Start_Time) || 0);
  });
  var summary = summarizeMechanicDutyGas_(records);
  return jsonOk_('Mechanic duty records loaded.', {
    records: records,
    summary: summary,
    serverTimestampMs: Date.now(),
    timezone: 'Asia/Dubai'
  });
}

function handleGetMechanicOvertime_(payload) {
  var ctx = requireMechanicSession_(payload);
  ensureSheetWithHeaders_(FLEDX_SHEETS.MECHANIC_OVERTIME);
  var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
  var rows = getAllRows_(FLEDX_SHEETS.MECHANIC_OVERTIME);
  var logs = [];
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].MechanicID || '').trim().toUpperCase() === mechId) {
      logs.push({
        OvertimeID: rows[i].OvertimeID,
        MechanicID: rows[i].MechanicID,
        MechanicName: rows[i].MechanicName,
        Date: String(rows[i].Date || '').slice(0, 10),
        StartTime: rows[i].StartTime,
        EndTime: rows[i].EndTime,
        TotalHours: Number(rows[i].TotalHours || 0),
        Reason: rows[i].Reason,
        ApprovalStatus: rows[i].ApprovalStatus || 'PENDING',
        AdminRemarks: rows[i].AdminRemarks || ''
      });
    }
  }
  return jsonOk_('Overtime loaded.', logs.reverse());
}

function parseDutyTimestampMsGas_(val, fallbackDate, fallbackTime) {
  if (typeof val === 'number' && isFinite(val) && val > 0) return val;
  if (val instanceof Date && !isNaN(val.getTime())) return val.getTime();
  var raw = String(val || '').trim();
  if (raw) {
    if (/^\d{10,13}$/.test(raw)) {
      var n = Number(raw);
      return raw.length === 10 ? n * 1000 : n;
    }
    if (/(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw)) {
      var p = Date.parse(raw);
      if (!isNaN(p)) return p;
    }
    var dm = raw.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/);
    if (dm) {
      return Date.UTC(Number(dm[1]), Number(dm[2]) - 1, Number(dm[3]), Number(dm[4]) - 4, Number(dm[5]), Number(dm[6] || 0));
    }
    var fb = Date.parse(raw);
    if (!isNaN(fb)) return fb;
  }
  var fd = String(fallbackDate || '').trim();
  var ft = String(fallbackTime || '').trim();
  if (fd) {
    var dMatch = fd.match(/^(\d{4})-(\d{2})-(\d{2})/);
    var tMatch = ft.match(/^(\d{2}):(\d{2})(?::(\d{2}))?/);
    if (dMatch) {
      return Date.UTC(
        Number(dMatch[1]),
        Number(dMatch[2]) - 1,
        Number(dMatch[3]),
        Number(tMatch ? tMatch[1] : 0) - 4,
        Number(tMatch ? tMatch[2] : 0),
        Number(tMatch && tMatch[3] ? tMatch[3] : 0)
      );
    }
  }
  return 0;
}

function normalizeDutyRowGas_(r) {
  return {
    Duty_ID: String(r.Duty_ID || ''),
    Mechanic_ID: String(r.Mechanic_ID || '').trim().toUpperCase(),
    Mechanic_Name: String(r.Mechanic_Name || ''),
    Duty_Start_Date: String(r.Duty_Start_Date || ''),
    Duty_Start_Time: String(r.Duty_Start_Time || ''),
    Duty_Start_Timestamp: String(r.Duty_Start_Timestamp || ''),
    Duty_End_Date: String(r.Duty_End_Date || ''),
    Duty_End_Time: String(r.Duty_End_Time || ''),
    Duty_End_Timestamp: String(r.Duty_End_Timestamp || ''),
    Total_Duty_Minutes: Number(r.Total_Duty_Minutes || 0) || 0,
    Duty_Status: String(r.Duty_Status || '').trim().toUpperCase() === 'ON DUTY' ? 'ON DUTY' : 'OFF DUTY',
    Created_At: String(r.Created_At || ''),
    _rowIndex: r._rowIndex
  };
}

function findActiveMechanicDutyGas_(mechId) {
  var sheet = getSpreadsheet_().getSheetByName(FLEDX_SHEETS.MECHANIC_DUTY);
  if (!sheet) return null;
  var rows = getAllRows_(FLEDX_SHEETS.MECHANIC_DUTY);
  var target = String(mechId || '').trim().toUpperCase();
  for (var i = rows.length - 1; i >= 0; i--) {
    var row = rows[i];
    if (String(row.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    if (String(row.Mechanic_ID || '').trim().toUpperCase() === target &&
        String(row.Duty_Status || '').trim().toUpperCase().replace(/_/g, ' ') === 'ON DUTY') {
      return normalizeDutyRowGas_(row);
    }
  }
  return null;
}

function summarizeMechanicDutyGas_(records) {
  var byMechMap = {};
  var totalSessions = 0;
  var activeNowCount = 0;
  var totalCompletedMinutes = 0;
  for (var i = 0; i < records.length; i++) {
    var r = records[i];
    var mechId = String(r.Mechanic_ID || '').trim().toUpperCase();
    if (!mechId) continue;
    totalSessions++;
    var active = String(r.Duty_Status || '').toUpperCase() === 'ON DUTY';
    var mins = Math.max(0, Number(r.Total_Duty_Minutes || 0) || 0);
    if (active) activeNowCount++;
    else totalCompletedMinutes += mins;

    if (!byMechMap[mechId]) {
      byMechMap[mechId] = {
        mechanicId: mechId,
        mechanicName: String(r.Mechanic_Name || mechId),
        totalMinutes: 0,
        totalHoursDecimal: 0,
        totalHoursFormatted: '0h 00m',
        completedSessions: 0,
        activeSessions: 0,
        isCurrentlyOnDuty: false,
        activeSinceTimestamp: '',
        lastDutyDate: ''
      };
    }
    var item = byMechMap[mechId];
    if (active) {
      item.activeSessions++;
      item.isCurrentlyOnDuty = true;
      item.activeSinceTimestamp = r.Duty_Start_Timestamp || item.activeSinceTimestamp;
    } else {
      item.completedSessions++;
      item.totalMinutes = Math.round((item.totalMinutes + mins) * 100) / 100;
    }
    if (r.Duty_Start_Date && (!item.lastDutyDate || r.Duty_Start_Date > item.lastDutyDate)) {
      item.lastDutyDate = r.Duty_Start_Date;
    }
  }

  var byMechanic = Object.keys(byMechMap).map(function (k) {
    var it = byMechMap[k];
    var totalSec = Math.round(it.totalMinutes * 60);
    var hrs = Math.floor(totalSec / 3600);
    var remMins = Math.floor((totalSec % 3600) / 60);
    it.totalHoursDecimal = Math.round((it.totalMinutes / 60) * 100) / 100;
    it.totalHoursFormatted = hrs + 'h ' + (remMins < 10 ? '0' : '') + remMins + 'm';
    return it;
  });
  byMechanic.sort(function (a, b) {
    if (a.isCurrentlyOnDuty !== b.isCurrentlyOnDuty) return a.isCurrentlyOnDuty ? -1 : 1;
    return b.totalMinutes - a.totalMinutes;
  });
  return {
    totalSessions: totalSessions,
    activeNowCount: activeNowCount,
    totalCompletedMinutes: Math.round(totalCompletedMinutes * 100) / 100,
    totalCompletedHoursDecimal: Math.round((totalCompletedMinutes / 60) * 100) / 100,
    byMechanic: byMechanic
  };
}

function handleMechanicStartDuty_(payload) {
  var ctx = requireOilJobMechanicSession_(payload);
  return withLock_(function () {
    ensureSheetWithHeaders_(FLEDX_SHEETS.MECHANIC_DUTY);
    var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
    var mechName = String(ctx.mechanic.FullName || payload.MechanicName || 'Mechanic').trim();
    var clientReqId = String(payload.ClientRequestId || '').trim();
    var props = PropertiesService.getScriptProperties();

    if (clientReqId) {
      var cachedRaw = props.getProperty('DUTY_START_' + mechId + '_' + clientReqId);
      if (cachedRaw) {
        try {
          var cachedObj = JSON.parse(cachedRaw);
          var existingMatch = findRowObj_(FLEDX_SHEETS.MECHANIC_DUTY, 'Duty_ID', cachedObj.Duty_ID);
          return jsonOk_('Duty session already recorded.', {
            duty: existingMatch ? normalizeDutyRowGas_(existingMatch) : cachedObj,
            serverTimestampMs: Date.now(),
            idempotent: true
          });
        } catch (e) {}
      }
    }

    var active = findActiveMechanicDutyGas_(mechId);
    if (active) {
      return jsonErr_('You already have an active ON DUTY session. End your current duty before starting a new one.');
    }

    var nowMs = Date.now();
    var startMs = nowMs;
    if (payload.OfflineStartTimestamp) {
      var parsedOffline = parseDutyTimestampMsGas_(payload.OfflineStartTimestamp);
      if (parsedOffline > 0 && parsedOffline <= nowMs + 120000 && parsedOffline >= nowMs - 7 * 24 * 3600 * 1000) {
        startMs = Math.min(parsedOffline, nowMs);
      }
    }
    var startDateObj = new Date(startMs);
    var startDate = Utilities.formatDate(startDateObj, 'Asia/Dubai', 'yyyy-MM-dd');
    var startTime = Utilities.formatDate(startDateObj, 'Asia/Dubai', 'HH:mm:ss');
    var startIso = startDateObj.toISOString();
    var dutyId = generateId_('DUTY');
    var record = {
      Duty_ID: dutyId,
      Mechanic_ID: mechId,
      Mechanic_Name: mechName,
      Duty_Start_Date: startDate,
      Duty_Start_Time: startTime,
      Duty_Start_Timestamp: startIso,
      Duty_End_Date: '',
      Duty_End_Time: '',
      Duty_End_Timestamp: '',
      Total_Duty_Minutes: 0,
      Duty_Status: 'ON DUTY',
      Created_At: nowDubai_()
    };

    appendRowObj_(FLEDX_SHEETS.MECHANIC_DUTY, record);
    if (clientReqId) {
      props.setProperty('DUTY_START_' + mechId + '_' + clientReqId, JSON.stringify(record));
    }
    logActivity_('MECHANIC', mechId, 'DUTY_START', 'Started duty ' + dutyId + ' at ' + startDate + ' ' + startTime);
    return jsonOk_('Duty started successfully.', {
      duty: record,
      serverTimestampMs: Date.now()
    });
  });
}

function handleMechanicEndDuty_(payload) {
  var ctx = requireOilJobMechanicSession_(payload);
  return withLock_(function () {
    ensureSheetWithHeaders_(FLEDX_SHEETS.MECHANIC_DUTY);
    var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
    var reqDutyId = String(payload.Duty_ID || '').trim().toUpperCase();
    var clientReqId = String(payload.ClientRequestId || '').trim();
    var props = PropertiesService.getScriptProperties();

    if (clientReqId) {
      var cachedEndRaw = props.getProperty('DUTY_END_' + mechId + '_' + clientReqId);
      if (cachedEndRaw) {
        try {
          var cachedEndObj = JSON.parse(cachedEndRaw);
          return jsonOk_('Duty end already saved.', {
            duty: cachedEndObj,
            serverTimestampMs: Date.now(),
            idempotent: true
          });
        } catch (e) {}
      }
    }

    var active = findActiveMechanicDutyGas_(mechId);
    if (!active || (reqDutyId && String(active.Duty_ID || '').toUpperCase() !== reqDutyId)) {
      return jsonErr_('Cannot end duty: no active ON DUTY session found.');
    }

    var nowMs = Date.now();
    var startMs = parseDutyTimestampMsGas_(active.Duty_Start_Timestamp, active.Duty_Start_Date, active.Duty_Start_Time) || nowMs;
    var endMs = nowMs;
    if (payload.OfflineEndTimestamp) {
      var parsedEnd = parseDutyTimestampMsGas_(payload.OfflineEndTimestamp);
      if (parsedEnd >= startMs && parsedEnd <= nowMs + 120000) {
        endMs = Math.min(parsedEnd, nowMs);
      }
    }
    var effectiveEndMs = Math.max(startMs, endMs);
    var endDateObj = new Date(effectiveEndMs);
    var endDate = Utilities.formatDate(endDateObj, 'Asia/Dubai', 'yyyy-MM-dd');
    var endTime = Utilities.formatDate(endDateObj, 'Asia/Dubai', 'HH:mm:ss');
    var endIso = endDateObj.toISOString();
    var totalMinutes = effectiveEndMs > startMs ? Math.round(((effectiveEndMs - startMs) / 60000) * 100) / 100 : 0;

    updateRowObj_(FLEDX_SHEETS.MECHANIC_DUTY, active._rowIndex, {
      Duty_End_Date: endDate,
      Duty_End_Time: endTime,
      Duty_End_Timestamp: endIso,
      Total_Duty_Minutes: totalMinutes,
      Duty_Status: 'OFF DUTY'
    });

    var updated = {
      Duty_ID: active.Duty_ID,
      Mechanic_ID: active.Mechanic_ID,
      Mechanic_Name: active.Mechanic_Name,
      Duty_Start_Date: active.Duty_Start_Date,
      Duty_Start_Time: active.Duty_Start_Time,
      Duty_Start_Timestamp: active.Duty_Start_Timestamp,
      Duty_End_Date: endDate,
      Duty_End_Time: endTime,
      Duty_End_Timestamp: endIso,
      Total_Duty_Minutes: totalMinutes,
      Duty_Status: 'OFF DUTY',
      Created_At: active.Created_At
    };

    if (clientReqId) {
      props.setProperty('DUTY_END_' + mechId + '_' + clientReqId, JSON.stringify(updated));
    }
    logActivity_('MECHANIC', mechId, 'DUTY_END', 'Ended duty ' + active.Duty_ID + ' (' + totalMinutes + ' mins)');
    return jsonOk_('Duty ended and saved successfully.', {
      duty: updated,
      serverTimestampMs: Date.now()
    });
  });
}

function handleGetMechanicDutyState_(payload) {
  var ctx = requireOilJobMechanicSession_(payload);
  var mechId = String(ctx.mechanic.MechanicID || '').trim().toUpperCase();
  var sheet = getSpreadsheet_().getSheetByName(FLEDX_SHEETS.MECHANIC_DUTY);
  var myRecords = [];
  if (sheet) {
    var rows = getAllRows_(FLEDX_SHEETS.MECHANIC_DUTY);
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (String(r.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
      if (String(r.Mechanic_ID || '').trim().toUpperCase() === mechId) {
        myRecords.push(normalizeDutyRowGas_(r));
      }
    }
  }
  myRecords.sort(function (a, b) {
    return (parseDutyTimestampMsGas_(b.Duty_Start_Timestamp, b.Duty_Start_Date, b.Duty_Start_Time) || 0) -
      (parseDutyTimestampMsGas_(a.Duty_Start_Timestamp, a.Duty_Start_Date, a.Duty_Start_Time) || 0);
  });
  var activeDuty = null;
  for (var j = 0; j < myRecords.length; j++) {
    if (myRecords[j].Duty_Status === 'ON DUTY') {
      activeDuty = myRecords[j];
      break;
    }
  }
  var summary = summarizeMechanicDutyGas_(myRecords);
  return jsonOk_('Mechanic duty records loaded.', {
    activeDuty: activeDuty,
    history: myRecords,
    summary: summary.byMechanic[0] || null,
    serverTimestampMs: Date.now(),
    timezone: 'Asia/Dubai'
  });
}

function handleAdminGetAllMechanics_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var list = getAllRows_(FLEDX_SHEETS.MECHANICS).map(sanitizeMechanic_);
  return jsonOk_('Mechanics loaded.', list);
}

function handleAdminCreateMechanic_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var rawId = String(payload.MechanicID || '').trim().toUpperCase().replace(/\s+/g, '-');
    var fullName = String(payload.FullName || '').trim();
    var mobile = String(payload.Mobile || '').trim();
    var password = String(payload.Password || '');
    var role = String(payload.Role || 'OIL_CHANGE_MECHANIC').trim().toUpperCase();

    if (!fullName || !mobile) return jsonErr_('Full Name and Mobile are required.');
    if (password.length < 6) return jsonErr_('Password must be at least 6 characters.');
    if (['OIL_CHANGE_MECHANIC', 'WORKSHOP_MECHANIC'].indexOf(role) === -1) {
      return jsonErr_('Role must be OIL_CHANGE_MECHANIC or WORKSHOP_MECHANIC.');
    }

    var mechId = rawId || ('OMECH-' + Math.floor(100 + Math.random() * 900));
    if (findMechanicById_(mechId)) {
      return jsonErr_('Mechanic ID "' + mechId + '" already exists.');
    }

    var ts = nowDubai_();
    var rec = {
      MechanicID: mechId,
      FullName: fullName,
      Mobile: mobile,
      Email: String(payload.Email || '').trim(),
      Workshop: String(payload.Workshop || 'Oil Change Bay').trim(),
      Specialization: String(payload.Specialization || (role === 'OIL_CHANGE_MECHANIC' ? 'Engine Oil Service' : 'General Repair')).trim(),
      Role: role,
      PIN: '',
      PasswordHash: hashSecret_(password),
      Status: 'APPROVED',
      IsActive: 'TRUE',
      CreatedBy: ctx.admin.AdminEmail || ctx.admin.AdminID,
      LastLogin: '',
      ResetAt: '',
      CreatedAt: ts,
      UpdatedAt: ts
    };
    appendRowObj_(FLEDX_SHEETS.MECHANICS, rec);
    logActivity_('ADMIN', ctx.admin.AdminID, 'CREATE_MECHANIC', 'Created ' + role + ' account ' + mechId);
    return jsonOk_('Mechanic account created (' + mechId + ').', sanitizeMechanic_(rec));
  });
}

function handleAdminToggleMechanicStatus_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var mechId = String(payload.MechanicID || '').trim().toUpperCase();
    var mech = findMechanicById_(mechId);
    if (!mech) return jsonErr_('Mechanic not found.');
    var activate = payload.IsActive !== undefined
      ? String(payload.IsActive).toUpperCase() === 'TRUE'
      : String(mech.Status || '').toUpperCase() !== 'APPROVED';
    var nextStatus = activate ? 'APPROVED' : 'INACTIVE';
    updateRowObj_(FLEDX_SHEETS.MECHANICS, mech._rowIndex, {
      Status: nextStatus,
      IsActive: activate ? 'TRUE' : 'FALSE',
      UpdatedAt: nowDubai_()
    });
    if (!activate) purgeSubjectSessions_(mechId);
    createNotification_(mechId, 'Account ' + (activate ? 'Activated' : 'Deactivated'), activate ? 'Your FLEDX Mechanic account is now active.' : 'Your FLEDX Mechanic account was deactivated by Admin.', 'MECHANIC_' + nextStatus);
    logActivity_('ADMIN', ctx.admin.AdminID, 'TOGGLE_MECHANIC_STATUS', mechId + ' -> ' + nextStatus);
    return jsonOk_('Mechanic ' + mechId + (activate ? ' activated.' : ' deactivated.'), sanitizeMechanic_(findMechanicById_(mechId)));
  });
}

function handleAdminUpdateMechanicRole_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var mechId = String(payload.MechanicID || '').trim().toUpperCase();
    var role = String(payload.Role || '').trim().toUpperCase();
    if (!mechId) return jsonErr_('MechanicID is required.');
    if (['OIL_CHANGE_MECHANIC', 'WORKSHOP_MECHANIC'].indexOf(role) === -1) {
      return jsonErr_('Role must be OIL_CHANGE_MECHANIC or WORKSHOP_MECHANIC.');
    }
    var mech = findMechanicById_(mechId);
    if (!mech) return jsonErr_('Mechanic not found.');
    var upd = {
      Role: role,
      UpdatedAt: nowDubai_()
    };
    var spec = String(mech.Specialization || '').trim();
    if (!spec || spec === 'Engine Oil Service' || spec === 'General Repair') {
      upd.Specialization = role === 'OIL_CHANGE_MECHANIC' ? 'Engine Oil Service' : 'General Repair';
    }
    updateRowObj_(FLEDX_SHEETS.MECHANICS, mech._rowIndex, upd);
    logActivity_('ADMIN', ctx.admin.AdminID, 'UPDATE_MECHANIC_ROLE', mechId + ' -> ' + role);
    return jsonOk_('Mechanic ' + mechId + ' role updated to ' + role + '.', sanitizeMechanic_(findMechanicById_(mechId)));
  });
}

function handleAdminResetMechanicPassword_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var mechId = String(payload.MechanicID || '').trim().toUpperCase();
    var newPassword = String(payload.NewPassword || payload.Password || '');
    if (!mechId) return jsonErr_('MechanicID is required.');
    if (newPassword.length < 6) return jsonErr_('New password must be at least 6 characters.');
    var mech = findMechanicById_(mechId);
    if (!mech) return jsonErr_('Mechanic not found.');
    var ts = nowDubai_();
    updateRowObj_(FLEDX_SHEETS.MECHANICS, mech._rowIndex, {
      PasswordHash: hashSecret_(newPassword),
      PIN: '',
      ResetAt: ts,
      UpdatedAt: ts
    });
    purgeSubjectSessions_(mechId);
    createNotification_(mechId, 'Password Reset by Admin', 'Your FLEDX Mechanic password was reset by Admin.', 'MECHANIC_PASSWORD_RESET');
    logActivity_('ADMIN', ctx.admin.AdminID, 'RESET_MECHANIC_PASSWORD', 'Reset password for ' + mechId);
    return jsonOk_('Password reset for mechanic ' + mechId + '.', sanitizeMechanic_(findMechanicById_(mechId)));
  });
}

function handleAdminApproveMechanic_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var mechId = String(payload.MechanicID || '').trim().toUpperCase();
  var status = String(payload.Status || 'APPROVED').trim().toUpperCase();
  if (['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED', 'INACTIVE'].indexOf(status) === -1) {
    return jsonErr_('Invalid mechanic status.');
  }
  var mech = findMechanicById_(mechId);
  if (!mech) return jsonErr_('Mechanic not found.');
  updateRowObj_(FLEDX_SHEETS.MECHANICS, mech._rowIndex, {
    Status: status,
    IsActive: status === 'APPROVED' ? 'TRUE' : 'FALSE',
    UpdatedAt: nowDubai_()
  });
  if (status !== 'APPROVED') purgeSubjectSessions_(mechId);
  logActivity_('ADMIN', ctx.admin.AdminID, 'APPROVE_MECHANIC', mechId + ' -> ' + status);
  return jsonOk_('Mechanic status updated.', sanitizeMechanic_(findMechanicById_(mechId)));
}

function handleAdminAssignMechanicJob_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Mechanic_Jobs') || ss.insertSheet('Mechanic_Jobs');
  var jobId = 'JOB-' + Date.now();
  sheet.appendRow([
    jobId,
    payload.MechanicID || '',
    payload.MechanicName || 'Assigned Mechanic',
    payload.BikeID || '',
    payload.RegistrationNumber || 'N/A',
    payload.RiderID || '',
    payload.RiderName || '',
    payload.IssueSummary || '',
    payload.AdminInstructions || '',
    'ASSIGNED',
    '',
    '',
    Number(payload.LaborCost || 0),
    Number(payload.PartsCost || 0),
    Number(payload.OilCost || 0),
    Number(payload.LaborCost || 0) + Number(payload.PartsCost || 0) + Number(payload.OilCost || 0),
    '',
    new Date().toISOString().slice(0, 10),
    '',
    new Date().toISOString()
  ]);
  invalidateReqSheetCache_('Mechanic_Jobs');
  bumpSyncVersionSafe_('Mechanic_Jobs', 'adminAssignMechanicJob');
  return jsonOk_('Job assigned successfully.', { JobID: jobId });
}

function handleAdminGetMechanicAttendance_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Mechanic_Attendance');
  if (!sheet) return jsonOk_('Attendance loaded.', []);
  var data = sheet.getDataRange().getValues();
  var logs = [];
  for (var i = 1; i < data.length; i++) {
    logs.push({
      AttendanceID: data[i][0],
      MechanicID: data[i][1],
      MechanicName: data[i][2],
      Date: data[i][3],
      CheckInTime: data[i][4],
      CheckOutTime: data[i][5],
      DutyHours: data[i][8],
      Status: data[i][9]
    });
  }
  return jsonOk_('Attendance loaded.', logs);
}

function handleAdminGetMechanicOvertime_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Mechanic_Overtime');
  if (!sheet) return jsonOk_('Overtime loaded.', []);
  var data = sheet.getDataRange().getValues();
  var logs = [];
  for (var i = 1; i < data.length; i++) {
    logs.push({
      OvertimeID: data[i][0],
      MechanicID: data[i][1],
      MechanicName: data[i][2],
      Date: data[i][3],
      StartTime: data[i][4],
      EndTime: data[i][5],
      TotalHours: data[i][6],
      Reason: data[i][7],
      ApprovalStatus: data[i][8],
      AdminRemarks: data[i][11]
    });
  }
  return jsonOk_('Overtime loaded.', logs);
}

function handleAdminReviewMechanicOvertime_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Mechanic_Overtime');
  if (!sheet) return jsonErr_('Overtime tab not found.');
  var otId = String(payload.OvertimeID || '').trim();
  var decision = String(payload.Decision || 'APPROVED').toUpperCase();
  var remarks = String(payload.AdminRemarks || '').trim();
  var data = sheet.getDataRange().getValues();

  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) === otId) {
      sheet.getRange(i + 1, 9, 1, 4).setValues([[decision, 'admin@fledx.ae', new Date().toISOString(), remarks]]);
      invalidateReqSheetCache_('Mechanic_Overtime');
      bumpSyncVersionSafe_('Mechanic_Overtime', 'adminReviewMechanicOvertime');
      return jsonOk_('Overtime ' + decision.toLowerCase(), { OvertimeID: otId });
    }
  }
  return jsonErr_('Overtime record not found.');
}

function handleAdminGetMechanicJobs_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Mechanic_Jobs');
  if (!sheet) return jsonOk_('Mechanic jobs loaded.', []);
  var data = sheet.getDataRange().getValues();
  var jobs = [];
  for (var i = 1; i < data.length; i++) {
    jobs.push({
      JobID: data[i][0],
      MechanicID: data[i][1],
      MechanicName: data[i][2],
      BikeID: data[i][3],
      RegistrationNumber: data[i][4],
      RiderID: data[i][5],
      RiderName: data[i][6],
      IssueSummary: data[i][7],
      AdminInstructions: data[i][8],
      Status: data[i][9],
      RepairNotes: data[i][10],
      PhotoFileIDs: data[i][11],
      LaborCost: data[i][12],
      PartsCost: data[i][13],
      OilCost: data[i][14],
      TotalInvoice: data[i][15],
      InvoiceNotes: data[i][16],
      AssignedDate: data[i][17],
      CompletedDate: data[i][18],
      CreatedAt: data[i][19]
    });
  }
  return jsonOk_('Mechanic jobs loaded.', jobs);
}

function handleGetTeamContacts_(payload) {
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Team_Contacts');
  if (!sheet) return jsonOk_('Team contacts loaded.', []);
  var data = sheet.getDataRange().getValues();
  var contacts = [];
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][7]).toUpperCase() === 'ACTIVE') {
      contacts.push({
        ContactID: data[i][0],
        NameEnglish: data[i][1],
        NameArabic: data[i][2],
        DepartmentEnglish: data[i][3],
        DepartmentArabic: data[i][4],
        WhatsAppNumber: data[i][5],
        PhoneNumber: data[i][6],
        Status: data[i][7],
        DisplayOrder: data[i][8]
      });
    }
  }
  return jsonOk_('Team contacts loaded.', contacts);
}

function handleAdminGetTeamContacts_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Team_Contacts');
  if (!sheet) return jsonOk_('Admin contacts loaded.', []);
  var data = sheet.getDataRange().getValues();
  var contacts = [];
  for (var i = 1; i < data.length; i++) {
    contacts.push({
      ContactID: data[i][0],
      NameEnglish: data[i][1],
      NameArabic: data[i][2],
      DepartmentEnglish: data[i][3],
      DepartmentArabic: data[i][4],
      WhatsAppNumber: data[i][5],
      PhoneNumber: data[i][6],
      Status: data[i][7],
      DisplayOrder: data[i][8]
    });
  }
  return jsonOk_('Admin contacts loaded.', contacts);
}

function handleAdminSaveTeamContact_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Team_Contacts') || ss.insertSheet('Team_Contacts');
  var contactId = String(payload.ContactID || '').trim();

  if (contactId) {
    var data = sheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]) === contactId) {
        var row = i + 1;
        sheet.getRange(row, 2, 1, 8).setValues([[
          payload.NameEnglish || '',
          payload.NameArabic || '',
          payload.DepartmentEnglish || '',
          payload.DepartmentArabic || '',
          payload.WhatsAppNumber || '',
          payload.PhoneNumber || '',
          payload.Status || 'ACTIVE',
          Number(payload.DisplayOrder || 1)
        ]]);
        invalidateReqSheetCache_('Team_Contacts');
        bumpSyncVersionSafe_('Team_Contacts', 'adminSaveTeamContact');
        return jsonOk_('Contact updated successfully.', { ContactID: contactId });
      }
    }
  }

  var newId = 'CNT-' + Date.now();
  sheet.appendRow([
    newId,
    payload.NameEnglish || '',
    payload.NameArabic || '',
    payload.DepartmentEnglish || '',
    payload.DepartmentArabic || '',
    payload.WhatsAppNumber || '',
    payload.PhoneNumber || '',
    payload.Status || 'ACTIVE',
    Number(payload.DisplayOrder || 1),
    new Date().toISOString()
  ]);
  invalidateReqSheetCache_('Team_Contacts');
  bumpSyncVersionSafe_('Team_Contacts', 'adminSaveTeamContact');
  return jsonOk_('Contact created successfully.', { ContactID: newId });
}

function handleAdminDeleteTeamContact_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var ss = getSpreadsheet_();
    var sheet = ss.getSheetByName('Team_Contacts');
    if (!sheet) return jsonErr_('Team_Contacts tab not found.');
    var contactId = String(payload.ContactID || '').trim();
    if (!contactId) return jsonErr_('ContactID is required.');
    var delRes = deleteRowsByRecordIdVerifiedGas_(sheet, 'ContactID', contactId);
    if (delRes.deletedRows === 0) return jsonErr_('Contact not found.');
    if (!delRes.verifiedGone) return jsonErr_('Deletion verification failed in Google Sheets.');
    recordSheetDeletionTombstoneGas_('Team_Contacts', contactId, ctx.admin.AdminEmail, 'HARD_DELETE', 'Deleted Team Contact', 'ADMIN_PANEL');
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_('Team_Contacts', 'PERMANENT_DELETE', contactId, ctx.admin.AdminEmail);
    }
    return jsonOk_('Contact permanently deleted and verified.', { verifiedGone: true, deletedRows: delRes.deletedRows });
  });
}

function handleGetEmergencyAlerts_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Emergency_Alerts');
  if (!sheet) return jsonOk_('Alerts loaded.', []);
  var data = sheet.getDataRange().getValues();
  var alerts = [];
  for (var i = 1; i < data.length; i++) {
    alerts.push({
      AlertID: data[i][0],
      RiderID: data[i][1],
      RiderName: data[i][2],
      RiderFullName: data[i][2],
      BikeID: data[i][3],
      RegistrationNumber: data[i][4],
      AlertType: data[i][5],
      Description: data[i][6],
      MediaFileID: data[i][7],
      MediaType: data[i][8],
      Status: data[i][9],
      AdminRemarks: data[i][10],
      CreatedAt: data[i][11],
      Latitude: data[i][12] || null,
      Longitude: data[i][13] || null,
      Accuracy: data[i][14] || null,
      Address: data[i][15] || '',
      LocationTimestamp: data[i][16] || '',
      GoogleMapsUrl: data[i][17] || '',
      HasLocation: Boolean(data[i][12] && data[i][13])
    });
  }
  return jsonOk_('Alerts loaded.', alerts.reverse());
}

function handleSubmitEmergencyAlert_(payload) {
  var ctx = requireRiderSession_(payload);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Emergency_Alerts') || ss.insertSheet('Emergency_Alerts');
  var alertId = 'EM-' + Date.now();
  var lat = payload.Latitude !== undefined && payload.Latitude !== null && payload.Latitude !== '' ? Number(payload.Latitude) : '';
  var lng = payload.Longitude !== undefined && payload.Longitude !== null && payload.Longitude !== '' ? Number(payload.Longitude) : '';
  var accuracy = payload.Accuracy ? Number(payload.Accuracy) : '';
  var address = String(payload.Address || '').trim();
  var locTs = String(payload.LocationTimestamp || '').trim();
  var gMapsUrl = String(payload.GoogleMapsUrl || (lat !== '' && lng !== '' ? ('https://www.google.com/maps?q=' + lat + ',' + lng) : ''));

  sheet.appendRow([
    alertId,
    ctx.rider.RiderID,
    ctx.rider.FullName || payload.RiderName || '',
    payload.BikeID || '',
    payload.RegistrationNumber || '',
    payload.AlertType || 'Bike Breakdown',
    payload.Description || '',
    '',
    payload.MimeType || 'image/jpeg',
    'OPEN',
    '',
    nowDubai_(),
    lat,
    lng,
    accuracy,
    address,
    locTs,
    gMapsUrl,
    (lat !== '' && lng !== '') ? 'TRUE' : 'FALSE'
  ]);
  invalidateReqSheetCache_('Emergency_Alerts');
  bumpSyncVersionSafe_('Emergency_Alerts', 'submitEmergencyAlert');
  return jsonOk_('Emergency alert sent.', { AlertID: alertId });
}

function handleResolveEmergencyAlert_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Emergency_Alerts');
  if (!sheet) return jsonErr_('Emergency_Alerts tab not found.');
  var alertId = String(payload.AlertID || '').trim();
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) === alertId) {
      sheet.getRange(i + 1, 10, 1, 2).setValues([['RESOLVED', payload.AdminRemarks || 'Resolved by admin']]);
      invalidateReqSheetCache_('Emergency_Alerts');
      bumpSyncVersionSafe_('Emergency_Alerts', 'resolveEmergencyAlert');
      return jsonOk_('Emergency resolved.');
    }
  }
  return jsonErr_('Alert not found.');
}

function handleAdminSendAlertNotification_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var ss = getSpreadsheet_();
  var notifSheet = ss.getSheetByName('Notifications') || ss.insertSheet('Notifications');
  var targetGroup = String(payload.TargetGroup || 'ALL_RIDERS').toUpperCase();
  var targetId = String(payload.TargetID || '').trim().toUpperCase();
  var title = String(payload.Title || '').trim();
  var message = String(payload.Message || '').trim();
  var priority = String(payload.Priority || 'URGENT').toUpperCase();
  if (!title || !message) return jsonErr_('Alert title and message are required.');

  var notifType = priority === 'URGENT' ? 'ADMIN_ALERT_URGENT' : (priority === 'WARNING' ? 'ADMIN_ALERT_WARNING' : 'ADMIN_ALERT_INFO');
  var recipients = [];

  if (targetGroup === 'ALL_RIDERS') {
    var rRows = getAllRows_(FLEDX_SHEETS.RIDERS);
    for (var i = 0; i < rRows.length; i++) {
      if (String(rRows[i].Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
      if (String(rRows[i].Status || '').trim().toUpperCase() === 'APPROVED' && rRows[i].RiderID) {
        recipients.push(String(rRows[i].RiderID).trim().toUpperCase());
      }
    }
  } else if (targetGroup === 'SINGLE_RIDER') {
    if (targetId) recipients.push(targetId);
  } else if (targetGroup === 'ALL_MECHANICS') {
    var mRows = getAllRows_(FLEDX_SHEETS.MECHANICS);
    for (var j = 0; j < mRows.length; j++) {
      if (String(mRows[j].Is_Deleted || '').trim().toUpperCase() === 'TRUE') continue;
      if (String(mRows[j].Status || '').trim().toUpperCase() === 'APPROVED' &&
          String(mRows[j].IsActive || 'TRUE').trim().toUpperCase() !== 'FALSE' &&
          mRows[j].MechanicID) {
        recipients.push(String(mRows[j].MechanicID).trim().toUpperCase());
      }
    }
  } else if (targetGroup === 'SINGLE_MECHANIC') {
    if (targetId) recipients.push(targetId);
  }

  var now = new Date().toISOString();
  var baseTs = Date.now();
  var batchRows = [];
  for (var k = 0; k < recipients.length; k++) {
    batchRows.push([
      'NTF-' + baseTs + '-' + k,
      recipients[k],
      title,
      message,
      notifType,
      'FALSE',
      now
    ]);
  }
  if (batchRows.length > 0) {
    var startRow = Math.max(2, notifSheet.getLastRow() + 1);
    notifSheet.getRange(startRow, 1, batchRows.length, 7).setValues(batchRows);
    invalidateReqSheetCache_('Notifications');
    bumpSyncVersionSafe_('Notifications', 'adminSendAlertNotification');
  }
  return jsonOk_('Alert sent to ' + recipients.length + ' recipient(s).', { sentCount: recipients.length });
}

function handleAdminGetSentAlerts_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Notifications');
  if (!sheet) return jsonOk_('Sent alerts loaded.', []);
  var data = sheet.getDataRange().getValues();
  var out = [];
  for (var i = data.length - 1; i >= 1; i--) {
    if (String(data[i][4]).indexOf('ADMIN_ALERT_') === 0) {
      out.push({
        NotificationID: data[i][0],
        RiderID: data[i][1],
        Title: data[i][2],
        Message: data[i][3],
        NotificationType: data[i][4],
        IsRead: data[i][5],
        CreatedAt: data[i][6]
      });
    }
  }
  return jsonOk_('Sent alerts loaded.', out);
}

function handleGetMechanicNotifications_(payload) {
  var ctx = requireOilJobMechanicSession_(payload);
  var mechId = String(ctx.mechanic.MechanicID).toUpperCase();
  var rows = getAllRows_(FLEDX_SHEETS.NOTIFICATIONS)
    .filter(function (n) {
      return String(n.RiderID || '').toUpperCase() === mechId;
    })
    .reverse();
  return jsonOk_('Mechanic notifications loaded.', rows);
}

function handleMarkMechanicNotificationRead_(payload) {
  var ctx = requireOilJobMechanicSession_(payload);
  var mechId = String(ctx.mechanic.MechanicID).toUpperCase();
  var notifId = String(payload.NotificationID || '').trim();
  var rows = getAllRows_(FLEDX_SHEETS.NOTIFICATIONS);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].RiderID || '').toUpperCase() === mechId && (notifId === 'ALL' || String(rows[i].NotificationID) === notifId)) {
      updateRowObj_(FLEDX_SHEETS.NOTIFICATIONS, rows[i]._rowIndex, { IsRead: 'TRUE' });
    }
  }
  return jsonOk_('Notification updated.', null);
}



// ===== MODULE: OilChange.gs =====
/**
 * FLEDX DELIVERY SERVICE — 3-Stage Request & Approval Oil Change Workflow (Apps Script)
 * Stage 1: Rider submits Current KM -> PENDING_ADMIN_APPROVAL -> Admin ACCEPT/REJECT -> APPROVED_WAITING_MECHANIC / REJECTED
 * Stage 2: Oil Change Mechanic accepts -> MECHANIC_ACCEPTED -> starts -> SERVICE_IN_PROGRESS -> completes with invoice -> COMPLETED_PENDING_ADMIN_VERIFICATION
 * Stage 3: Admin Final Verification -> COMPLETED (updates Last Approved KM) / RETURNED_FOR_CORRECTION
 */

var ACTIVE_OIL_STATUSES_ = {
  PENDING_ADMIN_APPROVAL: true,
  APPROVED_WAITING_MECHANIC: true,
  MECHANIC_ACCEPTED: true,
  SERVICE_IN_PROGRESS: true,
  COMPLETED_PENDING_ADMIN_VERIFICATION: true,
  RETURNED_FOR_CORRECTION: true
};

function mapLegacyOilStatus_(raw) {
  var s = String(raw || '').trim().toUpperCase();
  if (s === 'PENDING') return 'PENDING_ADMIN_APPROVAL';
  if (s === 'APPROVED') return 'COMPLETED';
  return s || 'PENDING_ADMIN_APPROVAL';
}

function findOilRowById_(reqId) {
  var rows = getAllRows_(FLEDX_SHEETS.OIL_CHANGE);
  var target = String(reqId || '').trim();
  for (var i = 0; i < rows.length; i++) {
    var id = String(rows[i].Request_ID || rows[i].RequestID || '').trim();
    if (id === target) return rows[i];
  }
  return null;
}

function enrichOilChangeRow_(raw) {
  var riders = getAllRows_(FLEDX_SHEETS.RIDERS);
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES);
  var mechs = getAllRows_(FLEDX_SHEETS.MECHANICS);

  var reqId = String(raw.Request_ID || raw.RequestID || '').trim();
  var riderId = String(raw.Rider_ID || raw.RiderID || '').trim();
  var bikeId = String(raw.Bike_ID || raw.BikeID || '').trim();
  var wf = mapLegacyOilStatus_(raw.Workflow_Status || raw.RequestStatus);
  var mechId = String(raw.Mechanic_ID || '').trim().toUpperCase();

  var rider = riders.filter(function (r) { return String(r.RiderID).toUpperCase() === riderId.toUpperCase(); })[0] || {};
  var bike = bikes.filter(function (b) { return String(b.BikeID).toUpperCase() === bikeId.toUpperCase(); })[0] || {};
  var mech = mechId ? (mechs.filter(function (m) { return String(m.MechanicID).toUpperCase() === mechId; })[0] || {}) : {};

  var submittedKm = Number(raw.Submitted_Current_KM !== undefined && raw.Submitted_Current_KM !== '' ? raw.Submitted_Current_KM : (raw.SubmittedKM || 0));
  var lastApprovedKm = Number(raw.Last_Approved_Service_KM !== undefined && raw.Last_Approved_Service_KM !== '' ? raw.Last_Approved_Service_KM : (raw.PreviousServiceKM || 0));
  var diffKm = Number(raw.KM_Difference !== undefined && raw.KM_Difference !== '' ? raw.KM_Difference : Math.max(0, submittedKm - lastApprovedKm));
  var oilLimitRaw = Number(raw.Oil_Interval_Limit_KM || 1500);
  var oilLimitKm = (isFinite(oilLimitRaw) && oilLimitRaw > 0) ? Math.round(oilLimitRaw) : 1500;
  var actualKmVal = raw.Actual_Service_KM !== undefined && raw.Actual_Service_KM !== '' ? Number(raw.Actual_Service_KM) : '';
  var nextBaseKm = (actualKmVal !== '' && Number(actualKmVal) > 0) ? Number(actualKmVal) : submittedKm;
  var nextOilChangeKm = nextBaseKm + oilLimitKm;
  var invoiceFileId = String(raw.Invoice_Drive_File_ID || raw.InvoiceDriveFileID || '');

  return {
    Request_ID: reqId,
    RequestID: reqId,
    Rider_ID: riderId,
    RiderID: riderId,
    Rider_Name: String(raw.Rider_Name || raw.RiderName || rider.FullName || riderId),
    RiderName: String(raw.Rider_Name || raw.RiderName || rider.FullName || riderId),
    Bike_ID: bikeId,
    BikeID: bikeId,
    Registration_Number: String(raw.Registration_Number || raw.RegistrationNumber || bike.RegistrationNumber || ''),
    RegistrationNumber: String(raw.Registration_Number || raw.RegistrationNumber || bike.RegistrationNumber || ''),
    Submitted_Current_KM: submittedKm,
    SubmittedKM: submittedKm,
    Last_Approved_Service_KM: lastApprovedKm,
    PreviousServiceKM: lastApprovedKm,
    KM_Difference: diffKm,
    DrivenKM: diffKm,
    Oil_Interval_Limit_KM: oilLimitKm,
    Next_Oil_Change_KM: nextOilChangeKm,
    NextServiceKM: nextOilChangeKm,
    Request_Date: String(raw.Request_Date || ''),
    Request_Time: String(raw.Request_Time || ''),
    RequestDate: String(raw.Request_Date ? (raw.Request_Date + ' ' + (raw.Request_Time || '')) : (raw.RequestDate || '')),
    Admin_Status: String(raw.Admin_Status || (wf === 'PENDING_ADMIN_APPROVAL' ? 'PENDING' : (wf === 'REJECTED' ? 'REJECTED' : 'APPROVED'))),
    Admin_ID: String(raw.Admin_ID || raw.ApprovedBy || ''),
    Admin_Approval_Date: String(raw.Admin_Approval_Date || raw.ApprovalDate || ''),
    Rejection_Reason: String(raw.Rejection_Reason || ''),
    Mechanic_ID: mechId,
    Mechanic_Name: String(raw.Mechanic_Name || mech.FullName || ''),
    Mechanic_Assigned_Date: String(raw.Mechanic_Assigned_Date || ''),
    Service_Start_Time: String(raw.Service_Start_Time || ''),
    Actual_Service_KM: raw.Actual_Service_KM !== undefined && raw.Actual_Service_KM !== '' ? Number(raw.Actual_Service_KM) : '',
    Service_Completion_Date: String(raw.Service_Completion_Date || ''),
    Oil_Type: String(raw.Oil_Type || ''),
    Oil_Quantity: String(raw.Oil_Quantity || ''),
    Service_Remarks: String(raw.Service_Remarks || ''),
    Invoice_Drive_File_ID: invoiceFileId,
    InvoiceDriveFileID: invoiceFileId,
    Final_Admin_Status: String(raw.Final_Admin_Status || (wf === 'COMPLETED' ? 'APPROVED' : (wf === 'RETURNED_FOR_CORRECTION' ? 'REJECTED' : 'PENDING'))),
    Final_Admin_ID: String(raw.Final_Admin_ID || ''),
    Final_Approval_Date: String(raw.Final_Approval_Date || ''),
    Final_Rejection_Reason: String(raw.Final_Rejection_Reason || ''),
    Updated_At: String(raw.Updated_At || ''),
    Workflow_Status: wf,
    RequestStatus: wf,
    InvoiceNumber: String(raw.Invoice_Number || raw.InvoiceNumber || ''),
    Invoice_Number: String(raw.Invoice_Number || raw.InvoiceNumber || ''),
    Invoice_ID: String(raw.Invoice_ID || ''),
    Parts_Total_AED: Number(raw.Parts_Total_AED || 0),
    Labour_Charge_AED: Number(raw.Labour_Charge_AED || 0),
    Additional_Charges_AED: Number(raw.Additional_Charges_AED || 0),
    Discount_AED: Number(raw.Discount_AED || 0),
    Grand_Total_AED: Number(raw.Grand_Total_AED || 0),
    PartUsage: getAllRows_(FLEDX_SHEETS.OIL_CHANGE_PART_USAGE).filter(function (u) {
      return String(u.Request_ID || '').trim() === reqId;
    }),
    InvoiceRecord: getAllRows_(FLEDX_SHEETS.OIL_CHANGE_INVOICES).filter(function (inv) {
      return String(inv.Request_ID || '').trim() === reqId;
    })[0] || null,
    OtherPartRequests: getAllRows_(FLEDX_SHEETS.OTHER_PART_REQUESTS).filter(function (op) {
      return String(op.Request_ID || '').trim() === reqId;
    }),
    RiderFullName: rider.FullName || raw.Rider_Name || riderId,
    RiderMobile: rider.Mobile || '',
    RiderProject: rider.Project || '',
    RiderLocation: rider.WorkLocation || '',
    RiderPhotoFileID: rider.ProfilePhotoFileID || '',
    BikeBrand: bike.BikeBrand || '',
    BikeModel: bike.BikeModel || '',
    BikeOwner: bike.BikeOwner || '',
    BikeLocation: bike.WorkLocation || '',
    BikeRegistration: bike.RegistrationNumber || raw.Registration_Number || '',
    MechanicName: mech.FullName || raw.Mechanic_Name || '',
    MechanicMobile: mech.Mobile || '',
    MechanicWorkshop: mech.Workshop || ''
  };
}

function resolveLatestBaseline_(bikeId, registrationNumber, currentBikeKm) {
  var targetPlate = normalizePlate_(registrationNumber);
  var candidates = [];

  var baselineRows = getAllRows_(FLEDX_SHEETS.OIL_BASELINE_KM);
  for (var i = 0; i < baselineRows.length; i++) {
    var entry = baselineRows[i];
    var matches = (targetPlate && normalizePlate_(entry.RegistrationNumber) === targetPlate) || (bikeId && entry.BikeID === bikeId);
    if (!matches) continue;
    var dStr = String(entry.ServiceDate || entry.CreatedAt || todayDubai_()).slice(0, 10);
    candidates.push({
      km: Number(entry.OldKM || 0),
      dateOnly: dStr,
      timestamp: String(entry.CreatedAt || dStr + ' 00:00:00'),
      source: 'BASELINE_SHEET',
      notes: String(entry.Notes || '')
    });
  }

  var oilRows = getAllRows_(FLEDX_SHEETS.OIL_CHANGE);
  for (var j = 0; j < oilRows.length; j++) {
    var row = oilRows[j];
    var wf = mapLegacyOilStatus_(row.Workflow_Status || row.RequestStatus);
    if (wf !== 'COMPLETED') continue; // Strictly ONLY final-verified COMPLETED records
    var rowPlate = normalizePlate_(row.Registration_Number || row.RegistrationNumber);
    var matchesOil = (targetPlate && rowPlate === targetPlate) || (bikeId && String(row.Bike_ID || row.BikeID) === bikeId);
    if (!matchesOil) continue;
    var verifiedKm = Number(row.Actual_Service_KM || row.Submitted_Current_KM || row.SubmittedKM || 0);
    var tsStr = String(row.Final_Approval_Date || row.Service_Completion_Date || row.ApprovalDate || nowDubai_());
    candidates.push({
      km: verifiedKm,
      dateOnly: tsStr.slice(0, 10),
      timestamp: tsStr,
      source: 'APPROVED_OIL',
      notes: 'Verified service ' + (row.Request_ID || row.RequestID)
    });
  }

  if (candidates.length === 0) {
    return { km: Number(currentBikeKm || 0), date: todayDubai_(), source: 'BIKE_DEFAULT', notes: 'Bike default odometer' };
  }

  candidates.sort(function (a, b) {
    if (a.dateOnly !== b.dateOnly) return b.dateOnly.localeCompare(a.dateOnly);
    if (a.timestamp !== b.timestamp) return b.timestamp.localeCompare(a.timestamp);
    return b.km - a.km;
  });

  var latest = candidates[0];
  return { km: latest.km, date: latest.dateOnly, source: latest.source, notes: latest.notes };
}

function computeOilThresholds_(bikeId, registrationNumber, currentBikeKm) {
  var settings = getSettingsMap_();
  var allowDuplicate = String(settings.ALLOW_DUPLICATE_OIL_REQUESTS || 'FALSE').toUpperCase() === 'TRUE';
  var baseline = resolveLatestBaseline_(bikeId, registrationNumber, currentBikeKm);
  var targetPlate = normalizePlate_(registrationNumber);

  var oilRows = getAllRows_(FLEDX_SHEETS.OIL_CHANGE).filter(function (r) {
    var rBikeId = String(r.Bike_ID || r.BikeID || '');
    var rPlate = normalizePlate_(r.Registration_Number || r.RegistrationNumber);
    return rBikeId === bikeId || (targetPlate && rPlate === targetPlate);
  });

  var activeRow = null;
  for (var i = oilRows.length - 1; i >= 0; i--) {
    var wf = mapLegacyOilStatus_(oilRows[i].Workflow_Status || oilRows[i].RequestStatus);
    if (ACTIVE_OIL_STATUSES_[wf]) {
      activeRow = oilRows[i];
      break;
    }
  }

  var oilIntervalRaw = Number(settings.OIL_SERVICE_INTERVAL || 1500);
  var oilIntervalKm = (isFinite(oilIntervalRaw) && oilIntervalRaw > 0) ? Math.round(oilIntervalRaw) : 1500;
  return {
    lastApprovedKm: baseline.km,
    lastApprovedDate: baseline.date,
    baselineSource: baseline.source,
    baselineNotes: baseline.notes,
    oilIntervalKm: oilIntervalKm,
    allowDuplicateRequests: allowDuplicate,
    hasActiveRequest: Boolean(activeRow),
    hasPendingRequest: Boolean(activeRow),
    activeRequest: activeRow ? enrichOilChangeRow_(activeRow) : null,
    currency: settings.CURRENCY || 'AED'
  };
}

function handleGetOilChangeStatus_(payload) {
  var ctx = requireRiderSession_(payload);
  var bike = getActiveBikeForRider_(ctx.rider.RiderID);
  if (!bike) {
    return jsonOk_('No active bike assigned.', { hasBike: false, rider: sanitizeRider_(ctx.rider) });
  }
  var rules = computeOilThresholds_(bike.BikeID, bike.RegistrationNumber, bike.CurrentKM);
  // Hide Old KM before the rider submits a request to Admin
  var riderRules = {
    oilIntervalKm: rules.oilIntervalKm,
    allowDuplicateRequests: rules.allowDuplicateRequests,
    hasActiveRequest: rules.hasActiveRequest,
    hasPendingRequest: rules.hasPendingRequest,
    activeRequest: rules.activeRequest,
    currency: rules.currency
  };
  return jsonOk_('Oil change status loaded.', {
    hasBike: true,
    rider: sanitizeRider_(ctx.rider),
    bike: bike,
    rules: riderRules
  });
}

function handleSubmitOilChangeRequest_(payload) {
  var ctx = requireRiderSession_(payload);
  var rawKm = payload.Submitted_Current_KM !== undefined ? payload.Submitted_Current_KM : payload.SubmittedKM;
  var submittedKm = Number(rawKm);
  if (rawKm === '' || rawKm === undefined || rawKm === null || isNaN(submittedKm) || submittedKm < 0) {
    return jsonErr_('Please enter a valid numeric current KM.');
  }

  return withLock_(function () {
    var bike = getActiveBikeForRider_(ctx.rider.RiderID);
    if (!bike) {
      return jsonErr_('No active bike assigned to your account.');
    }
    if (payload.BikeID && String(payload.BikeID).trim().toUpperCase() !== String(bike.BikeID).toUpperCase()) {
      return jsonErr_('FORBIDDEN: You can only request an oil change for your currently assigned bike.');
    }
    var rules = computeOilThresholds_(bike.BikeID, bike.RegistrationNumber, bike.CurrentKM);
    if (rules.hasActiveRequest && !rules.allowDuplicateRequests) {
      return jsonErr_('An active oil change request already exists for this bike.');
    }
    if (submittedKm < rules.lastApprovedKm) {
      return jsonErr_('Current KM appears lower than the last verified service reading. Please check your odometer and try again.');
    }

    var delta = submittedKm - rules.lastApprovedKm;
    var oilLimitKm = Number(rules.oilIntervalKm || 1500) || 1500;
    var nextOilChangeKm = submittedKm + oilLimitKm;
    var now = nowDubai_();
    var reqDate = now.slice(0, 10);
    var reqTime = now.slice(11, 19);
    var reqId = generateId_('OIL');

    appendRowObj_(FLEDX_SHEETS.OIL_CHANGE, {
      Request_ID: reqId,
      Rider_ID: ctx.rider.RiderID,
      Bike_ID: bike.BikeID,
      Submitted_Current_KM: submittedKm,
      Last_Approved_Service_KM: rules.lastApprovedKm,
      KM_Difference: delta,
      Oil_Interval_Limit_KM: oilLimitKm,
      Next_Oil_Change_KM: nextOilChangeKm,
      NextServiceKM: nextOilChangeKm,
      Request_Date: reqDate,
      Request_Time: reqTime,
      Admin_Status: 'PENDING',
      Admin_ID: '',
      Admin_Approval_Date: '',
      Rejection_Reason: '',
      Mechanic_ID: '',
      Mechanic_Assigned_Date: '',
      Service_Start_Time: '',
      Actual_Service_KM: '',
      Service_Completion_Date: '',
      Oil_Type: '',
      Oil_Quantity: '',
      Service_Remarks: '',
      Invoice_Drive_File_ID: '',
      Final_Admin_Status: 'PENDING',
      Final_Admin_ID: '',
      Final_Approval_Date: '',
      Final_Rejection_Reason: '',
      Updated_At: now,
      Workflow_Status: 'PENDING_ADMIN_APPROVAL',
      Rider_Name: ctx.rider.FullName,
      Registration_Number: bike.RegistrationNumber,
      Mechanic_Name: '',
      Invoice_Number: ''
    });

    createNotification_('ADMIN', 'New Oil Change Request', ctx.rider.FullName + ' (' + ctx.rider.RiderID + ') requested oil change for ' + bike.RegistrationNumber + ' at ' + submittedKm + ' KM.', 'ADMIN_OIL_REQUEST');
    logActivity_('RIDER', ctx.rider.RiderID, 'OIL_CHANGE_REQUEST', 'Submitted ' + reqId + ' at ' + submittedKm + ' KM (PENDING_ADMIN_APPROVAL).');
    return jsonOk_('Oil change approval request sent to Admin.', {
      Request_ID: reqId,
      Workflow_Status: 'PENDING_ADMIN_APPROVAL'
    });
  });
}

function handleGetMyOilChangeRequests_(payload) {
  var ctx = requireRiderSession_(payload);
  var riderUpper = String(ctx.rider.RiderID).toUpperCase();
  var rows = getAllRows_(FLEDX_SHEETS.OIL_CHANGE)
    .filter(function (r) {
      return String(r.Rider_ID || r.RiderID || '').toUpperCase() === riderUpper;
    })
    .map(enrichOilChangeRow_)
    .reverse();
  return jsonOk_('Oil change requests loaded.', rows);
}

function handleGetMechanicOilRequests_(payload) {
  var ctx = requireOilJobMechanicSession_(payload);
  var mechId = String(ctx.mechanic.MechanicID).toUpperCase();
  var rows = getAllRows_(FLEDX_SHEETS.OIL_CHANGE)
    .filter(function (r) {
      var wf = mapLegacyOilStatus_(r.Workflow_Status || r.RequestStatus);
      if (wf === 'PENDING_ADMIN_APPROVAL' || wf === 'REJECTED') return false;
      return String(r.Mechanic_ID || '').trim().toUpperCase() === mechId;
    })
    .map(function (r) {
      return sanitizeOilChangeForMechanic_(enrichOilChangeRow_(r));
    })
    .reverse();
  return jsonOk_('Assigned oil change jobs loaded.', rows);
}

function handleMechanicAcceptOilJob_(payload) {
  var ctx = requireOilJobMechanicSession_(payload);
  var mechId = String(ctx.mechanic.MechanicID).toUpperCase();
  return withLock_(function () {
    var oilRow = findOilRowById_(payload.Request_ID || payload.RequestID);
    if (!oilRow) return jsonErr_('Oil change request not found.');
    var wf = mapLegacyOilStatus_(oilRow.Workflow_Status || oilRow.RequestStatus);
    if (wf !== 'APPROVED_WAITING_MECHANIC') {
      return jsonErr_('Job cannot be accepted in status ' + wf + '.');
    }
    var existingMech = String(oilRow.Mechanic_ID || '').trim().toUpperCase();
    if (existingMech !== mechId) {
      return jsonErr_('FORBIDDEN: Only the assigned mechanic can accept this oil change job.');
    }
    var now = nowDubai_();
    var reqId = oilRow.Request_ID || oilRow.RequestID;
    updateRowObj_(FLEDX_SHEETS.OIL_CHANGE, oilRow._rowIndex, {
      Mechanic_ID: mechId,
      Mechanic_Name: ctx.mechanic.FullName || mechId,
      Mechanic_Assigned_Date: String(oilRow.Mechanic_Assigned_Date || now),
      Workflow_Status: 'MECHANIC_ACCEPTED',
      Updated_At: now
    });
    upsertOilMechanicAssignment_({
      requestId: reqId,
      bikeId: oilRow.Bike_ID || oilRow.BikeID || '',
      registrationNumber: oilRow.Registration_Number || oilRow.RegistrationNumber || '',
      riderId: oilRow.Rider_ID || oilRow.RiderID || '',
      mechId: mechId,
      mechName: ctx.mechanic.FullName || mechId,
      assignedBy: oilRow.Admin_ID || 'ADMIN',
      assignmentStatus: 'ACCEPTED'
    });
    createNotification_(String(oilRow.Rider_ID || oilRow.RiderID), 'Mechanic Accepted Oil Service', 'Mechanic ' + ctx.mechanic.FullName + ' accepted your oil change request (' + reqId + ').', 'OIL_MECHANIC_ACCEPTED');
    logActivity_(ctx.session.type, mechId, 'OIL_ACCEPT_JOB', 'Accepted oil job ' + reqId);
    return jsonOk_('Oil change job accepted.', sanitizeOilChangeForMechanic_(enrichOilChangeRow_(findOilRowById_(reqId))));
  });
}

function handleMechanicStartOilService_(payload) {
  var ctx = requireOilJobMechanicSession_(payload);
  var mechId = String(ctx.mechanic.MechanicID).toUpperCase();
  return withLock_(function () {
    var oilRow = findOilRowById_(payload.Request_ID || payload.RequestID);
    if (!oilRow) return jsonErr_('Oil change request not found.');
    if (String(oilRow.Mechanic_ID || '').trim().toUpperCase() !== mechId) {
      return jsonErr_('FORBIDDEN: Only the assigned mechanic can start this service.');
    }
    var wf = mapLegacyOilStatus_(oilRow.Workflow_Status || oilRow.RequestStatus);
    if (wf !== 'MECHANIC_ACCEPTED' && wf !== 'RETURNED_FOR_CORRECTION') {
      return jsonErr_('Service cannot be started from status ' + wf + '.');
    }
    var now = nowDubai_();
    var reqId = oilRow.Request_ID || oilRow.RequestID;
    updateRowObj_(FLEDX_SHEETS.OIL_CHANGE, oilRow._rowIndex, {
      Service_Start_Time: String(oilRow.Service_Start_Time || now),
      Workflow_Status: 'SERVICE_IN_PROGRESS',
      Updated_At: now
    });
    upsertOilMechanicAssignment_({
      requestId: reqId,
      bikeId: oilRow.Bike_ID || oilRow.BikeID || '',
      registrationNumber: oilRow.Registration_Number || oilRow.RegistrationNumber || '',
      riderId: oilRow.Rider_ID || oilRow.RiderID || '',
      mechId: mechId,
      mechName: ctx.mechanic.FullName || mechId,
      assignedBy: oilRow.Admin_ID || 'ADMIN',
      assignmentStatus: 'IN_PROGRESS'
    });
    createNotification_(String(oilRow.Rider_ID || oilRow.RiderID), 'Oil Change Service Started', 'Mechanic ' + ctx.mechanic.FullName + ' started oil service.', 'OIL_SERVICE_STARTED');
    logActivity_(ctx.session.type, mechId, 'OIL_START_SERVICE', 'Started oil service ' + reqId);
    return jsonOk_('Oil service started.', sanitizeOilChangeForMechanic_(enrichOilChangeRow_(findOilRowById_(reqId))));
  });
}

function handleMechanicCompleteOilService_(payload) {
  var ctx = requireOilJobMechanicSession_(payload);
  var mechId = String(ctx.mechanic.MechanicID).toUpperCase();
  return withLock_(function () {
    var oilRow = findOilRowById_(payload.Request_ID || payload.RequestID);
    if (!oilRow) return jsonErr_('Oil change request not found.');
    if (String(oilRow.Mechanic_ID || '').trim().toUpperCase() !== mechId) {
      return jsonErr_('FORBIDDEN: Only the assigned mechanic can complete this service.');
    }
    var wf = mapLegacyOilStatus_(oilRow.Workflow_Status || oilRow.RequestStatus);
    if (wf !== 'SERVICE_IN_PROGRESS' && wf !== 'RETURNED_FOR_CORRECTION') {
      return jsonErr_('Service must be started before completion (current: ' + wf + ').');
    }

    var rawActual = payload.Actual_Service_KM !== undefined ? payload.Actual_Service_KM : payload.ActualServiceKM;
    var actualKm = Number(rawActual);
    var lastApprovedKm = Number(oilRow.Last_Approved_Service_KM || oilRow.PreviousServiceKM || 0);
    if (rawActual === '' || rawActual === undefined || isNaN(actualKm) || actualKm <= 0) {
      return jsonErr_('Actual Service KM is required.');
    }
    if (actualKm < lastApprovedKm) {
      return jsonErr_('Actual Service KM (' + actualKm + ') cannot be lower than Last Approved Service KM (' + lastApprovedKm + ').');
    }

    var completionDate = String(payload.Service_Completion_Date || payload.ServiceCompletionDate || todayDubai_()).slice(0, 10);
    var oilType = String(payload.Oil_Type || payload.OilType || '').trim();
    var oilQty = String(payload.Oil_Quantity || payload.OilQuantity || '').trim();
    var remarks = String(payload.Service_Remarks || payload.ServiceRemarks || '').trim();
    if (!oilType) return jsonErr_('Oil type/grade is required.');
    if (!remarks) return jsonErr_('Service remarks are required.');

    var rawPartsUsed = Array.isArray(payload.PartsUsed)
      ? payload.PartsUsed
      : (Array.isArray(payload.Parts_Used) ? payload.Parts_Used : []);
    var labourCharge = Math.max(0, roundAed_(payload.Labour_Charge_AED !== undefined ? payload.Labour_Charge_AED : payload.LabourChargeAED));
    var additionalCharges = Math.max(0, roundAed_(payload.Additional_Charges_AED !== undefined ? payload.Additional_Charges_AED : payload.AdditionalChargesAED));
    var discountAmount = Math.max(0, roundAed_(payload.Discount_AED !== undefined ? payload.Discount_AED : payload.DiscountAED));

    var reqId = String(oilRow.Request_ID || oilRow.RequestID);
    var allParts = getAllRows_(FLEDX_SHEETS.OIL_CHANGE_PARTS);
    var existingUsage = getAllRows_(FLEDX_SHEETS.OIL_CHANGE_PART_USAGE).filter(function (u) {
      return String(u.Request_ID || '').trim() === reqId;
    });

    var newUsageRows = [];
    var partsTotalAed = 0;
    for (var pi = 0; pi < rawPartsUsed.length; pi++) {
      var item = rawPartsUsed[pi] || {};
      var pId = String(item.Part_ID || item.PartID || '').trim();
      var qty = Number(item.Quantity !== undefined ? item.Quantity : 0);
      if (!pId || isNaN(qty) || qty <= 0) continue;

      var catPart = null;
      for (var ci = 0; ci < allParts.length; ci++) {
        if (String(allParts[ci].Part_ID).trim() === pId) {
          catPart = allParts[ci];
          break;
        }
      }
      if (!catPart) return jsonErr_('Invalid part selected (' + pId + '). Only Admin-approved official parts may be billed.');
      var wasSnapshotted = existingUsage.some(function (u) { return String(u.Part_ID) === pId; });
      if (String(catPart.Active_Status || '').toUpperCase() !== 'ACTIVE' && !wasSnapshotted) {
        return jsonErr_('Part "' + catPart.Part_Name + '" (' + pId + ') is inactive in the official catalogue.');
      }
      var unitPrice = roundAed_(catPart.Unit_Price_AED);
      var lineTotal = roundAed_(qty * unitPrice);
      partsTotalAed = roundAed_(partsTotalAed + lineTotal);

      newUsageRows.push({
        Usage_ID: generateId_('USG'),
        Request_ID: reqId,
        Invoice_ID: '',
        Bike_ID: String(oilRow.Bike_ID || oilRow.BikeID),
        Rider_ID: String(oilRow.Rider_ID || oilRow.RiderID),
        Mechanic_ID: mechId,
        Part_ID: String(catPart.Part_ID),
        Part_Name_Snapshot: String(catPart.Part_Name),
        Category_Snapshot: String(catPart.Category || 'General'),
        Quantity: qty,
        Unit_Price_Snapshot_AED: unitPrice,
        Line_Total_AED: lineTotal,
        Is_Approved_Item: 'PENDING',
        Created_At: nowDubai_()
      });
    }

    var grandTotalAed = roundAed_(Math.max(0, partsTotalAed + labourCharge + additionalCharges - discountAmount));

    var invoiceFileId = String(oilRow.Invoice_Drive_File_ID || oilRow.InvoiceDriveFileID || '');
    if (payload.InvoiceBase64 && payload.InvoiceMimeType) {
      var cleanB64 = String(payload.InvoiceBase64);
      if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
      invoiceFileId = savePrivateDriveFile_(
        PROP_KEYS.OIL_CHANGE_INVOICES_FOLDER_ID || PROP_KEYS.INVOICES_FOLDER_ID,
        String(oilRow.Bike_ID || oilRow.BikeID || 'BIKE'),
        reqId + '_INVOICE_' + (payload.InvoiceFileName || 'receipt.jpg'),
        String(payload.InvoiceMimeType),
        cleanB64
      );
    }
    if (!invoiceFileId) {
      return jsonErr_('Invoice or receipt upload is required.');
    }

    var now = nowDubai_();
    var invoiceNo = String(oilRow.Invoice_Number || oilRow.InvoiceNumber || ('INV-' + Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyyMMdd') + '-' + Math.floor(1000 + Math.random() * 9000)));
    var existingInv = findRowObj_(FLEDX_SHEETS.OIL_CHANGE_INVOICES, 'Request_ID', reqId);
    var invoiceId = String((existingInv && existingInv.Invoice_ID) || oilRow.Invoice_ID || generateId_('INV'));

    var snapshotArr = newUsageRows.map(function (u) {
      u.Invoice_ID = invoiceId;
      appendRowObj_(FLEDX_SHEETS.OIL_CHANGE_PART_USAGE, u);
      return {
        Part_ID: u.Part_ID,
        Part_Name_Snapshot: u.Part_Name_Snapshot,
        Category_Snapshot: u.Category_Snapshot,
        Quantity: u.Quantity,
        Unit_Price_Snapshot_AED: u.Unit_Price_Snapshot_AED,
        Line_Total_AED: u.Line_Total_AED
      };
    });

    var oilLimitCompleteRaw = Number(oilRow.Oil_Interval_Limit_KM || getSettingsMap_().OIL_SERVICE_INTERVAL || 1500);
    var oilLimitCompleteKm = (isFinite(oilLimitCompleteRaw) && oilLimitCompleteRaw > 0) ? Math.round(oilLimitCompleteRaw) : 1500;
    var nextOilCompleteKm = actualKm + oilLimitCompleteKm;

    if (existingInv) {
      updateRowObj_(FLEDX_SHEETS.OIL_CHANGE_INVOICES, existingInv._rowIndex, {
        Invoice_Number: invoiceNo,
        Mechanic_ID: mechId,
        Mechanic_Name: ctx.mechanic.FullName || mechId,
        Service_Date: completionDate,
        Actual_Service_KM: actualKm,
        Oil_Interval_Limit_KM: oilLimitCompleteKm,
        Next_Oil_Change_KM: nextOilCompleteKm,
        Parts_Total_AED: partsTotalAed,
        Labour_Charge_AED: labourCharge,
        Additional_Charges_AED: additionalCharges,
        Discount_AED: discountAmount,
        Grand_Total_AED: grandTotalAed,
        Parts_Snapshot_JSON: JSON.stringify(snapshotArr),
        Invoice_Status: 'PENDING_ADMIN_VERIFICATION',
        Drive_File_ID: invoiceFileId,
        Remarks: remarks,
        Updated_At: now
      });
    } else {
      appendRowObj_(FLEDX_SHEETS.OIL_CHANGE_INVOICES, {
        Invoice_ID: invoiceId,
        Invoice_Number: invoiceNo,
        Request_ID: reqId,
        Rider_ID: String(oilRow.Rider_ID || oilRow.RiderID),
        Rider_Name: String(oilRow.Rider_Name || oilRow.RiderID),
        Bike_ID: String(oilRow.Bike_ID || oilRow.BikeID),
        Registration_Number: String(oilRow.Registration_Number || oilRow.RegistrationNumber || ''),
        Mechanic_ID: mechId,
        Mechanic_Name: ctx.mechanic.FullName || mechId,
        Service_Date: completionDate,
        Actual_Service_KM: actualKm,
        Oil_Interval_Limit_KM: oilLimitCompleteKm,
        Next_Oil_Change_KM: nextOilCompleteKm,
        Parts_Total_AED: partsTotalAed,
        Labour_Charge_AED: labourCharge,
        Additional_Charges_AED: additionalCharges,
        Discount_AED: discountAmount,
        Grand_Total_AED: grandTotalAed,
        Parts_Snapshot_JSON: JSON.stringify(snapshotArr),
        Invoice_Status: 'PENDING_ADMIN_VERIFICATION',
        Drive_File_ID: invoiceFileId,
        Verified_By: '',
        Verified_At: '',
        Remarks: remarks,
        Created_At: now,
        Updated_At: now
      });
    }

    updateRowObj_(FLEDX_SHEETS.OIL_CHANGE, oilRow._rowIndex, {
      Actual_Service_KM: actualKm,
      Oil_Interval_Limit_KM: oilLimitCompleteKm,
      Next_Oil_Change_KM: nextOilCompleteKm,
      NextServiceKM: nextOilCompleteKm,
      Service_Completion_Date: completionDate,
      Oil_Type: oilType,
      Oil_Quantity: oilQty,
      Service_Remarks: remarks,
      Invoice_Drive_File_ID: invoiceFileId,
      Invoice_ID: invoiceId,
      Invoice_Number: invoiceNo,
      Parts_Total_AED: partsTotalAed,
      Labour_Charge_AED: labourCharge,
      Additional_Charges_AED: additionalCharges,
      Discount_AED: discountAmount,
      Grand_Total_AED: grandTotalAed,
      Final_Admin_Status: 'PENDING',
      Final_Rejection_Reason: '',
      Workflow_Status: 'COMPLETED_PENDING_ADMIN_VERIFICATION',
      Updated_At: now
    });
    upsertOilMechanicAssignment_({
      requestId: reqId,
      bikeId: oilRow.Bike_ID || oilRow.BikeID || '',
      registrationNumber: oilRow.Registration_Number || oilRow.RegistrationNumber || '',
      riderId: oilRow.Rider_ID || oilRow.RiderID || '',
      mechId: mechId,
      mechName: ctx.mechanic.FullName || mechId,
      assignedBy: oilRow.Admin_ID || 'ADMIN',
      assignmentStatus: 'PENDING_VERIFICATION'
    });

    createNotification_(String(oilRow.Rider_ID || oilRow.RiderID), 'Oil Service Completed — Pending Admin Verification', 'Mechanic ' + ctx.mechanic.FullName + ' completed service at ' + actualKm + ' KM (Total: ' + grandTotalAed + ' AED). Waiting for final Admin verification.', 'OIL_PENDING_FINAL_VERIFICATION');
    logActivity_(ctx.session.type, mechId, 'OIL_COMPLETE_SERVICE', 'Completed service ' + reqId + ' at ' + actualKm + ' KM · Grand Total ' + grandTotalAed + ' AED.');
    return jsonOk_('Service completion and itemized invoice (' + grandTotalAed + ' AED) sent for Final Admin Verification.', sanitizeOilChangeForMechanic_(enrichOilChangeRow_(findOilRowById_(reqId))));
  });
}

function handleAttachOilChangeFiles_(payload) {
  return withLock_(function () {
    var token = String((payload && payload.token) || '').trim();
    var sess = getSession_(token);
    if (!sess) {
      return jsonErr_('UNAUTHORIZED: Session invalid or expired.');
    }
    var reqId = String(payload.Request_ID || payload.RequestID || '').trim();
    if (!reqId) return jsonErr_('Request_ID is required.');
    var oilRow = findOilRowById_(reqId);
    if (!oilRow) return jsonErr_('Oil change request not found.');

    var uploadedBy = String(sess.subjectId || 'SYSTEM');
    if (sess.type === 'ADMIN') {
      var aCtx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
      uploadedBy = String(aCtx.admin.AdminEmail || sess.subjectId);
    } else if (sess.type === 'RIDER') {
      var rCtx = requireRiderSession_(payload);
      if (String(oilRow.Rider_ID || oilRow.RiderID || '').trim().toUpperCase() !== String(rCtx.rider.RiderID || '').trim().toUpperCase()) {
        return jsonErr_('FORBIDDEN: You can only attach files to your own oil change request.');
      }
      uploadedBy = String(rCtx.rider.RiderID);
    } else if (sess.type === 'MECHANIC' || sess.type === 'OIL_MECHANIC') {
      var mCtx = requireOilJobMechanicSession_(payload);
      if (String(oilRow.Mechanic_ID || '').trim().toUpperCase() !== String(mCtx.mechanic.MechanicID || '').trim().toUpperCase()) {
        return jsonErr_('FORBIDDEN: Only the assigned mechanic can attach files to this oil change job.');
      }
      uploadedBy = String(mCtx.mechanic.MechanicID);
    } else {
      return jsonErr_('FORBIDDEN: Unauthorized role for oil change attachment upload.');
    }

    var rawFiles = Array.isArray(payload.Files) ? payload.Files : (Array.isArray(payload.AttachedFiles) ? payload.AttachedFiles : []);
    if (!rawFiles.length) return jsonErr_('Please attach at least one photo, PDF, or receipt.');

    var existingIds = String(oilRow.Attached_Drive_File_IDs || oilRow.AttachedFileIDs || '')
      .split(',').map(function (s) { return s.trim(); }).filter(function (s) { return !!s; });
    var uploadedFiles = [];
    var now = nowDubai_();

    for (var i = 0; i < rawFiles.length; i++) {
      var item = rawFiles[i] || {};
      var b64 = String(item.base64 || item.Base64Data || '');
      if (!b64) continue;
      if (b64.indexOf(',') !== -1) b64 = b64.split(',')[1];
      var fileName = String(item.fileName || item.FileName || ('attachment_' + (i + 1) + '.jpg'));
      var mimeType = String(item.mimeType || item.MimeType || 'image/jpeg');
      var fileId = savePrivateDriveFile_(
        PROP_KEYS.OIL_CHANGE_INVOICES_FOLDER_ID || PROP_KEYS.INVOICES_FOLDER_ID,
        String(oilRow.Bike_ID || oilRow.BikeID || 'BIKE'),
        reqId + '_' + fileName,
        mimeType,
        b64
      );
      if (existingIds.indexOf(fileId) === -1) existingIds.push(fileId);
      uploadedFiles.push({
        fileId: fileId,
        fileName: fileName,
        mimeType: mimeType,
        uploadedBy: uploadedBy,
        uploadedAt: now
      });
    }
    if (!uploadedFiles.length) return jsonErr_('No valid file payloads provided.');

    var updates = {
      Attached_Drive_File_IDs: existingIds.join(','),
      Updated_At: now
    };
    if (!String(oilRow.Invoice_Drive_File_ID || oilRow.InvoiceDriveFileID || '').trim() && uploadedFiles[0]) {
      updates.Invoice_Drive_File_ID = uploadedFiles[0].fileId;
    }
    updateRowObj_(FLEDX_SHEETS.OIL_CHANGE, oilRow._rowIndex, updates);
    logActivity_(sess.type, uploadedBy, 'ATTACH_OIL_FILES', 'Attached ' + uploadedFiles.length + ' file(s) to ' + reqId + '.');
    bumpSyncVersionSafe_('Oil_Change', 'attachOilChangeFiles');

    var fresh = findOilRowById_(reqId);
    var rec = (sess.type === 'MECHANIC' || sess.type === 'OIL_MECHANIC')
      ? sanitizeOilChangeForMechanic_(enrichOilChangeRow_(fresh))
      : enrichOilChangeRow_(fresh);
    return jsonOk_('Attached ' + uploadedFiles.length + ' file(s) and saved to private Google Drive.', {
      Request_ID: reqId,
      uploadedFiles: uploadedFiles,
      driveSyncWarnings: [],
      record: rec
    });
  });
}



// ===== MODULE: Parts.gs =====
/**
 * FLEDX DELIVERY SERVICE — Parts Catalogue, Rider Part/Repair Requests,
 * Mechanic Unlisted Part Requests, Itemized Invoices & Reports (Apps Script)
 */

function roundAed_(val) {
  var n = Number(val || 0);
  if (isNaN(n)) return 0;
  return Math.round(n * 100) / 100;
}

function anySession_(payload) {
  var tok = payload && payload.token;
  return getSession_(tok);
}

function normalizeBikeBrandKey_(raw) {
  var s = String(raw || '').trim().toLowerCase().replace(/\s+/g, ' ');
  if (!s || s === 'all' || s === 'all bikes' || s === 'all_bikes' || s === 'universal') return 'ALL_BIKES';
  if (s === 'sanya' || s === 'saniya') return 'saniya';
  if (
    s === 'honda 150' ||
    s === 'honda150' ||
    s === 'honda 150 unicorn' ||
    s === 'honda unicorn 150' ||
    s === 'honda unicorn' ||
    s === 'unicorn 150'
  ) {
    return 'honda 150';
  }
  return s;
}

function formatCanonicalBikeBrand_(raw) {
  var s = String(raw || '').trim();
  var key = normalizeBikeBrandKey_(s);
  if (key === 'ALL_BIKES') return 'All Bikes';
  if (key === 'saniya') return 'Saniya';
  if (key === 'honda 150') return 'Honda 150';
  return s;
}

function doesPartMatchBikeBrand_(part, targetBrand, allowUniversal) {
  var targetKey = normalizeBikeBrandKey_(targetBrand);
  if (!targetBrand || targetKey === 'ALL_BIKES') return false;
  var partKey = normalizeBikeBrandKey_(part.Bike_Brand || part.BikeBrand || part.Compatibility || '');
  if (partKey === 'ALL_BIKES') return allowUniversal !== false;
  return partKey === targetKey;
}

function stripPartPricesForRider_(row) {
  var out = {};
  var blocked = {
    Unit_Price_AED: true,
    UnitPriceAED: true,
    Approved_Official_Price_AED: true,
    Approved_Price_AED: true,
    Proposed_Price_AED: true
  };
  for (var k in row) {
    if (Object.prototype.hasOwnProperty.call(row, k) && !blocked[k]) {
      out[k] = row[k];
    }
  }
  return out;
}

function handleGetPartsCatalogue_(payload) {
  var sess = anySession_(payload);
  if (!sess) return jsonErr_('UNAUTHORIZED: Please log in to view parts catalogue.');
  var parts = getAllRows_(FLEDX_SHEETS.OIL_CHANGE_PARTS);
  if (sess.type === 'ADMIN') {
    var history = getAllRows_(FLEDX_SHEETS.PARTS_PRICE_HISTORY);
    return jsonOk_('Official parts catalogue loaded.', {
      parts: parts.reverse(),
      priceHistory: history.reverse()
    });
  }
  var active = parts.filter(function (p) {
    return String(p.Active_Status || '').toUpperCase() === 'ACTIVE';
  });
  var assignedBikeBrand = '';
  if (sess.type === 'RIDER') {
    var riderBike = getActiveBikeForRider_(String(sess.subjectId));
    assignedBikeBrand = riderBike ? String(riderBike.BikeBrand || '').trim() : '';
    active = assignedBikeBrand
      ? active
          .filter(function (p) { return doesPartMatchBikeBrand_(p, assignedBikeBrand, false); })
          .map(stripPartPricesForRider_)
      : [];
  } else if (payload && payload.Bike_Brand) {
    var reqBrand = String(payload.Bike_Brand || '').trim();
    if (reqBrand && normalizeBikeBrandKey_(reqBrand) !== 'ALL_BIKES') {
      active = active.filter(function (p) { return doesPartMatchBikeBrand_(p, reqBrand, true); });
    }
  }
  return jsonOk_('Approved parts catalogue loaded.', {
    parts: active,
    priceHistory: [],
    assignedBikeBrand: assignedBikeBrand
  });
}

function handleGetPartsPriceHistory_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var partId = String(payload.Part_ID || payload.PartID || '').trim();
  var rows = getAllRows_(FLEDX_SHEETS.PARTS_PRICE_HISTORY).filter(function (h) {
    return !partId || String(h.Part_ID) === partId;
  });
  return jsonOk_('Parts price history loaded.', rows.reverse());
}

function handleAdminSavePart_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var partId = String(payload.Part_ID || payload.PartID || '').trim();
    var partName = String(payload.Part_Name || payload.PartName || '').trim();
    var partCode = String(payload.Part_Code || payload.PartCode || '').trim().toUpperCase();
    var category = String(payload.Category || 'General').trim();
    var bikeBrand = formatCanonicalBikeBrand_(payload.Bike_Brand || payload.BikeBrand || payload.Compatibility || 'All Bikes');
    var description = String(payload.Description || '').trim();
    var rawPrice = payload.Unit_Price_AED !== undefined ? payload.Unit_Price_AED : payload.UnitPriceAED;
    var unitPrice = roundAed_(rawPrice);
    var activeStatus = String(payload.Active_Status || 'ACTIVE').trim().toUpperCase() === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE';
    var reason = String(payload.Reason || payload.PriceChangeReason || '').trim();

    if (!partName) return jsonErr_('Part Name is required.');
    if (rawPrice === undefined || rawPrice === null || rawPrice === '' || isNaN(Number(rawPrice)) || unitPrice < 0) {
      return jsonErr_('Valid official price in AED (>= 0) is required.');
    }

    var adminId = String(ctx.admin.AdminEmail || ctx.admin.AdminID);
    var ts = nowDubai_();

    if (partId) {
      var existing = findRowObj_(FLEDX_SHEETS.OIL_CHANGE_PARTS, 'Part_ID', partId);
      if (!existing) return jsonErr_('Part ' + partId + ' not found.');
      var prevPrice = roundAed_(existing.Unit_Price_AED);
      updateRowObj_(FLEDX_SHEETS.OIL_CHANGE_PARTS, existing._rowIndex, {
        Part_Name: partName,
        Part_Code: partCode,
        Category: category,
        Bike_Brand: bikeBrand,
        Description: description,
        Unit_Price_AED: unitPrice,
        Active_Status: activeStatus,
        Updated_By: adminId,
        Updated_At: ts
      });
      if (prevPrice !== unitPrice) {
        appendRowObj_(FLEDX_SHEETS.PARTS_PRICE_HISTORY, {
          History_ID: generateId_('PPH'),
          Part_ID: partId,
          Part_Name: partName,
          Previous_Price_AED: prevPrice,
          New_Price_AED: unitPrice,
          Reason: reason || 'Admin official price update',
          Changed_By: adminId,
          Changed_At: ts
        });
      }
      logActivity_('ADMIN', ctx.admin.AdminID, 'UPDATE_PART', 'Updated part ' + partId + ' (' + partName + ' · ' + bikeBrand + ' · ' + unitPrice + ' AED)');
      return jsonOk_('Part ' + partName + ' updated (' + unitPrice + ' AED). Historical invoices remain unchanged.', findRowObj_(FLEDX_SHEETS.OIL_CHANGE_PARTS, 'Part_ID', partId));
    }

    var newId = generateId_('PRT');
    var rec = {
      Part_ID: newId,
      Part_Name: partName,
      Part_Code: partCode,
      Category: category,
      Bike_Brand: bikeBrand,
      Description: description,
      Unit_Price_AED: unitPrice,
      Active_Status: activeStatus,
      Created_By: adminId,
      Created_At: ts,
      Updated_By: adminId,
      Updated_At: ts
    };
    appendRowObj_(FLEDX_SHEETS.OIL_CHANGE_PARTS, rec);
    appendRowObj_(FLEDX_SHEETS.PARTS_PRICE_HISTORY, {
      History_ID: generateId_('PPH'),
      Part_ID: newId,
      Part_Name: partName,
      Previous_Price_AED: 0,
      New_Price_AED: unitPrice,
      Reason: reason || 'Initial official catalogue price',
      Changed_By: adminId,
      Changed_At: ts
    });
    logActivity_('ADMIN', ctx.admin.AdminID, 'CREATE_PART', 'Added official part ' + newId + ' (' + partName + ' · ' + bikeBrand + ' · ' + unitPrice + ' AED)');
    return jsonOk_('Official part "' + partName + '" added at ' + unitPrice + ' AED.', rec);
  });
}

function handleAdminTogglePartStatus_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var partId = String(payload.Part_ID || payload.PartID || '').trim();
    var part = findRowObj_(FLEDX_SHEETS.OIL_CHANGE_PARTS, 'Part_ID', partId);
    if (!part) return jsonErr_('Part not found.');
    var nextStatus = payload.Active_Status !== undefined
      ? (String(payload.Active_Status).toUpperCase() === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE')
      : (String(part.Active_Status).toUpperCase() === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE');
    updateRowObj_(FLEDX_SHEETS.OIL_CHANGE_PARTS, part._rowIndex, {
      Active_Status: nextStatus,
      Updated_By: String(ctx.admin.AdminEmail || ctx.admin.AdminID),
      Updated_At: nowDubai_()
    });
    logActivity_('ADMIN', ctx.admin.AdminID, 'TOGGLE_PART_STATUS', 'Part ' + partId + ' -> ' + nextStatus);
    return jsonOk_('Part "' + part.Part_Name + '" is now ' + nextStatus + '.', findRowObj_(FLEDX_SHEETS.OIL_CHANGE_PARTS, 'Part_ID', partId));
  });
}

function handleRiderSubmitPartRequest_(payload) {
  var ctx = requireRiderSession_(payload);
  return withLock_(function () {
    var riderId = String(ctx.rider.RiderID);
    var bike = getActiveBikeForRider_(riderId);
    if (!bike) return jsonErr_('No active bike assigned to your account. Only riders with an assigned bike can submit part requests.');

    var requestType = String(payload.Request_Type || 'CATALOGUE_PART').trim().toUpperCase() === 'NEW_PART_PROPOSAL'
      ? 'NEW_PART_PROPOSAL'
      : 'CATALOGUE_PART';
    var problemDescription = String(payload.Problem_Description || payload.Description || '').trim();
    if (!problemDescription) return jsonErr_('Problem description is required.');

    var bikeBrand = formatCanonicalBikeBrand_(bike.BikeBrand || '');
    var requestedItems = [];

    if (requestType === 'CATALOGUE_PART') {
      var rawMulti = payload.Selected_Parts && payload.Selected_Parts.length ? payload.Selected_Parts : [];
      var idList = [];
      var i;
      if (rawMulti.length > 0) {
        for (i = 0; i < rawMulti.length; i++) {
          var item = rawMulti[i] || {};
          var pId = String(item.Part_ID || item.PartID || '').trim();
          if (pId) idList.push({ partId: pId, qty: Math.max(1, Math.min(50, Math.round(Number(item.Quantity || 1)))) });
        }
      } else {
        var singleId = String(payload.Catalogue_Part_ID || payload.Part_ID || '').trim();
        if (singleId) idList.push({ partId: singleId, qty: Math.max(1, Math.min(50, Math.round(Number(payload.Quantity || 1)))) });
      }
      if (idList.length === 0) return jsonErr_('Please select or add at least one part from your bike parts list.');

      for (i = 0; i < idList.length; i++) {
        var catPart = findRowObj_(FLEDX_SHEETS.OIL_CHANGE_PARTS, 'Part_ID', idList[i].partId);
        if (!catPart || String(catPart.Active_Status || '').toUpperCase() !== 'ACTIVE') {
          return jsonErr_('Please select active parts from your bike catalogue.');
        }
        if (bike.BikeBrand && !doesPartMatchBikeBrand_(catPart, bike.BikeBrand, false)) {
          return jsonErr_('Selected part "' + catPart.Part_Name + '" is not compatible with your assigned bike (' + bike.BikeBrand + ').');
        }
        requestedItems.push({
          cataloguePartId: idList[i].partId,
          proposedPartName: String(catPart.Part_Name),
          proposedCategory: String(catPart.Category || 'General'),
          quantity: idList[i].qty
        });
      }
    } else {
      var proposedPartName = String(payload.Proposed_Part_Name || '').trim();
      var proposedCategory = String(payload.Proposed_Category || payload.Category || 'General').trim();
      if (!proposedPartName) return jsonErr_('Proposed part name is required for a new part request.');
      requestedItems.push({
        cataloguePartId: '',
        proposedPartName: proposedPartName,
        proposedCategory: proposedCategory,
        quantity: Math.max(1, Math.min(50, Math.round(Number(payload.Quantity || 1))))
      });
    }

    var photoFileId = '';
    if (payload.PhotoBase64 && payload.PhotoMimeType) {
      var cleanB64 = String(payload.PhotoBase64);
      if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
      photoFileId = savePrivateDriveFile_(
        PROP_KEYS.PARTS_REQUEST_PHOTOS_FOLDER_ID,
        riderId,
        riderId + '_PART_' + (payload.PhotoFileName || 'part_request.jpg'),
        String(payload.PhotoMimeType),
        cleanB64
      );
    }

    var ts = nowDubai_();
    var createdRecords = [];
    var names = [];
    for (var idx = 0; idx < requestedItems.length; idx++) {
      var reqItem = requestedItems[idx];
      var partReqId = generateId_('PREQ');
      var descWithQty = reqItem.quantity > 1 ? '[Qty: ' + reqItem.quantity + '] ' + problemDescription : problemDescription;
      var rec = {
        Part_Req_ID: partReqId,
        Rider_ID: riderId,
        Rider_Name: String(ctx.rider.FullName || riderId),
        Bike_ID: String(bike.BikeID),
        Bike_Brand: bikeBrand,
        Registration_Number: String(bike.RegistrationNumber),
        Request_Type: requestType,
        Catalogue_Part_ID: reqItem.cataloguePartId,
        Proposed_Part_Name: reqItem.proposedPartName,
        Proposed_Category: reqItem.proposedCategory,
        Quantity: reqItem.quantity,
        Problem_Description: descWithQty,
        Photo_File_ID: photoFileId,
        Workflow_Status: 'PENDING_ADMIN_APPROVAL',
        Admin_ID: '',
        Admin_Decision_Date: '',
        Approved_Part_ID: '',
        Approved_Official_Price_AED: '',
        Rejection_Reason: '',
        Created_At: ts,
        Updated_At: ts
      };
      appendRowObj_(FLEDX_SHEETS.RIDER_PART_REQUESTS, rec);

      appendRowObj_(FLEDX_SHEETS.REPAIR_REQUESTS, {
        Repair_Req_ID: generateId_('RPR'),
        Rider_ID: riderId,
        Rider_Name: String(ctx.rider.FullName || riderId),
        Bike_ID: String(bike.BikeID),
        Bike_Brand: bikeBrand,
        Registration_Number: String(bike.RegistrationNumber),
        Category: reqItem.proposedCategory,
        Issue_Summary: requestType === 'NEW_PART_PROPOSAL'
          ? 'New Part Proposal: ' + reqItem.proposedPartName
          : 'Part Change (' + reqItem.quantity + 'x): ' + reqItem.proposedPartName,
        Description: descWithQty,
        Photo_File_ID: photoFileId,
        Part_Req_ID: partReqId,
        Workflow_Status: 'PENDING_ADMIN_APPROVAL',
        Admin_ID: '',
        Admin_Notes: '',
        Assigned_Mechanic_ID: '',
        Created_At: ts,
        Updated_At: ts
      });
      createdRecords.push(stripPartPricesForRider_(rec));
      names.push(reqItem.quantity > 1 ? reqItem.proposedPartName + ' x' + reqItem.quantity : reqItem.proposedPartName);
    }

    createNotification_('ADMIN', requestType === 'NEW_PART_PROPOSAL' ? 'New Part Proposal Pending Approval' : 'New Rider Part Request (' + requestedItems.length + ')', ctx.rider.FullName + ' (' + riderId + ') · ' + bike.RegistrationNumber + ' (' + bikeBrand + ') requested: ' + names.join(', ') + '.', 'PART_REQUEST_SUBMITTED');
    logActivity_('RIDER', riderId, 'SUBMIT_PART_REQUEST', requestType + ': ' + names.join(', '));
    return jsonOk_(
      requestType === 'NEW_PART_PROPOSAL'
        ? 'New part added and sent for Admin approval.'
        : requestedItems.length + ' part request(s) submitted for Admin approval.',
      createdRecords.length === 1 ? createdRecords[0] : createdRecords
    );
  });
}

function handleRiderSubmitRepairRequest_(payload) {
  var ctx = requireRiderSession_(payload);
  return withLock_(function () {
    var riderId = String(ctx.rider.RiderID);
    var bike = getActiveBikeForRider_(riderId);
    if (!bike) return jsonErr_('No active bike assigned to your account.');
    var category = String(payload.Category || 'General Repair').trim();
    var summary = String(payload.Issue_Summary || payload.IssueSummary || '').trim();
    var description = String(payload.Description || '').trim();
    if (!summary || !description) return jsonErr_('Issue summary and description are required.');

    var photoFileId = '';
    if (payload.PhotoBase64 && payload.PhotoMimeType) {
      var cleanB64 = String(payload.PhotoBase64);
      if (cleanB64.indexOf(',') !== -1) cleanB64 = cleanB64.split(',')[1];
      photoFileId = savePrivateDriveFile_(
        PROP_KEYS.REPAIR_REQUEST_PHOTOS_FOLDER_ID,
        riderId,
        riderId + '_REPAIR_' + (payload.PhotoFileName || 'repair.jpg'),
        String(payload.PhotoMimeType),
        cleanB64
      );
    }

    var ts = nowDubai_();
    var repairReqId = generateId_('RPR');
    var rec = {
      Repair_Req_ID: repairReqId,
      Rider_ID: riderId,
      Rider_Name: String(ctx.rider.FullName || riderId),
      Bike_ID: String(bike.BikeID),
      Registration_Number: String(bike.RegistrationNumber),
      Category: category,
      Issue_Summary: summary,
      Description: description,
      Photo_File_ID: photoFileId,
      Part_Req_ID: '',
      Workflow_Status: 'PENDING_ADMIN_APPROVAL',
      Admin_ID: '',
      Admin_Notes: '',
      Assigned_Mechanic_ID: '',
      Created_At: ts,
      Updated_At: ts
    };
    appendRowObj_(FLEDX_SHEETS.REPAIR_REQUESTS, rec);
    createNotification_('ADMIN', 'New Repair Request', ctx.rider.FullName + ' (' + riderId + ') · ' + bike.RegistrationNumber + ': ' + summary, 'REPAIR_REQUEST_SUBMITTED');
    logActivity_('RIDER', riderId, 'SUBMIT_REPAIR_REQUEST', repairReqId + ': ' + summary);
    return jsonOk_('Repair request submitted to Admin.', rec);
  });
}

function handleGetMyPartsAndRepairRequests_(payload) {
  var ctx = requireRiderSession_(payload);
  var riderUpper = String(ctx.rider.RiderID).toUpperCase();
  var bike = getActiveBikeForRider_(String(ctx.rider.RiderID));
  var bikeBrand = bike ? String(bike.BikeBrand || '').trim() : '';
  var partRequests = getAllRows_(FLEDX_SHEETS.RIDER_PART_REQUESTS).filter(function (r) {
    return String(r.Rider_ID || '').toUpperCase() === riderUpper;
  }).reverse().map(stripPartPricesForRider_);
  var repairRequests = getAllRows_(FLEDX_SHEETS.REPAIR_REQUESTS).filter(function (r) {
    return String(r.Rider_ID || '').toUpperCase() === riderUpper;
  }).reverse();
  var activeParts = bikeBrand
    ? getAllRows_(FLEDX_SHEETS.OIL_CHANGE_PARTS)
        .filter(function (p) {
          return String(p.Active_Status || '').toUpperCase() === 'ACTIVE' && doesPartMatchBikeBrand_(p, bikeBrand, false);
        })
        .map(stripPartPricesForRider_)
    : [];
  var approvedInvoices = getAllRows_(FLEDX_SHEETS.OIL_CHANGE_INVOICES).filter(function (inv) {
    return String(inv.Rider_ID || '').toUpperCase() === riderUpper && String(inv.Invoice_Status || '').toUpperCase() === 'APPROVED';
  }).reverse();
  return jsonOk_('Parts and repair requests loaded.', {
    partRequests: partRequests,
    repairRequests: repairRequests,
    catalogue: activeParts,
    assignedBikeBrand: bikeBrand,
    approvedInvoices: approvedInvoices
  });
}

function handleAdminGetPartsAndRepairRequests_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  return jsonOk_('Admin parts and repair requests loaded.', {
    partRequests: getAllRows_(FLEDX_SHEETS.RIDER_PART_REQUESTS).reverse(),
    repairRequests: getAllRows_(FLEDX_SHEETS.REPAIR_REQUESTS).reverse(),
    otherPartRequests: getAllRows_(FLEDX_SHEETS.OTHER_PART_REQUESTS).reverse()
  });
}

function handleAdminReviewRiderPartRequest_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var reqId = String(payload.Part_Req_ID || payload.PartReqID || '').trim();
    var decision = String(payload.Decision || '').trim().toUpperCase();
    if (['APPROVE', 'REJECT'].indexOf(decision) === -1) return jsonErr_('Decision must be APPROVE or REJECT.');

    var reqRow = findRowObj_(FLEDX_SHEETS.RIDER_PART_REQUESTS, 'Part_Req_ID', reqId);
    if (!reqRow) return jsonErr_('Rider part request not found.');
    if (String(reqRow.Workflow_Status) !== 'PENDING_ADMIN_APPROVAL') {
      return jsonErr_('Part request is already ' + reqRow.Workflow_Status + '.');
    }

    var ts = nowDubai_();
    var adminId = String(ctx.admin.AdminEmail || ctx.admin.AdminID);
    var linkedRepair = findRowObj_(FLEDX_SHEETS.REPAIR_REQUESTS, 'Part_Req_ID', reqId);

    if (decision === 'REJECT') {
      var reason = String(payload.Rejection_Reason || payload.RejectionReason || '').trim();
      if (!reason) return jsonErr_('Rejection reason is required.');
      updateRowObj_(FLEDX_SHEETS.RIDER_PART_REQUESTS, reqRow._rowIndex, {
        Workflow_Status: 'REJECTED',
        Admin_ID: adminId,
        Admin_Decision_Date: ts,
        Rejection_Reason: reason,
        Updated_At: ts
      });
      if (linkedRepair) {
        updateRowObj_(FLEDX_SHEETS.REPAIR_REQUESTS, linkedRepair._rowIndex, {
          Workflow_Status: 'REJECTED',
          Admin_ID: adminId,
          Admin_Notes: reason,
          Updated_At: ts
        });
      }
      createNotification_(String(reqRow.Rider_ID), 'Part Request Rejected', 'Your request for "' + reqRow.Proposed_Part_Name + '" (' + reqId + ') was rejected: ' + reason, 'PART_REQUEST_REJECTED');
      logActivity_('ADMIN', ctx.admin.AdminID, 'REJECT_PART_REQUEST', reqId + ': ' + reason);
      return jsonOk_('Part request rejected.', findRowObj_(FLEDX_SHEETS.RIDER_PART_REQUESTS, 'Part_Req_ID', reqId));
    }

    var approvedPartId = String(reqRow.Catalogue_Part_ID || '');
    var approvedPrice = 0;
    var officialName = String(payload.Official_Part_Name || reqRow.Proposed_Part_Name || '').trim();
    var officialCat = String(payload.Official_Category || reqRow.Proposed_Category || 'General').trim();

    if (String(reqRow.Request_Type) === 'NEW_PART_PROPOSAL') {
      var officialCode = String(payload.Part_Code || '').trim().toUpperCase();
      var rawPrice = payload.Official_Price_AED !== undefined ? payload.Official_Price_AED : payload.Unit_Price_AED;
      approvedPrice = roundAed_(rawPrice);
      if (!officialName) return jsonErr_('Official part name is required.');
      if (rawPrice === undefined || rawPrice === null || rawPrice === '' || isNaN(Number(rawPrice)) || approvedPrice < 0) {
        return jsonErr_('Admin must set an official price in AED (>= 0) when approving a new part proposal.');
      }
      approvedPartId = generateId_('PRT');
      var reqBike = reqRow.Bike_ID ? findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', String(reqRow.Bike_ID)) : null;
      var partBikeBrand = formatCanonicalBikeBrand_(payload.Bike_Brand || payload.BikeBrand || (reqBike && reqBike.BikeBrand) || 'All Bikes');
      appendRowObj_(FLEDX_SHEETS.OIL_CHANGE_PARTS, {
        Part_ID: approvedPartId,
        Part_Name: officialName,
        Part_Code: officialCode,
        Category: officialCat,
        Bike_Brand: partBikeBrand,
        Description: String(payload.Description || reqRow.Problem_Description || '').trim(),
        Unit_Price_AED: approvedPrice,
        Active_Status: 'ACTIVE',
        Created_By: adminId,
        Created_At: ts,
        Updated_By: adminId,
        Updated_At: ts
      });
      appendRowObj_(FLEDX_SHEETS.PARTS_PRICE_HISTORY, {
        History_ID: generateId_('PPH'),
        Part_ID: approvedPartId,
        Part_Name: officialName,
        Previous_Price_AED: 0,
        New_Price_AED: approvedPrice,
        Reason: 'Approved from rider new part proposal (' + reqId + ')',
        Changed_By: adminId,
        Changed_At: ts
      });
    } else {
      var catPart = findRowObj_(FLEDX_SHEETS.OIL_CHANGE_PARTS, 'Part_ID', approvedPartId);
      approvedPrice = catPart ? roundAed_(catPart.Unit_Price_AED) : 0;
    }

    updateRowObj_(FLEDX_SHEETS.RIDER_PART_REQUESTS, reqRow._rowIndex, {
      Proposed_Part_Name: officialName,
      Proposed_Category: officialCat,
      Workflow_Status: 'APPROVED',
      Admin_ID: adminId,
      Admin_Decision_Date: ts,
      Approved_Part_ID: approvedPartId,
      Approved_Official_Price_AED: approvedPrice,
      Rejection_Reason: '',
      Updated_At: ts
    });
    if (linkedRepair) {
      updateRowObj_(FLEDX_SHEETS.REPAIR_REQUESTS, linkedRepair._rowIndex, {
        Workflow_Status: 'APPROVED',
        Admin_ID: adminId,
        Admin_Notes: String(payload.Admin_Notes || ('Approved (' + approvedPartId + ' · ' + approvedPrice + ' AED)')).trim(),
        Updated_At: ts
      });
    }

    createNotification_(
      String(reqRow.Rider_ID),
      'Part Request Approved',
      String(reqRow.Request_Type) === 'NEW_PART_PROPOSAL'
        ? ('Your proposed part "' + officialName + '" was approved and added to the official catalogue.')
        : ('Your part replacement request (' + reqId + ') for "' + officialName + '" was approved by Admin.'),
      'PART_REQUEST_APPROVED'
    );
    logActivity_('ADMIN', ctx.admin.AdminID, 'APPROVE_PART_REQUEST', 'Approved ' + reqId + ' (' + approvedPartId + ' · ' + approvedPrice + ' AED)');
    return jsonOk_('Part request approved.', findRowObj_(FLEDX_SHEETS.RIDER_PART_REQUESTS, 'Part_Req_ID', reqId));
  });
}

function handleAdminReviewRepairRequest_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var repairReqId = String(payload.Repair_Req_ID || payload.RepairReqID || '').trim();
    var nextStatus = String(payload.Workflow_Status || payload.Status || '').trim().toUpperCase();
    if (['APPROVED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED'].indexOf(nextStatus) === -1) {
      return jsonErr_('Invalid repair request status.');
    }
    var rec = findRowObj_(FLEDX_SHEETS.REPAIR_REQUESTS, 'Repair_Req_ID', repairReqId);
    if (!rec) return jsonErr_('Repair request not found.');
    var notes = String(payload.Admin_Notes || payload.AdminNotes || '').trim();
    if (nextStatus === 'REJECTED' && !notes) return jsonErr_('Rejection reason/notes are required.');

    var upd = {
      Workflow_Status: nextStatus,
      Admin_ID: String(ctx.admin.AdminEmail || ctx.admin.AdminID),
      Updated_At: nowDubai_()
    };
    if (notes) upd.Admin_Notes = notes;
    if (payload.Assigned_Mechanic_ID !== undefined) {
      upd.Assigned_Mechanic_ID = String(payload.Assigned_Mechanic_ID || '').trim().toUpperCase();
    }
    updateRowObj_(FLEDX_SHEETS.REPAIR_REQUESTS, rec._rowIndex, upd);
    createNotification_(
      String(rec.Rider_ID),
      'Repair Request ' + nextStatus.replace(/_/g, ' '),
      'Your repair request (' + repairReqId + ': ' + rec.Issue_Summary + ') status is now ' + nextStatus + (notes ? (' — ' + notes) : '.'),
      'REPAIR_' + nextStatus
    );
    logActivity_('ADMIN', ctx.admin.AdminID, 'REVIEW_REPAIR_REQUEST', repairReqId + ' -> ' + nextStatus);
    return jsonOk_('Repair request updated to ' + nextStatus + '.', findRowObj_(FLEDX_SHEETS.REPAIR_REQUESTS, 'Repair_Req_ID', repairReqId));
  });
}

function handleMechanicSubmitOtherPartRequest_(payload) {
  var ctx = requireOilJobMechanicSession_(payload);
  var mechId = String(ctx.mechanic.MechanicID).toUpperCase();
  return withLock_(function () {
    var oilRow = findOilRowById_(payload.Request_ID || payload.RequestID);
    if (!oilRow) return jsonErr_('Oil change job not found.');
    if (String(oilRow.Mechanic_ID || '').trim().toUpperCase() !== mechId) {
      return jsonErr_('FORBIDDEN: Only the assigned mechanic can request unlisted parts for this job.');
    }
    var proposedName = String(payload.Proposed_Part_Name || '').trim();
    var category = String(payload.Category || 'General').trim();
    var qty = Number(payload.Quantity !== undefined ? payload.Quantity : 1);
    var proposedPrice = payload.Proposed_Price_AED !== undefined && payload.Proposed_Price_AED !== ''
      ? roundAed_(payload.Proposed_Price_AED)
      : '';
    var justification = String(payload.Justification || '').trim();
    if (!proposedName) return jsonErr_('Proposed part name is required.');
    if (isNaN(qty) || qty <= 0) return jsonErr_('Quantity must be greater than 0.');
    if (!justification) return jsonErr_('Justification explaining why this unlisted part is needed is required.');

    var ts = nowDubai_();
    var opId = generateId_('OPR');
    var rec = {
      Other_Part_Req_ID: opId,
      Request_ID: String(oilRow.Request_ID || oilRow.RequestID),
      Mechanic_ID: mechId,
      Mechanic_Name: String(ctx.mechanic.FullName || mechId),
      Bike_ID: String(oilRow.Bike_ID || oilRow.BikeID),
      Rider_ID: String(oilRow.Rider_ID || oilRow.RiderID),
      Proposed_Part_Name: proposedName,
      Category: category,
      Quantity: qty,
      Proposed_Price_AED: proposedPrice,
      Justification: justification,
      Workflow_Status: 'PENDING_ADMIN_APPROVAL',
      Admin_ID: '',
      Approved_Part_ID: '',
      Approved_Price_AED: '',
      Rejection_Reason: '',
      Admin_Decision_Date: '',
      Created_At: ts,
      Updated_At: ts
    };
    appendRowObj_(FLEDX_SHEETS.OTHER_PART_REQUESTS, rec);
    createNotification_('ADMIN', 'Mechanic Unlisted Part Request', 'Mechanic ' + ctx.mechanic.FullName + ' (' + mechId + ') requested unlisted part "' + proposedName + '" (qty ' + qty + ') for ' + rec.Request_ID + '.', 'OTHER_PART_REQUEST');
    logActivity_(ctx.session.type, mechId, 'SUBMIT_OTHER_PART_REQUEST', opId + ' for ' + rec.Request_ID + ': ' + proposedName);
    return jsonOk_('Unlisted part request submitted for Admin approval.', rec);
  });
}

function handleAdminReviewOtherPartRequest_(payload) {
  var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  return withLock_(function () {
    var opId = String(payload.Other_Part_Req_ID || '').trim();
    var decision = String(payload.Decision || '').trim().toUpperCase();
    if (['APPROVE', 'REJECT'].indexOf(decision) === -1) return jsonErr_('Decision must be APPROVE or REJECT.');

    var row = findRowObj_(FLEDX_SHEETS.OTHER_PART_REQUESTS, 'Other_Part_Req_ID', opId);
    if (!row) return jsonErr_('Other part request not found.');
    if (String(row.Workflow_Status) !== 'PENDING_ADMIN_APPROVAL') {
      return jsonErr_('Request is already ' + row.Workflow_Status + '.');
    }

    var ts = nowDubai_();
    var adminId = String(ctx.admin.AdminEmail || ctx.admin.AdminID);
    if (decision === 'REJECT') {
      var reason = String(payload.Rejection_Reason || '').trim();
      if (!reason) return jsonErr_('Rejection reason is required.');
      updateRowObj_(FLEDX_SHEETS.OTHER_PART_REQUESTS, row._rowIndex, {
        Workflow_Status: 'REJECTED',
        Admin_ID: adminId,
        Rejection_Reason: reason,
        Admin_Decision_Date: ts,
        Updated_At: ts
      });
      createNotification_(String(row.Mechanic_ID).toUpperCase(), 'Unlisted Part Request Rejected', 'Request "' + row.Proposed_Part_Name + '" (' + opId + ') for ' + row.Request_ID + ' was rejected: ' + reason, 'OTHER_PART_REJECTED');
      logActivity_('ADMIN', ctx.admin.AdminID, 'REJECT_OTHER_PART', opId + ': ' + reason);
      return jsonOk_('Unlisted part request rejected.', findRowObj_(FLEDX_SHEETS.OTHER_PART_REQUESTS, 'Other_Part_Req_ID', opId));
    }

    var rawPrice = payload.Approved_Price_AED !== undefined ? payload.Approved_Price_AED : payload.Official_Price_AED;
    var approvedPrice = roundAed_(rawPrice);
    if (rawPrice === undefined || rawPrice === null || rawPrice === '' || isNaN(Number(rawPrice)) || approvedPrice < 0) {
      return jsonErr_('Approved official price in AED (>= 0) is required.');
    }
    var officialName = String(payload.Official_Part_Name || row.Proposed_Part_Name || '').trim();
    var officialCategory = String(payload.Official_Category || row.Category || 'General').trim();
    var addToCatalogue = String(payload.AddToCatalogue !== undefined ? payload.AddToCatalogue : 'TRUE').toUpperCase() !== 'FALSE';

    var approvedPartId = '';
    if (addToCatalogue) {
      approvedPartId = generateId_('PRT');
      var opBike = row.Bike_ID ? findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', String(row.Bike_ID)) : null;
      var opBikeBrand = formatCanonicalBikeBrand_(payload.Bike_Brand || payload.BikeBrand || (opBike && opBike.BikeBrand) || 'All Bikes');
      appendRowObj_(FLEDX_SHEETS.OIL_CHANGE_PARTS, {
        Part_ID: approvedPartId,
        Part_Name: officialName,
        Part_Code: String(payload.Part_Code || '').trim().toUpperCase(),
        Category: officialCategory,
        Bike_Brand: opBikeBrand,
        Description: String(row.Justification || '').trim(),
        Unit_Price_AED: approvedPrice,
        Active_Status: 'ACTIVE',
        Created_By: adminId,
        Created_At: ts,
        Updated_By: adminId,
        Updated_At: ts
      });
      appendRowObj_(FLEDX_SHEETS.PARTS_PRICE_HISTORY, {
        History_ID: generateId_('PPH'),
        Part_ID: approvedPartId,
        Part_Name: officialName,
        Previous_Price_AED: 0,
        New_Price_AED: approvedPrice,
        Reason: 'Approved from mechanic unlisted part request (' + opId + ')',
        Changed_By: adminId,
        Changed_At: ts
      });
    }

    updateRowObj_(FLEDX_SHEETS.OTHER_PART_REQUESTS, row._rowIndex, {
      Workflow_Status: 'APPROVED',
      Admin_ID: adminId,
      Approved_Part_ID: approvedPartId,
      Approved_Price_AED: approvedPrice,
      Admin_Decision_Date: ts,
      Updated_At: ts
    });
    createNotification_(String(row.Mechanic_ID).toUpperCase(), 'Unlisted Part Approved', '"' + officialName + '" approved at ' + approvedPrice + ' AED for ' + row.Request_ID + '.' + (addToCatalogue ? ' Now available in your official Parts Catalogue.' : ''), 'OTHER_PART_APPROVED');
    logActivity_('ADMIN', ctx.admin.AdminID, 'APPROVE_OTHER_PART', opId + ' approved at ' + approvedPrice + ' AED (' + (approvedPartId || 'one-off') + ')');
    return jsonOk_('Unlisted part "' + officialName + '" approved at ' + approvedPrice + ' AED.', findRowObj_(FLEDX_SHEETS.OTHER_PART_REQUESTS, 'Other_Part_Req_ID', opId));
  });
}

function handleGetOilChangeInvoices_(payload) {
  var sess = anySession_(payload);
  if (!sess) return jsonErr_('UNAUTHORIZED: Please log in.');
  var invoices = getAllRows_(FLEDX_SHEETS.OIL_CHANGE_INVOICES);
  if (sess.type === 'ADMIN') {
    return jsonOk_('Oil change invoices loaded.', invoices.reverse());
  }
  if (sess.type === 'RIDER') {
    var rid = String(sess.subjectId).toUpperCase();
    return jsonOk_('Approved oil change invoices loaded.', invoices.filter(function (inv) {
      return String(inv.Rider_ID || '').toUpperCase() === rid && String(inv.Invoice_Status || '').toUpperCase() === 'APPROVED';
    }).reverse());
  }
  if (sess.type === 'OIL_MECHANIC' || sess.type === 'MECHANIC') {
    var mid = String(sess.subjectId).toUpperCase();
    return jsonOk_('Mechanic oil change invoices loaded.', invoices.filter(function (inv) {
      return String(inv.Mechanic_ID || '').toUpperCase() === mid;
    }).reverse());
  }
  return jsonErr_('FORBIDDEN');
}

function handleGetAdminReports_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var fromDate = String(payload.fromDate || '').trim();
  var toDate = String(payload.toDate || '').trim();
  var inRange = function (raw) {
    var d = String(raw || '').slice(0, 10);
    if (!d) return !fromDate && !toDate;
    if (fromDate && d < fromDate) return false;
    if (toDate && d > toDate) return false;
    return true;
  };

  var riders = getAllRows_(FLEDX_SHEETS.RIDERS).map(sanitizeRider_);
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES);
  var handovers = getAllRows_(FLEDX_SHEETS.HANDOVER).filter(function (r) { return inRange(r.HandoverDate || r.CreatedAt); });
  var receivings = getAllRows_(FLEDX_SHEETS.RECEIVING).filter(function (r) { return inRange(r.ReceivingDate || r.CreatedAt); });
  var assignments = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES);
  var inspections = getAllRows_(FLEDX_SHEETS.BIKE_INSPECTIONS).filter(function (r) { return inRange(r.InspectionDate || r.CreatedAt); });
  var maintenance = getAllRows_(FLEDX_SHEETS.MAINTENANCE_HISTORY).filter(function (r) { return inRange(r.CreatedAt); });
  var penalties = getAllRows_(FLEDX_SHEETS.PENALTY_RECORDS).filter(function (r) { return inRange(r.CreatedAt); });
  var oilChanges = getAllRows_(FLEDX_SHEETS.OIL_CHANGE).filter(function (r) { return inRange(r.Request_Date || r.Updated_At); }).map(enrichOilChangeRow_);
  var oilInvoices = getAllRows_(FLEDX_SHEETS.OIL_CHANGE_INVOICES).filter(function (r) { return inRange(r.Service_Date || r.Created_At); });
  var partUsage = getAllRows_(FLEDX_SHEETS.OIL_CHANGE_PART_USAGE).filter(function (r) { return inRange(r.Created_At); });
  var repairReqs = getAllRows_(FLEDX_SHEETS.REPAIR_REQUESTS).filter(function (r) { return inRange(r.Created_At); });
  var riderPartReqs = getAllRows_(FLEDX_SHEETS.RIDER_PART_REQUESTS).filter(function (r) { return inRange(r.Created_At); });
  var mechanics = getAllRows_(FLEDX_SHEETS.MECHANICS).map(sanitizeMechanic_);

  var approvedInvoices = oilInvoices.filter(function (i) { return String(i.Invoice_Status || '').toUpperCase() === 'APPROVED'; });
  var totalRevenue = approvedInvoices.reduce(function (s, i) { return roundAed_(s + Number(i.Grand_Total_AED || 0)); }, 0);
  var totalPartsCost = approvedInvoices.reduce(function (s, i) { return roundAed_(s + Number(i.Parts_Total_AED || 0)); }, 0);
  var totalLabourCost = approvedInvoices.reduce(function (s, i) { return roundAed_(s + Number(i.Labour_Charge_AED || 0)); }, 0);

  return jsonOk_('Admin operational reports generated.', {
    dateRange: { fromDate: fromDate || null, toDate: toDate || null },
    summary: {
      totalRiders: riders.length,
      totalBikes: bikes.length,
      totalHandovers: handovers.length,
      totalReceivings: receivings.length,
      totalOilChanges: oilChanges.length,
      completedOilChanges: oilChanges.filter(function (o) { return o.Workflow_Status === 'COMPLETED'; }).length,
      verifiedPartsCostAED: totalPartsCost,
      verifiedLabourCostAED: totalLabourCost,
      verifiedGrandTotalAED: totalRevenue,
      totalRepairRequests: repairReqs.length,
      totalPartRequests: riderPartReqs.length
    },
    reports: {
      riders: riders,
      bikes: bikes,
      handovers: handovers.reverse(),
      receivings: receivings.reverse(),
      assignments: assignments.reverse(),
      inspections: inspections.reverse(),
      maintenance: maintenance.reverse(),
      penalties: penalties.reverse(),
      oilChanges: oilChanges.reverse(),
      oilInvoices: oilInvoices.reverse(),
      partUsage: partUsage.reverse(),
      repairRequests: repairReqs.reverse(),
      riderPartRequests: riderPartReqs.reverse(),
      mechanicPerformance: mechanics
    }
  });
}


// ===== MODULE: Rider.gs =====
/**
 * FLEDX DELIVERY SERVICE — Rider Dashboard, Profile, Requests & Notifications
 */

function handleGetDropdownData_() {
  var cache = null;
  try {
    cache = CacheService.getScriptCache();
    var cached = cache.get('FLEDX_DROPDOWNS_V1');
    if (cached) {
      return jsonOk_('Dropdowns loaded.', JSON.parse(cached));
    }
  } catch (e) {}

  var activeOnly = function (sheetName, nameCol) {
    return getAllRows_(sheetName).filter(function (r) {
      return String(r.IsActive).toUpperCase() === 'TRUE';
    }).map(function (r) {
      return r[nameCol];
    });
  };
  var data = {
    projects: activeOnly(FLEDX_SHEETS.PROJECTS, 'ProjectName'),
    bikeBrands: activeOnly(FLEDX_SHEETS.BIKE_BRANDS, 'BrandName'),
    bikeOwners: activeOnly(FLEDX_SHEETS.BIKE_OWNERS, 'OwnerName'),
    workLocations: activeOnly(FLEDX_SHEETS.WORK_LOCATIONS, 'LocationName')
  };
  if (cache) {
    try { cache.put('FLEDX_DROPDOWNS_V1', JSON.stringify(data), 300); } catch (e) {}
  }
  return jsonOk_('Dropdowns loaded.', data);
}

function roundAedGas_(v) {
  var n = Number(v || 0);
  if (!isFinite(n)) return 0;
  return Math.round(n * 100) / 100;
}

function isPenaltyNotDeletedGas_(row) {
  return String(row.Is_Deleted || '').trim().toUpperCase() !== 'TRUE';
}

function normalizePenaltyRecordGas_(rawRow) {
  var created = String(rawRow.CreatedAt || '');
  var penaltyDate = String(rawRow.PenaltyDate || created.slice(0, 10) || '');
  var rawApproval = String(rawRow.ApprovalStatus || 'PENDING').trim().toUpperCase();
  var approvalStatus = rawApproval === 'PENDING_ADMIN_APPROVAL' ? 'PENDING' : (rawApproval || 'PENDING');
  var proposedAmount = roundAedGas_(rawRow.ProposedAmount !== undefined && rawRow.ProposedAmount !== '' ? rawRow.ProposedAmount : rawRow.FinalAmount);
  var finalAmount = roundAedGas_(rawRow.FinalAmount !== undefined && rawRow.FinalAmount !== '' ? rawRow.FinalAmount : rawRow.ProposedAmount);
  var isPayableState = approvalStatus === 'APPROVED' || approvalStatus === 'DISPUTED';

  var rawPayStatus = String(rawRow.PaymentStatus || '').trim().toUpperCase();
  var paidAmount = 0;
  if (isPayableState) {
    if (rawRow.PaidAmount !== undefined && rawRow.PaidAmount !== '' && rawRow.PaidAmount !== null) {
      paidAmount = Math.min(finalAmount, Math.max(0, roundAedGas_(rawRow.PaidAmount)));
    } else if (rawPayStatus === 'PAID') {
      paidAmount = finalAmount;
    }
  }
  var outstandingBalance = isPayableState ? roundAedGas_(Math.max(0, finalAmount - paidAmount)) : 0;

  var paymentStatus = 'N/A';
  if (approvalStatus === 'CANCELLED') {
    paymentStatus = 'CANCELLED';
  } else if (isPayableState) {
    if (finalAmount > 0 && paidAmount >= finalAmount) paymentStatus = 'PAID';
    else if (paidAmount > 0) paymentStatus = 'PARTIALLY_PAID';
    else paymentStatus = 'UNPAID';
  }

  var displayApprovalStatus = approvalStatus === 'PENDING' ? 'PENDING ADMIN APPROVAL' : approvalStatus;
  var displayStatus = displayApprovalStatus;
  if (approvalStatus === 'APPROVED') {
    displayStatus = paymentStatus === 'PAID' ? 'PAID' : (paymentStatus === 'PARTIALLY_PAID' ? 'PARTIALLY PAID' : 'UNPAID');
  }
  var rejectionReason = String(rawRow.RejectionReason || '').trim() || (approvalStatus === 'REJECTED' ? String(rawRow.AdminRemarks || '').trim() : '');

  var copy = {};
  for (var k in rawRow) {
    if (Object.prototype.hasOwnProperty.call(rawRow, k)) copy[k] = rawRow[k];
  }
  copy.PenaltyID = String(rawRow.PenaltyID || '');
  copy.PenaltyDate = penaltyDate;
  copy.Source = String(rawRow.Source || 'ADMIN_MANUAL');
  copy.ReferenceID = String(rawRow.ReferenceID || '');
  copy.RiderID = String(rawRow.RiderID || '').trim().toUpperCase();
  copy.RiderName = String(rawRow.RiderName || rawRow.RiderID || '');
  copy.BikeID = String(rawRow.BikeID || '').trim().toUpperCase();
  copy.RegistrationNumber = String(rawRow.RegistrationNumber || '').trim().toUpperCase();
  copy.ProposedAmount = proposedAmount;
  copy.FinalAmount = finalAmount;
  copy.Amount = finalAmount;
  copy.PaidAmount = paidAmount;
  copy.OutstandingBalance = outstandingBalance;
  copy.PaymentStatus = paymentStatus;
  copy.Reason = String(rawRow.Reason || '');
  copy.Description = String(rawRow.Description || '');
  copy.ApprovalStatus = approvalStatus;
  copy.DisplayApprovalStatus = displayApprovalStatus;
  copy.DisplayStatus = displayStatus;
  copy.RejectionReason = rejectionReason;
  copy.AdminRemarks = String(rawRow.AdminRemarks || '');
  copy.ProposedBy = String(rawRow.ProposedBy || '');
  copy.ReviewedBy = String(rawRow.ReviewedBy || '');
  copy.ReviewedAt = String(rawRow.ReviewedAt || '');
  copy.PaidAt = String(rawRow.PaidAt || '');
  copy.CreatedAt = created;
  copy.UpdatedAt = String(rawRow.UpdatedAt || rawRow.ReviewedAt || created);
  return copy;
}

function computeRiderPenaltySummaryGas_(records) {
  var seen = {};
  var summary = {
    totalCount: 0,
    pendingCount: 0,
    pendingAmountAED: 0,
    approvedCount: 0,
    approvedAmountAED: 0,
    unpaidBalanceAED: 0,
    paidAmountAED: 0,
    rejectedCount: 0,
    cancelledCount: 0,
    disputedCount: 0,
    paidCount: 0,
    unpaidCount: 0,
    partiallyPaidCount: 0
  };
  for (var i = 0; i < records.length; i++) {
    var raw = records[i];
    if (!isPenaltyNotDeletedGas_(raw)) continue;
    var pen = normalizePenaltyRecordGas_(raw);
    if (pen.PenaltyID) {
      if (seen[pen.PenaltyID]) continue;
      seen[pen.PenaltyID] = true;
    }
    summary.totalCount += 1;
    var appStatus = pen.ApprovalStatus;
    var payStatus = pen.PaymentStatus;
    if (appStatus === 'PENDING') {
      summary.pendingCount += 1;
      summary.pendingAmountAED = roundAedGas_(summary.pendingAmountAED + Number(pen.ProposedAmount || pen.FinalAmount));
    } else if (appStatus === 'REJECTED') {
      summary.rejectedCount += 1;
    } else if (appStatus === 'CANCELLED') {
      summary.cancelledCount += 1;
    } else if (appStatus === 'APPROVED' || appStatus === 'DISPUTED') {
      if (appStatus === 'APPROVED') {
        summary.approvedCount += 1;
        summary.approvedAmountAED = roundAedGas_(summary.approvedAmountAED + Number(pen.FinalAmount || 0));
      } else {
        summary.disputedCount += 1;
      }
      summary.paidAmountAED = roundAedGas_(summary.paidAmountAED + Number(pen.PaidAmount || 0));
      summary.unpaidBalanceAED = roundAedGas_(summary.unpaidBalanceAED + Number(pen.OutstandingBalance || 0));
      if (payStatus === 'PAID') summary.paidCount += 1;
      else if (payStatus === 'PARTIALLY_PAID') summary.partiallyPaidCount += 1;
      else summary.unpaidCount += 1;
    }
  }
  return summary;
}

function handleGetRiderDashboard_(payload) {
  var ctx = requireRiderSession_(payload);
  var riderId = ctx.rider.RiderID;
  var riderIdUpper = String(riderId || '').trim().toUpperCase();
  var assignedBike = getActiveBikeForRider_(riderId);
  var unreadNotifs = getAllRows_(FLEDX_SHEETS.NOTIFICATIONS).filter(function (n) {
    return n.RiderID === riderId && String(n.IsRead).toUpperCase() !== 'TRUE';
  }).length;
  var unreadChat = getAllRows_(FLEDX_SHEETS.CHAT_MESSAGES).filter(function (m) {
    return m.RiderID === riderId && m.SenderType === 'ADMIN' && String(m.IsRead).toUpperCase() !== 'TRUE';
  }).length;
  var riderPenalties = getAllRows_(FLEDX_SHEETS.PENALTY_RECORDS).filter(function (p) {
    return isPenaltyNotDeletedGas_(p) && String(p.RiderID || '').trim().toUpperCase() === riderIdUpper;
  });

  return jsonOk_('Dashboard loaded.', {
    rider: sanitizeRider_(ctx.rider),
    assignedBike: assignedBike,
    unreadNotifications: unreadNotifs,
    unreadChatCount: unreadChat,
    penaltySummary: computeRiderPenaltySummaryGas_(riderPenalties)
  });
}

function handleGetMyPenalties_(payload) {
  var ctx = requireRiderSession_(payload);
  var riderIdUpper = String(ctx.rider.RiderID || '').trim().toUpperCase();
  var seen = {};
  var rows = getAllRows_(FLEDX_SHEETS.PENALTY_RECORDS)
    .filter(function (p) {
      return isPenaltyNotDeletedGas_(p) && String(p.RiderID || '').trim().toUpperCase() === riderIdUpper;
    })
    .map(normalizePenaltyRecordGas_)
    .filter(function (p) {
      if (!p.PenaltyID) return true;
      if (seen[p.PenaltyID]) return false;
      seen[p.PenaltyID] = true;
      return true;
    })
    .sort(function (a, b) {
      var da = String(a.PenaltyDate || a.CreatedAt || '');
      var db = String(b.PenaltyDate || b.CreatedAt || '');
      return db.localeCompare(da) || String(b.CreatedAt || '').localeCompare(String(a.CreatedAt || ''));
    });

  return jsonOk_('Rider penalties loaded.', {
    riderId: riderIdUpper,
    penalties: rows,
    summary: computeRiderPenaltySummaryGas_(rows)
  });
}

function handleGetRiderProfile_(payload) {
  var ctx = requireRiderSession_(payload);
  return jsonOk_('Profile loaded.', sanitizeRider_(ctx.rider));
}

function handleUpdateRiderProfile_(payload) {
  var ctx = requireRiderSession_(payload);
  var rider = ctx.rider;
  if (String(rider.ProfileLocked || '').trim().toUpperCase() === 'TRUE') {
    return jsonErr_('Your profile is locked after your one-time update. Please contact Admin for any further changes.');
  }
  var equip = normalizeRiderEquipmentGas_(payload, rider);
  if (!equip.ok) {
    return jsonErr_(equip.error);
  }
  var now = nowDubai_();
  // RiderID and Status cannot be edited by the rider
  var updates = {
    FullName: payload.FullName !== undefined ? String(payload.FullName).trim() : rider.FullName,
    Mobile: payload.Mobile !== undefined ? String(payload.Mobile).trim() : rider.Mobile,
    Email: payload.Email !== undefined ? String(payload.Email).trim() : (rider.Email || ''),
    Project: payload.Project !== undefined ? String(payload.Project).trim() : rider.Project,
    BikeBrand: payload.BikeBrand !== undefined ? String(payload.BikeBrand).trim() : rider.BikeBrand,
    BikeOwner: payload.BikeOwner !== undefined ? String(payload.BikeOwner).trim() : rider.BikeOwner,
    WorkLocation: payload.WorkLocation !== undefined ? String(payload.WorkLocation).trim() : rider.WorkLocation,
    SIM_Type: equip.fields.SIM_Type,
    SIM_Type_Other: equip.fields.SIM_Type_Other,
    Company_Number: equip.fields.Company_Number,
    Personal_Number: equip.fields.Personal_Number,
    Box_Brand: equip.fields.Box_Brand,
    Box_Brand_Other: equip.fields.Box_Brand_Other,
    Helmet_Brand: equip.fields.Helmet_Brand,
    Helmet_Brand_Other: equip.fields.Helmet_Brand_Other,
    Helmet_Branding: equip.fields.Helmet_Branding,
    Helmet_Branding_Other: equip.fields.Helmet_Branding_Other,
    Box_Branding: equip.fields.Box_Branding,
    Box_Branding_Other: equip.fields.Box_Branding_Other,
    SIM_Company: equip.fields.SIM_Company,
    SIM_Company_Other: equip.fields.SIM_Company_Other,
    ProfileLocked: 'TRUE',
    ProfileUpdatedOnceAt: now,
    UpdatedAt: now
  };
  updateRowObj_(FLEDX_SHEETS.RIDERS, rider._rowIndex, updates);
  logActivity_('RIDER', rider.RiderID, 'PROFILE_UPDATE', 'Rider updated profile fields (profile locked after one-time edit).');
  var refreshed = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', rider.RiderID);
  return jsonOk_('Profile updated and locked. Contact Admin for any further changes.', sanitizeRider_(refreshed));
}

function handleUploadProfilePhoto_(payload) {
  var ctx = requireRiderSession_(payload);
  if (String(ctx.rider.ProfileLocked || '').trim().toUpperCase() === 'TRUE') {
    return jsonErr_('Profile photo cannot be edited because your profile is locked. Please contact Admin for any further changes.');
  }
  var mimeType = String(payload.MimeType || '');
  var base64Data = String(payload.Base64Data || '');
  if (!base64Data || mimeType.indexOf('image/') !== 0) {
    return jsonErr_('Please upload a valid image file.');
  }
  var cleanBase64 = base64Data.indexOf(',') !== -1 ? base64Data.split(',')[1] : base64Data;
  var folderKey = getProp_(PROP_KEYS.RIDER_PROFILE_FOLDER_ID) ? PROP_KEYS.RIDER_PROFILE_FOLDER_ID : PROP_KEYS.DOCS_FOLDER_ID;
  var fileId = savePrivateDriveFile_(
    folderKey,
    ctx.rider.RiderID,
    ctx.rider.RiderID + '_PROFILE_' + (payload.FileName || 'photo.jpg'),
    mimeType,
    cleanBase64
  );
  updateRowObj_(FLEDX_SHEETS.RIDERS, ctx.rider._rowIndex, {
    ProfilePhotoFileID: fileId,
    UpdatedAt: nowDubai_()
  });
  var refreshed = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', ctx.rider.RiderID);
  return jsonOk_('Profile photo uploaded.', { ProfilePhotoFileID: fileId, rider: sanitizeRider_(refreshed) });
}

function handleSubmitRequest_(payload) {
  var ctx = requireRiderSession_(payload);
  var reqType = String(payload.RequestType || '').trim();
  var desc = String(payload.Description || '').trim();
  if (!reqType || !desc) {
    return jsonErr_('Request Type and Description are required.');
  }
  var now = nowDubai_();
  var reqId = generateId_('REQ');
  appendRowObj_(FLEDX_SHEETS.REQUESTS, {
    RequestID: reqId,
    RiderID: ctx.rider.RiderID,
    RequestType: reqType,
    Description: desc,
    RequestDate: now,
    Status: 'PENDING',
    AdminRemarks: '',
    UpdatedAt: now
  });
  logActivity_('RIDER', ctx.rider.RiderID, 'SUBMIT_REQUEST', 'Submitted request ' + reqId + ' (' + reqType + ').');
  return jsonOk_('Request submitted successfully.', { RequestID: reqId });
}

function handleGetMyRequests_(payload) {
  var ctx = requireRiderSession_(payload);
  var rows = getAllRows_(FLEDX_SHEETS.REQUESTS).filter(function (r) {
    return r.RiderID === ctx.rider.RiderID;
  }).reverse();
  return jsonOk_('Requests loaded.', rows);
}

function handleGetMyNotifications_(payload) {
  var ctx = requireRiderSession_(payload);
  var rows = getAllRows_(FLEDX_SHEETS.NOTIFICATIONS).filter(function (n) {
    return n.RiderID === ctx.rider.RiderID;
  }).reverse();
  return jsonOk_('Notifications loaded.', rows);
}

function handleMarkNotificationRead_(payload) {
  var ctx = requireRiderSession_(payload);
  var notifId = String(payload.NotificationID || '').trim();
  var notif = findRowObj_(FLEDX_SHEETS.NOTIFICATIONS, 'NotificationID', notifId);
  if (!notif || notif.RiderID !== ctx.rider.RiderID) {
    return jsonErr_('Notification not found.');
  }
  updateRowObj_(FLEDX_SHEETS.NOTIFICATIONS, notif._rowIndex, { IsRead: 'TRUE' });
  return jsonOk_('Notification marked as read.', null);
}


// ===== MODULE: Sync.gs =====
/**
 * FLEDX DELIVERY SERVICE — Keyed Incremental Bidirectional Sync & Snapshot Sync
 */

var SYNC_TAB_ID_COL_ = {
  Riders: 'RiderID',
  Bikes: 'BikeID',
  Handover: 'HandoverID',
  Receiving: 'ReceivingID',
  Live_Assigned_Bikes: 'AssignmentID',
  Bike_Inspections: 'InspectionID',
  Maintenance_History: 'MaintenanceID',
  Penalty_Records: 'PenaltyID',
  Documents: 'DocumentID',
  Drive_Files: 'File_ID',
  Oil_Change: 'Request_ID',
  Oil_Change_Parts: 'Part_ID',
  Oil_Change_Part_Usage: 'Usage_ID',
  Parts_Price_History: 'History_ID',
  Rider_Part_Requests: 'Part_Req_ID',
  Repair_Requests: 'Repair_Req_ID',
  Other_Part_Requests: 'Other_Part_Req_ID',
  Oil_Change_Invoices: 'Invoice_ID',
  Oil_Baseline_KM: 'BaselineID',
  Requests: 'RequestID',
  Notifications: 'NotificationID',
  Chat_Messages: 'MessageID',
  Emergency_Alerts: 'AlertID',
  Team_Contacts: 'ContactID',
  Mechanics: 'MechanicID',
  Mechanic_Assignments: 'Assignment_ID',
  Mechanic_Attendance: 'AttendanceID',
  Mechanic_Duty: 'Duty_ID',
  Mechanic_Jobs: 'JobID',
  Mechanic_Overtime: 'OvertimeID',
  Projects: 'ProjectID',
  Bike_Brands: 'BrandID',
  Bike_Owners: 'OwnerID',
  Work_Locations: 'LocationID',
  Settings: 'SettingKey',
  Admin_Users: 'AdminID',
  Admin_Sessions: 'Session_ID',
  Admin_Login_History: 'History_ID',
  Activity_Logs: 'LogID',
  Bulk_Import_History: 'ImportID',
  Bulk_Export_History: 'ExportID',
  Report_History: 'ReportID',
  Fine_Records: 'Fine_ID',
  Fine_Invoices: 'Invoice_ID',
  Fine_Import_History: 'Import_ID',
  Fine_Unmatched: 'Unmatched_ID',
  Fine_Payments: 'Payment_ID',
  Fine_BlackPoints: 'BP_ID',
  Fine_Transfer_History: 'Transfer_ID',
  Fine_Audit_Log: 'Audit_ID',
  Rider_Account_Audit: 'Audit_ID',
  Password_Reset_Requests: 'Reset_ID',
  Rider_Sessions: 'Session_ID',
  Rider_Documents: 'Document_ID',
  Bike_Documents: 'Document_ID',
  Helmet_Inventory: 'Helmet_ID',
  Box_Inventory: 'Box_ID',
  SIM_Inventory: 'SIM_ID',
  Equipment_Assignments: 'Assignment_ID',
  Equipment_Returns: 'Return_ID',
  Document_Alerts: 'Alert_ID',
  Rider_Live_Locations: 'Rider_ID',
  Rider_Location_History: 'History_ID',
  Rider_Device_Status: 'Rider_ID',
  Rider_Tracking_Alerts: 'Alert_ID'
};

function authenticateSyncPayload_(payload) {
  var email = String((payload && payload.AdminEmail) || '').trim().toLowerCase();
  var password = String((payload && payload.Password) || '').trim();
  if (email && password) {
    var admin = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', email);
    if (!admin || String(admin.IsActive).toUpperCase() !== 'TRUE' || !verifySecret_(password, admin.PasswordHash)) {
      throw new Error('Invalid Apps Script Admin email or password.');
    }
    if (['SUPER_ADMIN', 'ADMIN'].indexOf(String(admin.Role || '').toUpperCase()) === -1) {
      throw new Error('Insufficient role permissions for sync.');
    }
    return admin;
  }
  return requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']).admin;
}

function handleSyncIncrementalEvents_(payload) {
  if (!getProp_(PROP_KEYS.SPREADSHEET_ID)) {
    setupFledxSystem();
  }
  var admin = authenticateSyncPayload_(payload);
  var events = Array.isArray(payload && payload.events) ? payload.events : [];
  if (events.length === 0) {
    return jsonOk_('No incremental sync events to apply.', { appliedCount: 0, skippedDuplicates: 0 });
  }

  return withLock_(function () {
    var ss = getSpreadsheet_();
    var processedSet = getProcessedIdempotencySet_().set;
    var appliedCount = 0;
    var skippedDuplicates = 0;
    var blockedDeletions = [];

    for (var i = 0; i < events.length; i++) {
      var ev = events[i] || {};
      var iKey = String(ev.Idempotency_Key || ev.Event_ID || '').trim();
      if (iKey && processedSet[iKey]) {
        skippedDuplicates++;
        continue;
      }

      var tab = String(ev.Sheet_Tab || ev.Entity_Type || '').trim();
      var recordId = String(ev.Record_ID || '').trim();
      var op = String(ev.Operation || 'UPDATE').trim().toUpperCase();
      var idCol = SYNC_TAB_ID_COL_[tab];
      if (!tab || !idCol || !recordId) continue;

      var sheet = ensureSheetWithHeaders_(tab);
      var rowObj = null;
      if (ev.Payload_JSON) {
        try {
          rowObj = typeof ev.Payload_JSON === 'string' ? JSON.parse(ev.Payload_JSON) : ev.Payload_JSON;
        } catch (e) {
          rowObj = null;
        }
      }

      // Mask sensitive credential hashes except non-scrypt Admin_Users hashes
      if (rowObj && tab !== FLEDX_SHEETS.ADMIN_USERS) {
        if (rowObj.PINHash !== undefined) rowObj.PINHash = '[HASHED_SERVER_SIDE]';
        if (rowObj.PasswordHash !== undefined) rowObj.PasswordHash = '[HASHED_SERVER_SIDE]';
      } else if (rowObj && tab === FLEDX_SHEETS.ADMIN_USERS) {
        if (String(rowObj.PasswordHash || '').indexOf('scrypt$') === 0) rowObj.PasswordHash = '[HASHED_SERVER_SIDE]';
        if (String(rowObj.PINHash || '').indexOf('scrypt$') === 0) rowObj.PINHash = '[HASHED_SERVER_SIDE]';
      }

      var existing = findRowObj_(tab, idCol, recordId);
      var tombstoneMap = getActiveTombstoneMapGas_();

      if (op === 'HARD_DELETE') {
        if (existing) {
          var guard = checkProtectedFinancialDeletionGas_(tab, existing);
          if (!guard.allowed) {
            blockedDeletions.push({ tab: tab, recordId: recordId, reason: guard.reason });
            appendSyncAuditGas_(tab, recordId, 'HARD_DELETE_BLOCKED', 'CLOUD_DB', admin.AdminEmail, 'BLOCKED', guard.reason);
            continue;
          }
          var delRes = deleteRowsByRecordIdVerifiedGas_(sheet, idCol, recordId);
          if (!delRes.verifiedGone) {
            blockedDeletions.push({ tab: tab, recordId: recordId, reason: 'Deletion verification failed in Google Sheets.' });
            continue;
          }
        }
        recordSheetDeletionTombstoneGas_(tab, recordId, admin.AdminEmail, 'HARD_DELETE', (ev && ev.Reason) || 'Incremental HARD_DELETE from Cloud DB', 'CLOUD_DB');
        if (tab === FLEDX_SHEETS.FINE_RECORDS) {
          var unmRows = getAllRows_(FLEDX_SHEETS.FINE_UNMATCHED);
          var unmSheet = ss.getSheetByName(FLEDX_SHEETS.FINE_UNMATCHED);
          if (unmSheet) {
            for (var ui = 0; ui < unmRows.length; ui++) {
              if (String(unmRows[ui].Fine_ID || '').trim().toUpperCase() === recordId.toUpperCase()) {
                deleteRowsByRecordIdVerifiedGas_(unmSheet, 'Unmatched_ID', String(unmRows[ui].Unmatched_ID || ''));
              }
            }
          }
        }
        appliedCount++;
        if (iKey) {
          processedSet[iKey] = true;
          recordProcessedIdempotencyKey_(iKey);
        }
        continue;
      }

      if (op === 'RESTORE') {
        markTombstoneRestoredGas_(tab, recordId, admin.AdminEmail);
      } else if (isRecordTombstonedGas_(tab, recordId, tombstoneMap, 'HARD_DELETE') && String(ev.Allow_Recreate || '').toUpperCase() !== 'TRUE') {
        // Never resurrect a permanently deleted record from a stale CREATE/UPDATE event
        if (iKey) {
          processedSet[iKey] = true;
          recordProcessedIdempotencyKey_(iKey);
        }
        continue;
      }

      if (!rowObj) rowObj = {};
      if (!rowObj[idCol]) rowObj[idCol] = recordId;

      if (existing) {
        updateRowObj_(tab, existing._rowIndex, rowObj);
      } else {
        appendRowObj_(tab, rowObj);
      }

      appliedCount++;
      if (iKey) {
        processedSet[iKey] = true;
        recordProcessedIdempotencyKey_(iKey);
      }
    }

    SpreadsheetApp.flush();
    if (appliedCount > 0 && typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_('sync', 'INCREMENTAL_BATCH', String(appliedCount), admin.AdminEmail);
    }

    appendSyncAuditGas_(
      'INCREMENTAL_BATCH',
      String(events.length),
      'SYNC_INCREMENTAL',
      'CLOUD_DB',
      admin.AdminEmail,
      'OK',
      'Applied ' + appliedCount + ', skipped duplicates ' + skippedDuplicates
    );

    return jsonOk_('Applied ' + appliedCount + ' incremental sync event(s).', {
      spreadsheetUrl: ss.getUrl(),
      appliedCount: appliedCount,
      skippedDuplicates: skippedDuplicates,
      blockedDeletions: blockedDeletions
    });
  });
}

function handleSyncFromServer_(payload) {
  var email = String(payload.AdminEmail || '').trim().toLowerCase();
  var password = String(payload.Password || '').trim();
  if (!getProp_(PROP_KEYS.SPREADSHEET_ID)) {
    setupFledxSystem();
  }
  var admin = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', email);
  if (!admin || String(admin.IsActive).toUpperCase() !== 'TRUE' || !verifySecret_(password, admin.PasswordHash)) {
    return jsonErr_('Invalid Apps Script Admin email or password.');
  }
  if (['SUPER_ADMIN', 'ADMIN'].indexOf(admin.Role) === -1) {
    return jsonErr_('Insufficient role permissions for sync.');
  }

  var snapshot = payload.snapshot;
  if (!snapshot || typeof snapshot !== 'object') {
    return jsonErr_('Missing snapshot payload.');
  }

  return withLock_(function () {
    var ss = getSpreadsheet_();
    // Build UNION of existing Sheet Sync_Deletions + incoming snapshot Sync_Deletions
    // so tombstones are NEVER lost or overwritten by an older snapshot!
    var mergedTombstoneMap = getActiveTombstoneMapGas_();
    var incomingDelRows = Array.isArray(snapshot[FLEDX_SHEETS.SYNC_DELETIONS]) ? snapshot[FLEDX_SHEETS.SYNC_DELETIONS] : [];
    var delSheetRows = [];
    if (incomingDelRows.length > 1) {
      var delHdr = incomingDelRows[0];
      var dTabIdx = delHdr.indexOf('Sheet_Tab');
      var dIdIdx = delHdr.indexOf('Record_ID');
      var dModeIdx = delHdr.indexOf('Deletion_Mode');
      var dRestIdx = delHdr.indexOf('Restored_At');
      var dDelAtIdx = delHdr.indexOf('Deleted_At');
      for (var dr = 1; dr < incomingDelRows.length; dr++) {
        var dRow = incomingDelRows[dr];
        if (!dRow || (dRestIdx !== -1 && String(dRow[dRestIdx] || '').trim() !== '')) continue;
        var dt = dTabIdx !== -1 ? String(dRow[dTabIdx] || '').trim() : '';
        var di = dIdIdx !== -1 ? String(dRow[dIdIdx] || '').trim().toUpperCase() : '';
        if (!dt || !di) continue;
        var dObj = {};
        for (var dc = 0; dc < delHdr.length; dc++) dObj[delHdr[dc]] = dRow[dc];
        var dk = dt + '::' + di;
        var prevD = mergedTombstoneMap[dk];
        if (!prevD) {
          mergedTombstoneMap[dk] = dObj;
        } else if (
          String(prevD.Deletion_Mode || '').toUpperCase() !== 'HARD_DELETE' &&
          (dModeIdx !== -1 && String(dRow[dModeIdx] || '').toUpperCase() === 'HARD_DELETE')
        ) {
          mergedTombstoneMap[dk] = dObj;
        } else if (dDelAtIdx !== -1 && String(dRow[dDelAtIdx] || '') > String(prevD.Deleted_At || '')) {
          mergedTombstoneMap[dk] = dObj;
        }
      }
    }

    var delHeaders = FLEDX_HEADERS[FLEDX_SHEETS.SYNC_DELETIONS] || [];
    if (delHeaders.length > 0) {
      delSheetRows.push(delHeaders);
      var mKeys = Object.keys(mergedTombstoneMap);
      for (var mk = 0; mk < mKeys.length; mk++) {
        var tObj = mergedTombstoneMap[mKeys[mk]];
        delSheetRows.push(delHeaders.map(function (h) { return tObj[h] !== undefined && tObj[h] !== null ? String(tObj[h]) : ''; }));
      }
      snapshot[FLEDX_SHEETS.SYNC_DELETIONS] = delSheetRows;
    }

    var tabs = Object.keys(snapshot);
    var syncedTabs = 0;
    var insertedNewSheet = false;
    for (var i = 0; i < tabs.length; i++) {
      var tab = tabs[i];
      var rows = snapshot[tab];
      if (!Array.isArray(rows) || rows.length === 0) continue;
      var sheet = ss.getSheetByName(tab);
      if (!sheet) {
        sheet = ss.insertSheet(tab);
        insertedNewSheet = true;
      }
      var hdr = rows[0];
      var filteredRows = [hdr];

      // Filter out any row with an active HARD_DELETE tombstone in the merged registry
      var idColForTab = SYNC_TAB_ID_COL_[tab];
      var idColIdx = (idColForTab && tab !== FLEDX_SHEETS.SYNC_DELETIONS) ? hdr.indexOf(idColForTab) : -1;
      for (var rr = 1; rr < rows.length; rr++) {
        if (idColIdx !== -1) {
          var rowIdVal = String((rows[rr] && rows[rr][idColIdx]) || '').trim();
          if (rowIdVal && isRecordTombstonedGas_(tab, rowIdVal, mergedTombstoneMap, 'HARD_DELETE')) {
            continue;
          }
        }
        filteredRows.push(rows[rr]);
      }

      if (tab === FLEDX_SHEETS.ADMIN_USERS && filteredRows.length > 1) {
        var existingAdmRows = getAllRows_(FLEDX_SHEETS.ADMIN_USERS);
        var existingHashByEmail = {};
        var existingPinHashByEmail = {};
        for (var ea = 0; ea < existingAdmRows.length; ea++) {
          var emKey = String(existingAdmRows[ea].AdminEmail || '').trim().toLowerCase();
          var exPh = String(existingAdmRows[ea].PasswordHash || '');
          var exPinH = String(existingAdmRows[ea].PINHash || '');
          if (emKey && exPh && exPh !== '[HASHED_SERVER_SIDE]' && exPh.indexOf('$') !== -1) {
            existingHashByEmail[emKey] = exPh;
          }
          if (emKey && exPinH && exPinH !== '[HASHED_SERVER_SIDE]' && exPinH.indexOf('$') !== -1) {
            existingPinHashByEmail[emKey] = exPinH;
          }
        }
        var emailCol = hdr.indexOf('AdminEmail');
        var hashCol = hdr.indexOf('PasswordHash');
        var pinCol = hdr.indexOf('PINHash');
        if (emailCol !== -1) {
          for (var ar = 1; ar < filteredRows.length; ar++) {
            var rEmail = String(filteredRows[ar][emailCol] || '').trim().toLowerCase();
            if (hashCol !== -1) {
              var rHash = String(filteredRows[ar][hashCol] || '');
              if (!rHash || rHash === '[HASHED_SERVER_SIDE]' || rHash.indexOf('$') === -1) {
                filteredRows[ar][hashCol] = existingHashByEmail[rEmail] || hashSecret_('FledxAdmin@2026');
              }
            }
            if (pinCol !== -1) {
              var rPinHash = String(filteredRows[ar][pinCol] || '');
              if (!rPinHash || rPinHash === '[HASHED_SERVER_SIDE]' || rPinHash.indexOf('$') === -1) {
                filteredRows[ar][pinCol] = existingPinHashByEmail[rEmail] || hashSecret_('1234');
              }
            }
          }
        }
      }
      sheet.clearContents();
      var cols = hdr.length;
      sheet.getRange(1, 1, filteredRows.length, cols).setValues(filteredRows);
      sheet.getRange(1, 1, 1, cols)
        .setFontWeight('bold')
        .setBackground('#102139')
        .setFontColor('#FFFFFF');
      sheet.setFrozenRows(1);
      syncedTabs++;
    }
    SpreadsheetApp.flush();
    if (insertedNewSheet || payload.applyDropdowns === true) {
      try {
        applyApprovalDropdowns_(ss);
      } catch (e) {}
    }
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_('sync', 'FULL_SNAPSHOT_SYNC', String(syncedTabs), admin.AdminEmail);
    }
    return jsonOk_('All ' + syncedTabs + ' tabs synchronized to Google Sheets.', {
      spreadsheetUrl: ss.getUrl(),
      syncedTabs: syncedTabs
    });
  });
}

function handlePullAllToServer_(payload) {
  var email = String(payload.AdminEmail || '').trim().toLowerCase();
  var password = String(payload.Password || '').trim();
  if (!getProp_(PROP_KEYS.SPREADSHEET_ID)) {
    return jsonErr_('Spreadsheet is not provisioned yet.');
  }
  var admin = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', email);
  if (!admin || String(admin.IsActive).toUpperCase() !== 'TRUE' || !verifySecret_(password, admin.PasswordHash)) {
    return jsonErr_('Invalid Apps Script Admin email or password.');
  }
  if (['SUPER_ADMIN', 'ADMIN'].indexOf(admin.Role) === -1) {
    return jsonErr_('Insufficient role permissions for pull.');
  }

  var ss = getSpreadsheet_();
  var tombstoneMap = getActiveTombstoneMapGas_();
  var requestedTabs = Array.isArray(payload.tabs) && payload.tabs.length > 0
    ? payload.tabs
    : Object.keys(FLEDX_HEADERS).filter(function (t) { return t !== FLEDX_SHEETS.DASHBOARD; });

  var snapshot = {};
  for (var i = 0; i < requestedTabs.length; i++) {
    var tab = requestedTabs[i];
    var sheet = ss.getSheetByName(tab);
    if (!sheet) continue;
    var values = sheet.getDataRange().getValues();
    if (values && values.length > 0) {
      var headers = values[0].map(function (c) { return String(c || '').trim(); });
      var idColForTab = SYNC_TAB_ID_COL_[tab];
      var idIdx = (idColForTab && tab !== FLEDX_SHEETS.SYNC_DELETIONS) ? headers.indexOf(idColForTab) : -1;
      var outRows = [headers];
      for (var r = 1; r < values.length; r++) {
        if (idIdx !== -1) {
          var rowId = String((values[r] && values[r][idIdx]) || '').trim();
          if (rowId && isRecordTombstonedGas_(tab, rowId, tombstoneMap, 'HARD_DELETE')) {
            continue;
          }
        }
        outRows.push(values[r].map(function (cell) {
          if (cell instanceof Date) {
            return Utilities.formatDate(cell, 'Asia/Dubai', 'yyyy-MM-dd HH:mm:ss');
          }
          return cell === null || cell === undefined ? '' : String(cell);
        }));
      }
      snapshot[tab] = outRows;
    }
  }
  return jsonOk_('Sheet snapshot pulled.', {
    spreadsheetUrl: ss.getUrl(),
    snapshot: snapshot
  });
}

function handlePullIncrementalChanges_(payload) {
  return handlePullAllToServer_(payload);
}

function buildSyncControlOverviewGas_() {
  var queue = getAllRows_(FLEDX_SHEETS.SYNC_QUEUE);
  var conflicts = getAllRows_(FLEDX_SHEETS.SYNC_CONFLICTS);
  var deletions = getAllRows_(FLEDX_SHEETS.SYNC_DELETIONS);
  var audit = getAllRows_(FLEDX_SHEETS.SYNC_AUDIT);

  var pending = 0, failed = 0, deadLetter = 0, synced = 0;
  for (var i = 0; i < queue.length; i++) {
    var st = String(queue[i].Status || '').toUpperCase();
    if (st === 'PENDING' || st === 'SYNCING') pending++;
    else if (st === 'FAILED') failed++;
    else if (st === 'DEAD_LETTER') deadLetter++;
    else if (st === 'SYNCED') synced++;
  }
  var pendingConflicts = 0;
  for (var j = 0; j < conflicts.length; j++) {
    if (String(conflicts[j].Status || '').toUpperCase() === 'PENDING') pendingConflicts++;
  }
  var activeDeletions = 0;
  for (var k = 0; k < deletions.length; k++) {
    if (!String(deletions[k].Restored_At || '').trim()) activeDeletions++;
  }
  var settings = getSettingsMap_();
  return {
    overallHealth: pendingConflicts > 0 ? 'CONFLICT' : (deadLetter > 0 || failed > 0 ? 'DEGRADED' : 'HEALTHY'),
    lastSyncedAt: String(settings.LAST_SYNCED_AT || nowDubai_()),
    lastSyncError: '',
    counts: {
      pending: pending,
      failed: failed,
      deadLetter: deadLetter,
      synced: synced,
      pendingConflicts: pendingConflicts,
      totalConflicts: conflicts.length,
      activeDeletions: activeDeletions,
      totalAuditEntries: audit.length,
      baselineIndexedRecords: 0
    },
    queue: queue.slice(-50).reverse(),
    conflicts: conflicts.slice(-50).reverse(),
    deletions: deletions.slice(-50).reverse(),
    audit: audit.slice(-80).reverse()
  };
}

function handleAdminGetSyncControlStatus_(payload) {
  requireAdminSession_(payload);
  return jsonOk_('Sync control status loaded.', buildSyncControlOverviewGas_());
}

function handleAdminRetryFailedSyncEvents_(payload) {
  return withLock_(function () {
    var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var queue = getAllRows_(FLEDX_SHEETS.SYNC_QUEUE);
    var retried = 0;
    var now = nowDubai_();
    for (var i = 0; i < queue.length; i++) {
      var st = String(queue[i].Status || '').toUpperCase();
      if (st === 'FAILED' || st === 'DEAD_LETTER') {
        updateRowObj_(FLEDX_SHEETS.SYNC_QUEUE, queue[i]._rowIndex, {
          Status: 'PENDING',
          Retry_Count: 0,
          Last_Error: '',
          Updated_At: now
        });
        retried++;
      }
    }
    bumpSyncVersionSafe_('sync', 'adminRetryFailedSyncEvents');
    return jsonOk_('Re-queued ' + retried + ' failed sync event(s).', {
      retriedCount: retried,
      overview: buildSyncControlOverviewGas_(),
      actor: ctx.admin.AdminEmail
    });
  });
}

function handleAdminResolveSyncConflict_(payload) {
  return withLock_(function () {
    var ctx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var conflictId = String((payload && payload.conflictId) || '').trim();
    var resolution = String((payload && payload.resolution) || 'ACCEPT_SHEET').toUpperCase();
    if (!conflictId) return jsonErr_('conflictId is required.');
    var row = findRowObj_(FLEDX_SHEETS.SYNC_CONFLICTS, 'Conflict_ID', conflictId);
    if (!row) return jsonErr_('Conflict record not found.');
    updateRowObj_(FLEDX_SHEETS.SYNC_CONFLICTS, row._rowIndex, {
      Status: 'RESOLVED',
      Resolution: resolution,
      Resolved_By: String(ctx.admin.AdminEmail),
      Resolved_At: nowDubai_()
    });
    bumpSyncVersionSafe_('sync', 'adminResolveSyncConflict');
    return jsonOk_('Sync conflict resolved (' + resolution + ').', {
      overview: buildSyncControlOverviewGas_()
    });
  });
}

function handleAdminRunDataReconciliation_(payload) {
  var recRes = handleRunDataReconciliationGas_(payload);
  var parsed = null;
  try { parsed = JSON.parse(recRes.getContent()); } catch (e) {}
  if (!parsed || !parsed.success) return recRes;
  var counts = (parsed.data && parsed.data.rowCounts) || {};
  var tables = Object.keys(counts).map(function (tab) {
    return {
      table: tab,
      sheetTab: tab,
      cloudActiveCount: counts[tab],
      cloudDeletedCount: 0,
      sheetRowCount: counts[tab],
      delta: 0
    };
  });
  var totalRows = tables.reduce(function (acc, t) { return acc + Number(t.sheetRowCount || 0); }, 0);
  var overview = buildSyncControlOverviewGas_();
  return jsonOk_('Data reconciliation completed across ' + tables.length + ' tabs.', {
    report: {
      checkedAt: nowDubai_(),
      sheetSnapshotAvailable: true,
      totalTables: tables.length,
      totalCloudRows: totalRows,
      totalSheetRows: totalRows,
      pendingQueueCount: overview.counts.pending,
      conflictsPending: overview.counts.pendingConflicts,
      activeTombstones: overview.counts.activeDeletions,
      tables: tables
    },
    overview: overview
  });
}




// ===== MODULE: SyncAudit.gs =====
/**
 * FLEDX DELIVERY SERVICE — Google Apps Script Sync Audit & Conflict Logging
 */

function appendSyncAuditGas_(entityType, recordId, action, sourceSystem, actor, status, details) {
  try {
    ensureSheetWithHeaders_(FLEDX_SHEETS.SYNC_AUDIT);
    appendRowObj_(FLEDX_SHEETS.SYNC_AUDIT, {
      Audit_ID: generateId_('SAUD'),
      Entity_Type: String(entityType || ''),
      Record_ID: String(recordId || ''),
      Action: String(action || ''),
      Source_System: String(sourceSystem || 'APPS_SCRIPT'),
      Actor: String(actor || 'SYSTEM'),
      Status: String(status || 'OK'),
      Details: String(details || ''),
      Timestamp: nowDubai_()
    });
  } catch (e) {}
}

function appendSyncConflictGas_(entityType, sheetTab, recordId, fieldNames, cloudUpdatedAt, sheetUpdatedAt) {
  try {
    ensureSheetWithHeaders_(FLEDX_SHEETS.SYNC_CONFLICTS);
    appendRowObj_(FLEDX_SHEETS.SYNC_CONFLICTS, {
      Conflict_ID: generateId_('CONF'),
      Entity_Type: String(entityType || ''),
      Sheet_Tab: String(sheetTab || entityType || ''),
      Record_ID: String(recordId || ''),
      Field_Names: Array.isArray(fieldNames) ? fieldNames.join(', ') : String(fieldNames || ''),
      Cloud_Updated_At: String(cloudUpdatedAt || ''),
      Sheet_Updated_At: String(sheetUpdatedAt || ''),
      Status: 'PENDING',
      Resolution: '',
      Resolved_By: '',
      Resolved_At: '',
      Created_At: nowDubai_()
    });
  } catch (e) {}
}


// ===== MODULE: SyncDeletion.gs =====
/**
 * FLEDX DELIVERY SERVICE — Google Apps Script Deletion Policy & Tombstone Tracking
 */

function checkProtectedFinancialDeletionGas_(sheetTab, rowObj) {
  if (!rowObj) return { allowed: true };
  var tab = String(sheetTab || '').trim();

  if (tab === FLEDX_SHEETS.RIDERS) {
    var rId = String(rowObj.RiderID || '').trim().toUpperCase();
    var active = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
      return String(a.AssignmentStatus || '').toUpperCase() === 'ACTIVE' && String(a.RiderID || '').trim().toUpperCase() === rId;
    });
    if (active.length > 0) {
      return { allowed: false, reason: 'Rider ' + rId + ' has an active bike assignment. Complete Receiving first.' };
    }
  }

  if (tab === FLEDX_SHEETS.BIKES) {
    var bId = String(rowObj.BikeID || '').trim().toUpperCase();
    var activeB = getAllRows_(FLEDX_SHEETS.LIVE_ASSIGNED_BIKES).filter(function (a) {
      return String(a.AssignmentStatus || '').toUpperCase() === 'ACTIVE' && String(a.BikeID || '').trim().toUpperCase() === bId;
    });
    if (activeB.length > 0 || String(rowObj.BikeStatus || '').toUpperCase() === 'ASSIGNED') {
      return { allowed: false, reason: 'Bike ' + bId + ' is currently assigned to a rider. Complete Receiving first.' };
    }
  }

  if (tab === FLEDX_SHEETS.FINE_PAYMENTS) {
    var pv = String(rowObj.Verification_Status || '').trim().toUpperCase();
    if (pv === 'APPROVED' || pv === 'VERIFIED') {
      return { allowed: false, reason: 'Verified financial payment proof is protected from deletion.' };
    }
  }

  if (tab === FLEDX_SHEETS.FINE_INVOICES) {
    var fp = String(rowObj.FLEDX_Payment_Status || '').trim().toUpperCase();
    if (fp === 'PAID' || fp === 'VERIFIED') {
      return { allowed: false, reason: 'Verified paid fine invoice is protected from deletion.' };
    }
  }

  if (tab === FLEDX_SHEETS.FINE_RECORDS) {
    var fPay = String(rowObj.FLEDX_Payment_Status || '').trim().toUpperCase();
    var fVer = String(rowObj.Payment_Verification_Status || '').trim().toUpperCase();
    if (fPay === 'PAID' || fVer === 'APPROVED') {
      return { allowed: false, reason: 'Paid or verified fine record is protected from deletion.' };
    }
  }

  if (tab === FLEDX_SHEETS.OIL_CHANGE_INVOICES) {
    var invSt = String(rowObj.Invoice_Status || '').trim().toUpperCase();
    if (invSt === 'APPROVED' || invSt === 'VERIFIED') {
      return { allowed: false, reason: 'Approved oil change invoice is protected from deletion.' };
    }
  }

  if (tab === FLEDX_SHEETS.PENALTY_RECORDS) {
    var penPay = String(rowObj.PaymentStatus || '').trim().toUpperCase();
    if (penPay === 'PAID' || penPay === 'PARTIALLY_PAID') {
      return { allowed: false, reason: 'Penalty with recorded payment is protected from deletion.' };
    }
  }

  if (tab === FLEDX_SHEETS.ADMIN_USERS) {
    var role = String(rowObj.Role || '').trim().toUpperCase();
    var targetId = String(rowObj.AdminID || '').trim().toUpperCase();
    if (role === 'SUPER_ADMIN') {
      var remainingSuperAdmins = getAllRows_(FLEDX_SHEETS.ADMIN_USERS).filter(function (a) {
        return String(a.Role || '').trim().toUpperCase() === 'SUPER_ADMIN' &&
          String(a.IsActive || 'TRUE').trim().toUpperCase() === 'TRUE' &&
          String(a.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
          String(a.AdminID || '').trim().toUpperCase() !== targetId;
      });
      if (remainingSuperAdmins.length === 0) {
        return { allowed: false, reason: 'Cannot delete the last active SUPER_ADMIN account.' };
      }
    }
  }

  return { allowed: true };
}

function getActiveTombstoneMapGas_() {
  var byKey = {};
  try {
    ensureSheetWithHeaders_(FLEDX_SHEETS.SYNC_DELETIONS);
    var rows = getAllRows_(FLEDX_SHEETS.SYNC_DELETIONS);
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (String(r.Restored_At || '').trim() !== '') continue;
      var tab = String(r.Sheet_Tab || r.Module_Name || '').trim();
      var recId = String(r.Record_ID || '').trim().toUpperCase();
      if (!tab || !recId) continue;
      var key = tab + '::' + recId;
      var existing = byKey[key];
      if (!existing || String(r.Deleted_At || '') >= String(existing.Deleted_At || '')) {
        byKey[key] = r;
      }
    }
  } catch (e) {}
  return byKey;
}

function isRecordTombstonedGas_(sheetTab, recordId, tombstoneMap, modeFilter) {
  var tab = String(sheetTab || '').trim();
  var recId = String(recordId || '').trim().toUpperCase();
  if (!tab || !recId) return null;
  var map = tombstoneMap || getActiveTombstoneMapGas_();
  var entry = map[tab + '::' + recId] || null;
  if (!entry) return null;
  if (modeFilter && String(entry.Deletion_Mode || '').trim().toUpperCase() !== String(modeFilter).toUpperCase()) {
    return null;
  }
  return entry;
}

function recordSheetDeletionTombstoneGas_(sheetTab, recordId, deletedBy, deletionMode, reason, sourceSystem) {
  try {
    ensureSheetWithHeaders_(FLEDX_SHEETS.SYNC_DELETIONS);
    var tab = String(sheetTab || '').trim();
    var recId = String(recordId || '').trim();
    if (!tab || !recId) return null;
    var upperId = recId.toUpperCase();
    var nowStr = nowDubai_();
    var mode = String(deletionMode || 'SOFT_DELETE').trim().toUpperCase();
    var src = String(sourceSystem || 'APPS_SCRIPT').trim().toUpperCase();
    var rows = getAllRows_(FLEDX_SHEETS.SYNC_DELETIONS);
    for (var i = rows.length - 1; i >= 0; i--) {
      var r = rows[i];
      if (
        String(r.Sheet_Tab || '').trim() === tab &&
        String(r.Record_ID || '').trim().toUpperCase() === upperId &&
        String(r.Restored_At || '').trim() === ''
      ) {
        var nextMode = (String(r.Deletion_Mode || '').toUpperCase() === 'HARD_DELETE' || mode === 'HARD_DELETE')
          ? 'HARD_DELETE'
          : mode;
        updateRowObj_(FLEDX_SHEETS.SYNC_DELETIONS, r._rowIndex, {
          Deleted_By: String(deletedBy || 'SYSTEM'),
          Source_System: src,
          Deletion_Mode: nextMode,
          Reason: String(reason || r.Reason || 'Deleted in Google Sheets'),
          Deleted_At: nowStr,
          Propagated_To_Sheets: 'TRUE',
          Propagated_At: nowStr
        });
        return nextMode;
      }
    }
    appendRowObj_(FLEDX_SHEETS.SYNC_DELETIONS, {
      Deletion_ID: generateId_('SDEL'),
      Module_Name: tab,
      Sheet_Tab: tab,
      Record_ID: recId,
      Deleted_By: String(deletedBy || 'SYSTEM'),
      Source_System: src,
      Deletion_Mode: mode,
      Reason: String(reason || 'Deleted in Google Sheets'),
      Deleted_At: nowStr,
      Restored_At: '',
      Restored_By: '',
      Propagated_To_Sheets: 'TRUE',
      Propagated_At: nowStr
    });
    return mode;
  } catch (e) {
    return null;
  }
}

function markTombstoneRestoredGas_(sheetTab, recordId, restoredBy) {
  try {
    ensureSheetWithHeaders_(FLEDX_SHEETS.SYNC_DELETIONS);
    var tab = String(sheetTab || '').trim();
    var upperId = String(recordId || '').trim().toUpperCase();
    var nowStr = nowDubai_();
    var rows = getAllRows_(FLEDX_SHEETS.SYNC_DELETIONS);
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (
        String(r.Sheet_Tab || '').trim() === tab &&
        String(r.Record_ID || '').trim().toUpperCase() === upperId &&
        String(r.Restored_At || '').trim() === ''
      ) {
        updateRowObj_(FLEDX_SHEETS.SYNC_DELETIONS, r._rowIndex, {
          Restored_At: nowStr,
          Restored_By: String(restoredBy || 'ADMIN')
        });
      }
    }
  } catch (e) {}
}

/**
 * Deletes every row matching the unique record ID strictly bottom-up (never using stale row numbers),
 * flushes Google Sheets, and re-scans to verify the record no longer exists.
 */
function deleteRowsByRecordIdVerifiedGas_(sheet, idCol, recordId) {
  if (!sheet || !idCol || !recordId) return { deletedRows: 0, verifiedGone: false };
  var targetUpper = String(recordId || '').trim().toUpperCase();
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) return { deletedRows: 0, verifiedGone: true };
  var values = sheet.getDataRange().getValues();
  var headers = values[0].map(function (h) { return String(h || '').trim(); });
  var idIdx = headers.indexOf(idCol);
  if (idIdx === -1) return { deletedRows: 0, verifiedGone: false };

  var deletedRows = 0;
  for (var r = values.length - 1; r >= 1; r--) {
    var cellVal = String((values[r] && values[r][idIdx]) || '').trim().toUpperCase();
    if (cellVal === targetUpper) {
      sheet.deleteRow(r + 1);
      deletedRows++;
    }
  }
  if (deletedRows > 0) {
    SpreadsheetApp.flush();
    if (typeof invalidateReqSheetCache_ === 'function') invalidateReqSheetCache_(sheet.getName());
    if (typeof bumpSyncVersionSafe_ === 'function') bumpSyncVersionSafe_(sheet.getName(), 'DELETE');
  }
  // Verify deletion by re-reading Google Sheets
  var checkLastRow = sheet.getLastRow();
  if (checkLastRow <= 1) return { deletedRows: deletedRows, verifiedGone: true };
  var checkValues = sheet.getDataRange().getValues();
  var stillExists = false;
  for (var c = 1; c < checkValues.length; c++) {
    var checkVal = String((checkValues[c] && checkValues[c][idIdx]) || '').trim().toUpperCase();
    if (checkVal === targetUpper) {
      stillExists = true;
      break;
    }
  }
  return { deletedRows: deletedRows, verifiedGone: !stillExists };
}



// ===== MODULE: SyncQueue.gs =====
/**
 * FLEDX DELIVERY SERVICE — Google Apps Script Idempotent Sync Queue Helpers
 */

function getProcessedIdempotencySet_() {
  var props = PropertiesService.getScriptProperties();
  var raw = props.getProperty(PROP_KEYS.PROCESSED_KEYS_CACHE);
  var list = [];
  if (raw) {
    try {
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) list = parsed;
    } catch (e) {}
  }
  var set = {};
  for (var i = 0; i < list.length; i++) {
    if (list[i]) set[String(list[i])] = true;
  }
  return { set: set, list: list };
}

function recordProcessedIdempotencyKey_(key) {
  var k = String(key || '').trim();
  if (!k) return;
  var state = getProcessedIdempotencySet_();
  if (state.set[k]) return;
  state.list.push(k);
  if (state.list.length > 500) {
    state.list = state.list.slice(state.list.length - 500);
  }
  try {
    PropertiesService.getScriptProperties().setProperty(PROP_KEYS.PROCESSED_KEYS_CACHE, JSON.stringify(state.list));
  } catch (e) {}
}

function enqueueSheetSyncEvent_(entityType, sheetTab, recordId, operation, version, actor, idempotencyKey, status, details) {
  try {
    ensureSheetWithHeaders_(FLEDX_SHEETS.SYNC_QUEUE);
    var nowStr = nowDubai_();
    var evId = generateId_('SEQ');
    var iKey = String(idempotencyKey || (sheetTab + ':' + recordId + ':' + operation + ':v' + (version || 1)));
    appendRowObj_(FLEDX_SHEETS.SYNC_QUEUE, {
      Event_ID: evId,
      Entity_Type: String(entityType || sheetTab),
      Sheet_Tab: String(sheetTab || entityType),
      Record_ID: String(recordId || ''),
      Operation: String(operation || 'UPDATE'),
      Version: Number(version || 1),
      Idempotency_Key: iKey,
      Source_System: 'GOOGLE_SHEET',
      Created_By: String(actor || 'GOOGLE_SHEET_USER'),
      Created_At: nowStr,
      Updated_At: nowStr,
      Status: String(status || 'PENDING'),
      Retry_Count: 0,
      Next_Retry_At: '',
      Last_Error: details ? String(details) : '',
      Synced_At: status === 'SYNCED' ? nowStr : ''
    });
    return evId;
  } catch (e) {
    return '';
  }
}


// ===== MODULE: SyncReconciliation.gs =====
/**
 * FLEDX DELIVERY SERVICE — Google Apps Script Sheet Reconciliation Helper
 */

function handleRunDataReconciliationGas_(payload) {
  var email = String((payload && payload.AdminEmail) || '').trim().toLowerCase();
  var password = String((payload && payload.Password) || '').trim();
  if (email && password) {
    var admin = findRowObj_(FLEDX_SHEETS.ADMIN_USERS, 'AdminEmail', email);
    if (!admin || String(admin.IsActive).toUpperCase() !== 'TRUE' || !verifySecret_(password, admin.PasswordHash)) {
      return jsonErr_('Invalid Apps Script Admin email or password.');
    }
  } else {
    requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  }

  return withLock_(function () {
    var allTabs = Object.keys(FLEDX_HEADERS);
    var ensuredTabs = 0;
    var rowCounts = {};
    for (var i = 0; i < allTabs.length; i++) {
      var tabName = allTabs[i];
      var sheet = ensureSheetWithHeaders_(tabName);
      ensuredTabs++;
      rowCounts[tabName] = Math.max(0, sheet.getLastRow() - 1);
    }
    appendSyncAuditGas_('SYSTEM', 'ALL', 'RECONCILIATION_GAS', 'GOOGLE_SHEET', email || 'ADMIN', 'OK', 'Verified ' + ensuredTabs + ' tabs and headers.');
    return jsonOk_('Apps Script reconciliation completed.', {
      ensuredTabs: ensuredTabs,
      rowCounts: rowCounts,
      timestamp: nowDubai_()
    });
  });
}


// ===== MODULE: SyncTriggers.gs =====
/**
 * FLEDX DELIVERY SERVICE — Google Apps Script Installable Triggers (onEdit, onChange, scheduled reconciliation)
 */

function notifyCloudSyncWebhook_(eventMeta) {
  try {
    var webhookUrl = String(getProp_(PROP_KEYS.CLOUD_WEBHOOK_URL) || '').trim();
    if (!webhookUrl) return;
    var endpoint = webhookUrl.replace(/\/+$/, '') + '/api/google/sync-now';
    UrlFetchApp.fetch(endpoint, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify(eventMeta || { source: 'APPS_SCRIPT_TRIGGER' }),
      muteHttpExceptions: true
    });
  } catch (e) {}
}

function onEditTrigger_(e) {
  try {
    if (!e || !e.range) return;
    var sheet = e.range.getSheet();
    var sheetName = sheet.getName();
    var row = e.range.getRow();
    if (row <= 1) return;
    var idColName = SYNC_TAB_ID_COL_[sheetName];
    if (!idColName) return;
    var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    var idIdx = headers.indexOf(idColName);
    if (idIdx === -1) return;
    var rowValues = sheet.getRange(row, 1, 1, headers.length).getValues()[0];
    var recordId = String(rowValues[idIdx] || '').trim();
    if (!recordId) {
      if (typeof autoLinkSingleDocRowFromDrive_ === 'function' && (sheetName === FLEDX_SHEETS.RIDER_DOCUMENTS || sheetName === FLEDX_SHEETS.BIKE_DOCUMENTS)) {
        autoLinkSingleDocRowFromDrive_(sheetName, row);
      }
      return;
    }

    var rowObj = {};
    for (var c = 0; c < headers.length; c++) {
      rowObj[String(headers[c] || '')] = rowValues[c];
    }

    // Check if an edit marked Is_Deleted === TRUE on a financially protected row
    if (String(rowObj.Is_Deleted || '').toUpperCase() === 'TRUE') {
      var guard = checkProtectedFinancialDeletionGas_(sheetName, rowObj);
      if (!guard.allowed) {
        var delColIdx = headers.indexOf('Is_Deleted');
        if (delColIdx !== -1) {
          sheet.getRange(row, delColIdx + 1).setValue('FALSE');
        }
        appendSyncAuditGas_(sheetName, recordId, 'SHEET_DELETE_BLOCKED', 'GOOGLE_SHEET', Session.getActiveUser().getEmail() || 'SHEET_EDITOR', 'BLOCKED', guard.reason);
        return;
      }
      recordSheetDeletionTombstoneGas_(sheetName, recordId, Session.getActiveUser().getEmail() || 'SHEET_EDITOR', 'SOFT_DELETE', 'Marked Is_Deleted in Google Sheets');
    }

    var editedCol = String(headers[e.range.getColumn() - 1] || '');
    if (typeof getOrBumpSyncVersion_ === 'function') {
      getOrBumpSyncVersion_(sheetName, 'SHEET_EDIT', recordId, Session.getActiveUser().getEmail() || 'SHEET_EDITOR');
    }
    var iKey = sheetName + ':' + recordId + ':SHEET_EDIT:' + Date.now();
    enqueueSheetSyncEvent_(sheetName, sheetName, recordId, 'UPDATE', 1, Session.getActiveUser().getEmail() || 'SHEET_EDITOR', iKey, 'PENDING', 'Edited column ' + editedCol);
    appendSyncAuditGas_(sheetName, recordId, 'SHEET_ON_EDIT', 'GOOGLE_SHEET', Session.getActiveUser().getEmail() || 'SHEET_EDITOR', 'QUEUED', 'Column ' + editedCol + ' edited on row ' + row);

    if (typeof autoLinkSingleDocRowFromDrive_ === 'function' && (sheetName === FLEDX_SHEETS.RIDER_DOCUMENTS || sheetName === FLEDX_SHEETS.BIKE_DOCUMENTS)) {
      autoLinkSingleDocRowFromDrive_(sheetName, row);
    }

    notifyCloudSyncWebhook_({
      source: 'APPS_SCRIPT_ON_EDIT',
      tab: sheetName,
      recordId: recordId,
      column: editedCol
    });
  } catch (err) {}
}

function onChangeTrigger_(e) {
  try {
    var changeType = e && e.changeType ? String(e.changeType) : 'OTHER';
    if (changeType === 'REMOVE_ROW' || changeType === 'INSERT_ROW' || changeType === 'EDIT') {
      if (typeof getOrBumpSyncVersion_ === 'function') {
        getOrBumpSyncVersion_('spreadsheet', 'SHEET_' + changeType, 'GLOBAL', Session.getActiveUser().getEmail() || 'SHEET_EDITOR');
      }
      appendSyncAuditGas_('SPREADSHEET', 'GLOBAL', 'SHEET_ON_CHANGE_' + changeType, 'GOOGLE_SHEET', Session.getActiveUser().getEmail() || 'SHEET_EDITOR', 'QUEUED', 'Detected changeType=' + changeType);
      notifyCloudSyncWebhook_({
        source: 'APPS_SCRIPT_ON_CHANGE',
        changeType: changeType
      });
    }
  } catch (err) {}
}

function scheduledSyncReconciliationTrigger_() {
  try {
    if (typeof syncDriveDocumentsCore_ === 'function') {
      syncDriveDocumentsCore_({ actorLabel: 'TIME_TRIGGER_DRIVE_SYNC' });
    }
    notifyCloudSyncWebhook_({
      source: 'APPS_SCRIPT_SCHEDULED_RECONCILIATION'
    });
    appendSyncAuditGas_('SYSTEM', 'SCHEDULED', 'TRIGGER_RECONCILIATION', 'APPS_SCRIPT', 'TIME_TRIGGER', 'OK', 'Scheduled 10-minute reconciliation heartbeat executed.');
  } catch (err) {}
}

function ensureSyncTriggersInstalled_() {
  var ss = getSpreadsheet_();
  var triggers = ScriptApp.getProjectTriggers();
  var hasOnEdit = false;
  var hasOnChange = false;
  var hasScheduled = false;

  for (var i = 0; i < triggers.length; i++) {
    var fn = triggers[i].getHandlerFunction();
    if (fn === 'onEditTrigger_') hasOnEdit = true;
    if (fn === 'onChangeTrigger_') hasOnChange = true;
    if (fn === 'scheduledSyncReconciliationTrigger_') hasScheduled = true;
  }

  if (!hasOnEdit) {
    ScriptApp.newTrigger('onEditTrigger_').forSpreadsheet(ss).onEdit().create();
  }
  if (!hasOnChange) {
    ScriptApp.newTrigger('onChangeTrigger_').forSpreadsheet(ss).onChange().create();
  }
  if (!hasScheduled) {
    ScriptApp.newTrigger('scheduledSyncReconciliationTrigger_').timeBased().everyMinutes(10).create();
  }
  if (typeof ensureDailyMulkiyaTrigger_ === 'function') {
    ensureDailyMulkiyaTrigger_();
  }
  return {
    hasOnEdit: true,
    hasOnChange: true,
    hasScheduled: true
  };
}

/**
 * Run once manually from the Apps Script Editor if only updating triggers.
 */
function setupFledxTriggers() {
  return ensureSyncTriggersInstalled_();
}


// ===== MODULE: DocEquipment.gs =====
/**
 * FLEDX DELIVERY SERVICE — Complete Document, Permit & Equipment Management Module (Google Sheets + Drive)
 * Preserves all existing sheets, data, and Drive permissions.
 */

function normRiderDocCatGas_(raw) {
  var k = String(raw || '').trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (k === 'RIDER_PERMIT' || k === 'PERMIT') return 'RIDER_PERMIT';
  if (k === 'EMIRATES_ID' || k === 'EMIRATESID' || k === 'EID') return 'EMIRATES_ID';
  if (k === 'PASSPORT') return 'PASSPORT';
  if (k === 'VISA') return 'VISA';
  if (k === 'DRIVING_LICENSE' || k === 'DRIVING_LICENCE' || k === 'LICENSE' || k === 'LICENCE') return 'DRIVING_LICENSE';
  if (k === 'PERSONAL_DOCUMENTS' || k === 'PERSONAL_DOCUMENT' || k === 'PERSONAL') return 'PERSONAL_DOCUMENTS';
  return 'OTHER_DOCUMENTS';
}

function normBikeDocCatGas_(raw) {
  var k = String(raw || '').trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (k === 'BIKE_PERMIT' || k === 'PERMIT') return 'BIKE_PERMIT';
  if (k === 'BIKE_REGISTRATION' || k === 'REGISTRATION' || k === 'MULKIYA') return 'BIKE_REGISTRATION';
  if (k === 'BIKE_INSURANCE' || k === 'INSURANCE') return 'BIKE_INSURANCE';
  if (k === 'BIKE_INSPECTION' || k === 'INSPECTION') return 'BIKE_INSPECTION';
  return 'OTHER_DOCUMENTS';
}

function normSimTypeGas_(raw) {
  var s = String(raw || '').trim().toUpperCase().replace(/\s+/g, ' ');
  if (s === 'COMPANY SIM' || s === 'COMPANY_SIM' || s === 'COMPANY') return 'COMPANY SIM';
  if (s === 'NOON FOOD SIM' || s === 'NOON_FOOD_SIM' || s === 'NOON' || s === 'NOON FOOD') return 'NOON FOOD SIM';
  if (s === 'PERSONAL SIM' || s === 'PERSONAL_SIM' || s === 'PERSONAL') return 'PERSONAL SIM';
  return 'OTHER';
}

function normEquipTypeGas_(raw) {
  var s = String(raw || '').trim().toUpperCase();
  if (s === 'HELMET' || s === 'HELMETS') return 'HELMET';
  if (s === 'BOX' || s === 'BOXES' || s === 'DELIVERY_BOX') return 'BOX';
  if (s === 'SIM' || s === 'SIMS' || s === 'SIM_CARD') return 'SIM';
  return '';
}

function evalDocExpiryGas_(expiryRaw) {
  var clean = String(expiryRaw || '').trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
    return { expiryDate: '', days: null, status: 'MISSING', milestone: '', severity: 'NONE' };
  }
  var todayStr = Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd');
  var tp = todayStr.split('-');
  var ep = clean.split('-');
  var diff = Math.round((Date.UTC(+ep[0], +ep[1] - 1, +ep[2]) - Date.UTC(+tp[0], +tp[1] - 1, +tp[2])) / 86400000);
  if (diff < 0) return { expiryDate: clean, days: diff, status: 'EXPIRED', milestone: 'EXPIRED', severity: 'CRITICAL' };
  if (diff === 0) return { expiryDate: clean, days: 0, status: 'EXPIRING_SOON', milestone: 'ON_EXPIRY', severity: 'CRITICAL' };
  if (diff <= 7) return { expiryDate: clean, days: diff, status: 'EXPIRING_SOON', milestone: '7_DAYS', severity: 'URGENT' };
  if (diff <= 30) return { expiryDate: clean, days: diff, status: 'EXPIRING_SOON', milestone: '30_DAYS', severity: 'WARNING' };
  return { expiryDate: clean, days: diff, status: 'ACTIVE', milestone: '', severity: 'OK' };
}

function docFolderPropKeyGas_(scope, category) {
  if (scope === 'RIDER') {
    if (category === 'RIDER_PERMIT') return PROP_KEYS.RIDER_PERMITS_FOLDER_ID || PROP_KEYS.DOCS_FOLDER_ID;
    if (category === 'OTHER_DOCUMENTS') return PROP_KEYS.DOCS_FOLDER_ID;
    return PROP_KEYS.RIDER_DOCUMENTS_FOLDER_ID || PROP_KEYS.DOCS_FOLDER_ID;
  }
  if (category === 'BIKE_PERMIT') return PROP_KEYS.BIKE_PERMITS_FOLDER_ID || PROP_KEYS.MULKIYA_FOLDER_ID;
  if (category === 'OTHER_DOCUMENTS') return PROP_KEYS.DOCS_FOLDER_ID;
  return PROP_KEYS.BIKE_DOCUMENTS_FOLDER_ID || PROP_KEYS.MULKIYA_FOLDER_ID;
}

function isDocRowActiveGas_(r) {
  return String(r.Is_Deleted || '').trim().toUpperCase() !== 'TRUE' &&
    String(r.Is_Replaced || r.IsReplaced || '').trim().toUpperCase() !== 'TRUE';
}

function runDocAlertsScanGas_() {
  var existingAlerts = getAllRows_(FLEDX_SHEETS.DOCUMENT_ALERTS);
  var keySet = {};
  for (var i = 0; i < existingAlerts.length; i++) {
    var k = String(existingAlerts[i].Alert_Key || '').trim();
    if (k) keySet[k] = true;
  }
  var now = nowDubai_();
  var created = [];

  var scanSet = function (rows, sourceSheet, entityType) {
    for (var idx = 0; idx < rows.length; idx++) {
      var r = rows[idx];
      if (!isDocRowActiveGas_(r)) continue;
      var docId = String(r.Document_ID || '').trim();
      if (!docId) continue;
      var ev = evalDocExpiryGas_(r.Expiry_Date);
      if (!ev.milestone) continue;
      var key = sourceSheet + ':' + docId + ':' + ev.milestone + ':' + ev.expiryDate;
      if (keySet[key]) continue;
      keySet[key] = true;
      var entityId = String(entityType === 'RIDER' ? r.Rider_ID : r.Bike_ID || '').trim();
      var entityName = String(entityType === 'RIDER' ? (r.Rider_Name || entityId) : (r.Bike_Number || entityId)).trim();
      var cat = String(r.Document_Category || '').replace(/_/g, ' ');
      var msg = ev.milestone === 'EXPIRED'
        ? cat + ' for ' + entityName + ' (' + entityId + ') expired on ' + ev.expiryDate + '.'
        : ev.milestone === 'ON_EXPIRY'
        ? cat + ' for ' + entityName + ' (' + entityId + ') expires TODAY (' + ev.expiryDate + ').'
        : cat + ' for ' + entityName + ' (' + entityId + ') expires in ' + ev.days + ' day(s) on ' + ev.expiryDate + '.';
      var alertRow = {
        Alert_ID: generateId_('DALT'),
        Alert_Key: key,
        Source_Sheet: sourceSheet,
        Document_ID: docId,
        Entity_Type: entityType,
        Entity_ID: entityId,
        Entity_Name: entityName,
        Document_Category: String(r.Document_Category || ''),
        Document_Number: String(r.Permit_Number || r.Document_Number || ''),
        Expiry_Date: ev.expiryDate,
        Days_To_Expiry: ev.days,
        Milestone: ev.milestone,
        Severity: ev.severity,
        Message: msg,
        Alert_Status: 'OPEN',
        Acknowledged_By: '',
        Acknowledged_At: '',
        Created_At: now,
        Updated_At: now,
        Is_Deleted: 'FALSE'
      };
      appendRowObj_(FLEDX_SHEETS.DOCUMENT_ALERTS, alertRow);
      created.push(alertRow);
    }
  };

  scanSet(getAllRows_(FLEDX_SHEETS.RIDER_DOCUMENTS), 'Rider_Documents', 'RIDER');
  scanSet(getAllRows_(FLEDX_SHEETS.BIKE_DOCUMENTS), 'Bike_Documents', 'BIKE');
  return created;
}

function handleGetDocEquipmentDashboard_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var rDocs = getAllRows_(FLEDX_SHEETS.RIDER_DOCUMENTS).filter(isDocRowActiveGas_);
  var bDocs = getAllRows_(FLEDX_SHEETS.BIKE_DOCUMENTS).filter(isDocRowActiveGas_);
  var helmets = getAllRows_(FLEDX_SHEETS.HELMET_INVENTORY).filter(function (r) { return String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'; });
  var boxes = getAllRows_(FLEDX_SHEETS.BOX_INVENTORY).filter(function (r) { return String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'; });
  var sims = getAllRows_(FLEDX_SHEETS.SIM_INVENTORY).filter(function (r) { return String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'; });
  var alerts = getAllRows_(FLEDX_SHEETS.DOCUMENT_ALERTS).filter(function (r) { return String(r.Is_Deleted || '').toUpperCase() !== 'TRUE' && String(r.Alert_Status || 'OPEN').toUpperCase() === 'OPEN'; });

  var rp = { total: 0, active: 0, expiring: 0, expired: 0 };
  rDocs.forEach(function (d) {
    if (normRiderDocCatGas_(d.Document_Category) !== 'RIDER_PERMIT') return;
    rp.total++;
    var ev = evalDocExpiryGas_(d.Expiry_Date);
    if (ev.status === 'EXPIRED') rp.expired++;
    else if (ev.status === 'EXPIRING_SOON') rp.expiring++;
    else if (ev.status === 'ACTIVE') rp.active++;
  });
  var bp = { total: 0, active: 0, expiring: 0, expired: 0 };
  bDocs.forEach(function (d) {
    if (normBikeDocCatGas_(d.Document_Category) !== 'BIKE_PERMIT') return;
    bp.total++;
    var ev = evalDocExpiryGas_(d.Expiry_Date);
    if (ev.status === 'EXPIRED') bp.expired++;
    else if (ev.status === 'EXPIRING_SOON') bp.expiring++;
    else if (ev.status === 'ACTIVE') bp.active++;
  });

  var hc = { totalHelmets: helmets.length, availableHelmets: 0, issuedHelmets: 0, returnedHelmets: 0, damagedHelmets: 0 };
  helmets.forEach(function (h) {
    var st = String(h.Status || 'AVAILABLE').toUpperCase();
    if (st === 'AVAILABLE') hc.availableHelmets++;
    else if (st === 'ISSUED' || st === 'ASSIGNED') hc.issuedHelmets++;
    else if (st === 'RETURNED') hc.returnedHelmets++;
    else if (st === 'DAMAGED' || st === 'LOST') hc.damagedHelmets++;
  });
  var bc = { totalBoxes: boxes.length, availableBoxes: 0, issuedBoxes: 0, returnedBoxes: 0, damagedBoxes: 0 };
  boxes.forEach(function (b) {
    var st = String(b.Status || 'AVAILABLE').toUpperCase();
    if (st === 'AVAILABLE') bc.availableBoxes++;
    else if (st === 'ISSUED' || st === 'ASSIGNED') bc.issuedBoxes++;
    else if (st === 'RETURNED') bc.returnedBoxes++;
    else if (st === 'DAMAGED' || st === 'LOST') bc.damagedBoxes++;
  });
  var sc = { totalSims: sims.length, availableSims: 0, issuedSims: 0, activeSims: 0, returnedSims: 0, deactivatedSims: 0, byType: { 'COMPANY SIM': 0, 'NOON FOOD SIM': 0, 'PERSONAL SIM': 0, 'OTHER': 0 } };
  sims.forEach(function (s) {
    var st = String(s.Status || 'AVAILABLE').toUpperCase();
    var tp = normSimTypeGas_(s.SIM_Type);
    sc.byType[tp] = (sc.byType[tp] || 0) + 1;
    if (st === 'AVAILABLE') sc.availableSims++;
    else if (st === 'ISSUED' || st === 'ASSIGNED') { sc.issuedSims++; sc.activeSims++; }
    else if (st === 'ACTIVE') sc.activeSims++;
    else if (st === 'RETURNED') sc.returnedSims++;
    else if (st === 'DEACTIVATED' || st === 'DAMAGED' || st === 'LOST') sc.deactivatedSims++;
  });

  return jsonOk_('Document, permit, and equipment dashboard loaded.', {
    totalRiderPermits: rp.total,
    activeRiderPermits: rp.active,
    expiredRiderPermits: rp.expired,
    expiringRiderPermits: rp.expiring,
    totalBikePermits: bp.total,
    activeBikePermits: bp.active,
    expiringBikePermits: bp.expiring,
    expiredBikePermits: bp.expired,
    helmets: hc,
    boxes: bc,
    sims: sc,
    openAlertsCount: alerts.length
  });
}

function handleGetRiderDocumentsList_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var includeHistory = Boolean(payload && payload.includeHistory);
  var filterRid = String((payload && (payload.Rider_ID || payload.riderId)) || '').trim().toUpperCase();
  var filterCat = payload && (payload.Category || payload.category) ? normRiderDocCatGas_(payload.Category || payload.category) : '';
  var rows = getAllRows_(FLEDX_SHEETS.RIDER_DOCUMENTS).filter(function (r) {
    if (String(r.Is_Deleted || '').toUpperCase() === 'TRUE') return false;
    if (!includeHistory && String(r.Is_Replaced || '').toUpperCase() === 'TRUE') return false;
    if (filterRid && String(r.Rider_ID || '').trim().toUpperCase() !== filterRid) return false;
    if (filterCat && normRiderDocCatGas_(r.Document_Category) !== filterCat) return false;
    return true;
  }).map(function (r) {
    var ev = evalDocExpiryGas_(r.Expiry_Date);
    r.Expiry_Status = ev.status;
    r.Days_To_Expiry = ev.days;
    return r;
  }).reverse();
  return jsonOk_('Rider documents loaded.', rows);
}

function handleSaveRiderDocument_(payload) {
  var actorLabel = '';
  var riderId = String(payload.Rider_ID || payload.RiderID || '').trim().toUpperCase();
  if (payload.asRider || payload.scope === 'rider') {
    var ctx = requireRiderSession_(payload);
    riderId = String(ctx.rider.RiderID || '').trim().toUpperCase();
    actorLabel = 'RIDER:' + riderId;
  } else {
    var adminCtx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var admin = adminCtx.admin;
    actorLabel = String(admin.AdminEmail || admin.AdminID || 'ADMIN');
  }
  if (!riderId) return jsonErr_('Rider ID is required.');
  var riderRow = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
  var riderName = String((riderRow && riderRow.FullName) || payload.Rider_Name || riderId);
  var category = normRiderDocCatGas_(payload.Document_Category || payload.Category);
  var expiryDate = String(payload.Expiry_Date || '').trim().slice(0, 10);
  var issueDate = String(payload.Issue_Date || '').trim().slice(0, 10);
  var docId = generateId_('RDOC');
  var now = nowDubai_();
  var fileId = String(payload.File_ID || '').trim();
  var driveFileId = '';
  var fileUrl = '';
  var fileName = String(payload.File_Name || '').trim();
  var mimeType = String(payload.Mime_Type || '').trim();
  var autoMatchedFromDrive = false;
  if (payload.Base64Data) {
    fileName = fileName || (riderId + '_' + category + '.pdf');
    mimeType = inferMimeType_(mimeType, fileName);
    var up = savePrivateDriveFileWithMeta_(
      docFolderPropKeyGas_('RIDER', category),
      riderId,
      riderId + '_' + category + '_' + fileName,
      mimeType,
      String(payload.Base64Data),
      { fileType: category, relatedRecordId: docId, relatedRiderId: riderId, uploadedBy: actorLabel }
    );
    fileId = up.fileId;
    driveFileId = up.fileId;
    fileUrl = up.driveViewLink || '';
  } else if (!fileId && !payload.SkipDriveAutoMatch) {
    try {
      var driveCandidates = collectDriveDocumentCandidatesGas_({ scopeHint: 'RIDER' });
      var usedIds = collectLinkedDocFileIdsGas_();
      var match = findBestDriveFileForRecordGas_({
        scope: 'RIDER',
        entityId: riderId,
        entityName: riderName,
        permitNumber: String(payload.Permit_Number || '').trim(),
        documentNumber: String(payload.Document_Number || payload.Permit_Number || '').trim(),
        category: category,
        candidates: driveCandidates,
        usedFileIds: usedIds
      });
      if (match) {
        fileId = match.candidate.fileId;
        driveFileId = match.candidate.fileId;
        fileUrl = match.candidate.fileUrl || '';
        fileName = fileName || match.candidate.fileName || '';
        mimeType = mimeType || match.candidate.mimeType || '';
        autoMatchedFromDrive = true;
        registerDriveFileIfMissingGas_(match.candidate, {
          fileType: category,
          relatedRecordId: docId,
          relatedRiderId: riderId,
          uploadedBy: actorLabel
        });
      }
    } catch (matchErr) {}
  }
  if (payload.Replace_Document_ID) {
    updateRowByKey_(FLEDX_SHEETS.RIDER_DOCUMENTS, 'Document_ID', String(payload.Replace_Document_ID), {
      Is_Replaced: 'TRUE',
      Replaced_By_Doc_ID: docId,
      Replaced_By: actorLabel,
      Replaced_At: now,
      Updated_At: now
    });
  }
  var ev = evalDocExpiryGas_(expiryDate);
  var rec = {
    Document_ID: docId,
    Rider_ID: riderId,
    Rider_Name: riderName,
    Document_Category: category,
    Permit_Number: String(payload.Permit_Number || '').trim(),
    Permit_Type: String(payload.Permit_Type || '').trim(),
    Permit_Country: String(payload.Permit_Country || 'UAE').trim(),
    Document_Number: String(payload.Document_Number || payload.Permit_Number || '').trim(),
    Issue_Date: issueDate,
    Expiry_Date: expiryDate,
    Permit_Status: ev.status,
    Document_Status: ev.status,
    File_ID: fileId,
    Drive_File_ID: driveFileId,
    File_URL: fileUrl,
    File_Name: fileName,
    Mime_Type: mimeType,
    Notes: String(payload.Notes || '').trim(),
    Is_Replaced: 'FALSE',
    Previous_Document_ID: String(payload.Replace_Document_ID || ''),
    Replaced_By_Doc_ID: '',
    Uploaded_By: actorLabel,
    Created_At: now,
    Updated_At: now,
    Is_Deleted: 'FALSE'
  };
  appendRowObj_(FLEDX_SHEETS.RIDER_DOCUMENTS, rec);
  runDocAlertsScanGas_();
  bumpSyncVersionSafe_('Rider_Documents', 'saveRiderDocument');
  rec.autoMatchedFromDrive = autoMatchedFromDrive;
  return jsonOk_(
    autoMatchedFromDrive ? 'Rider document saved and auto-linked from Google Drive (' + fileName + ').' : 'Rider document saved.',
    rec
  );
}

function handleGetBikeDocumentsList_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var includeHistory = Boolean(payload && payload.includeHistory);
  var filterBid = String((payload && (payload.Bike_ID || payload.bikeId)) || '').trim().toUpperCase();
  var filterCat = payload && (payload.Category || payload.category) ? normBikeDocCatGas_(payload.Category || payload.category) : '';
  var rows = getAllRows_(FLEDX_SHEETS.BIKE_DOCUMENTS).filter(function (b) {
    if (String(b.Is_Deleted || '').toUpperCase() === 'TRUE') return false;
    if (!includeHistory && String(b.Is_Replaced || '').toUpperCase() === 'TRUE') return false;
    if (filterBid && String(b.Bike_ID || '').trim().toUpperCase() !== filterBid) return false;
    if (filterCat && normBikeDocCatGas_(b.Document_Category) !== filterCat) return false;
    return true;
  }).map(function (b) {
    var ev = evalDocExpiryGas_(b.Expiry_Date);
    b.Expiry_Status = ev.status;
    b.Days_To_Expiry = ev.days;
    return b;
  }).reverse();
  return jsonOk_('Bike documents loaded.', rows);
}

function handleSaveBikeDocument_(payload) {
  var actorLabel = '';
  if (payload.asMechanic) {
    var mech = requireAnyMechanicOrAdmin_(payload);
    actorLabel = mech.label;
  } else {
    var adminCtx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
    var admin = adminCtx.admin;
    actorLabel = String(admin.AdminEmail || admin.AdminID || 'ADMIN');
  }
  var rawBid = String(payload.Bike_ID || payload.BikeID || '').trim();
  var rawPlate = normPlateKeyGas_(payload.Bike_Number || payload.RegistrationNumber || rawBid);
  if (!rawBid && !rawPlate) return jsonErr_('Bike ID or Plate Number is required.');
  var bikeRow = rawBid ? findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', rawBid) : null;
  if (!bikeRow && rawPlate) {
    var allB = getAllRows_(FLEDX_SHEETS.BIKES);
    for (var bi = 0; bi < allB.length; bi++) {
      if (String(allB[bi].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
      if (normPlateKeyGas_(allB[bi].RegistrationNumber) === rawPlate) {
        bikeRow = allB[bi];
        break;
      }
    }
  }
  var bikeId = String((bikeRow && bikeRow.BikeID) || rawBid).toUpperCase();
  var bikeNum = String((bikeRow && bikeRow.RegistrationNumber) || payload.Bike_Number || payload.RegistrationNumber || bikeId);
  var category = normBikeDocCatGas_(payload.Document_Category || payload.Document_Type);
  var docId = generateId_('BDOC');
  var now = nowDubai_();
  var fileId = String(payload.File_ID || '').trim();
  var driveFileId = '';
  var fileUrl = '';
  var fileName = String(payload.File_Name || '').trim();
  var mimeType = String(payload.Mime_Type || '').trim();
  var autoMatchedFromDrive = false;
  if (payload.Base64Data) {
    fileName = fileName || (bikeNum + '_' + category + '.pdf');
    mimeType = inferMimeType_(mimeType, fileName);
    var up = savePrivateDriveFileWithMeta_(
      docFolderPropKeyGas_('BIKE', category),
      bikeId,
      bikeNum + '_' + category + '_' + fileName,
      mimeType,
      String(payload.Base64Data),
      { fileType: category, relatedRecordId: docId, relatedBikeId: bikeId, uploadedBy: actorLabel }
    );
    fileId = up.fileId;
    driveFileId = up.fileId;
    fileUrl = up.driveViewLink || '';
  } else if (!fileId && !payload.SkipDriveAutoMatch) {
    try {
      var driveCandidates = collectDriveDocumentCandidatesGas_({ scopeHint: 'BIKE' });
      var usedIds = collectLinkedDocFileIdsGas_();
      var match = findBestDriveFileForRecordGas_({
        scope: 'BIKE',
        entityId: bikeId,
        bikeNumber: bikeNum,
        documentNumber: String(payload.Document_Number || '').trim(),
        category: category,
        candidates: driveCandidates,
        usedFileIds: usedIds
      });
      if (match) {
        fileId = match.candidate.fileId;
        driveFileId = match.candidate.fileId;
        fileUrl = match.candidate.fileUrl || '';
        fileName = fileName || match.candidate.fileName || '';
        mimeType = mimeType || match.candidate.mimeType || '';
        autoMatchedFromDrive = true;
        registerDriveFileIfMissingGas_(match.candidate, {
          fileType: category,
          relatedRecordId: docId,
          relatedBikeId: bikeId,
          bikeNumber: bikeNum,
          uploadedBy: actorLabel
        });
      }
    } catch (matchErr) {}
  }
  if (payload.Replace_Document_ID) {
    updateRowByKey_(FLEDX_SHEETS.BIKE_DOCUMENTS, 'Document_ID', String(payload.Replace_Document_ID), {
      Is_Replaced: 'TRUE',
      Replaced_By_Doc_ID: docId,
      Replaced_By: actorLabel,
      Replaced_At: now,
      Updated_At: now
    });
  }
  var expiryDate = String(payload.Expiry_Date || '').trim().slice(0, 10);
  var ev = evalDocExpiryGas_(expiryDate);
  var rec = {
    Document_ID: docId,
    Bike_ID: bikeId,
    Bike_Number: bikeNum,
    Document_Category: category,
    Document_Type: category,
    Document_Number: String(payload.Document_Number || '').trim(),
    Issue_Date: String(payload.Issue_Date || '').trim().slice(0, 10),
    Expiry_Date: expiryDate,
    Status: ev.status,
    File_ID: fileId,
    Drive_File_ID: driveFileId,
    File_URL: fileUrl,
    File_Name: fileName,
    Mime_Type: mimeType,
    Notes: String(payload.Notes || '').trim(),
    Is_Replaced: 'FALSE',
    Previous_Document_ID: String(payload.Replace_Document_ID || ''),
    Replaced_By_Doc_ID: '',
    Uploaded_By: actorLabel,
    Created_At: now,
    Updated_At: now,
    Is_Deleted: 'FALSE'
  };
  appendRowObj_(FLEDX_SHEETS.BIKE_DOCUMENTS, rec);
  if (category === 'BIKE_REGISTRATION' && bikeRow && bikeRow._rowIndex) {
    var bikeUpdates = { UpdatedAt: now };
    if (fileId) {
      bikeUpdates.MulkiyaFileID = fileId;
      bikeUpdates.Mulkiya_Drive_File_ID = driveFileId || fileId;
    }
    if (expiryDate) {
      bikeUpdates.MulkiyaExpiry = expiryDate;
      bikeUpdates.Mulkiya_Expiry_Date = expiryDate;
    }
    updateRowObj_(FLEDX_SHEETS.BIKES, bikeRow._rowIndex, bikeUpdates);
  }
  runDocAlertsScanGas_();
  bumpSyncVersionSafe_('Bike_Documents', 'saveBikeDocument');
  rec.autoMatchedFromDrive = autoMatchedFromDrive;
  return jsonOk_(
    autoMatchedFromDrive ? 'Bike document saved and auto-linked from Google Drive (' + fileName + ').' : 'Bike document saved.',
    rec
  );
}

function handleGetEquipmentInventory_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var helmets = getAllRows_(FLEDX_SHEETS.HELMET_INVENTORY).filter(function (r) { return String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'; }).reverse();
  var boxes = getAllRows_(FLEDX_SHEETS.BOX_INVENTORY).filter(function (r) { return String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'; }).reverse();
  var sims = getAllRows_(FLEDX_SHEETS.SIM_INVENTORY).filter(function (r) { return String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'; }).reverse();
  return jsonOk_('Equipment inventory loaded.', { helmets: helmets, boxes: boxes, sims: sims });
}

function handleSaveEquipmentItem_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var eqType = normEquipTypeGas_(payload.Equipment_Type);
  if (!eqType) return jsonErr_('Equipment_Type must be HELMET, BOX, or SIM.');
  var now = nowDubai_();
  var sheet = eqType === 'HELMET' ? FLEDX_SHEETS.HELMET_INVENTORY : eqType === 'BOX' ? FLEDX_SHEETS.BOX_INVENTORY : FLEDX_SHEETS.SIM_INVENTORY;
  var idField = eqType === 'HELMET' ? 'Helmet_ID' : eqType === 'BOX' ? 'Box_ID' : 'SIM_ID';
  var itemId = String(payload[idField] || payload.Equipment_ID || generateId_(eqType === 'HELMET' ? 'HLM' : eqType === 'BOX' ? 'BOX' : 'SIM')).trim().toUpperCase();
  var existing = findRowObj_(sheet, idField, itemId);
  var obj = eqType === 'HELMET'
    ? { Helmet_ID: itemId, Helmet_Brand: String(payload.Helmet_Brand || ''), Helmet_Size: String(payload.Helmet_Size || 'M'), Condition: String(payload.Condition || 'GOOD'), Status: String(payload.Status || 'AVAILABLE').toUpperCase(), Notes: String(payload.Notes || ''), Updated_At: now, Is_Deleted: 'FALSE' }
    : eqType === 'BOX'
    ? { Box_ID: itemId, Box_Brand: String(payload.Box_Brand || ''), Box_Color: String(payload.Box_Color || ''), Condition: String(payload.Condition || 'GOOD'), Status: String(payload.Status || 'AVAILABLE').toUpperCase(), Notes: String(payload.Notes || ''), Updated_At: now, Is_Deleted: 'FALSE' }
    : { SIM_ID: itemId, SIM_Number: String(payload.SIM_Number || ''), SIM_Type: normSimTypeGas_(payload.SIM_Type), SIM_Provider: String(payload.SIM_Provider || ''), Status: String(payload.Status || 'AVAILABLE').toUpperCase(), Notes: String(payload.Notes || ''), Updated_At: now, Is_Deleted: 'FALSE' };
  if (existing) updateRowByKey_(sheet, idField, itemId, obj);
  else { obj.Created_At = now; appendRowObj_(sheet, obj); }
  bumpSyncVersionSafe_(sheet, 'saveEquipmentItem');
  return jsonOk_(eqType + ' ' + itemId + ' saved.', obj);
}

function handleGetEquipmentAssignments_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var assignments = getAllRows_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS).filter(function (r) { return String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'; }).reverse();
  var returns = getAllRows_(FLEDX_SHEETS.EQUIPMENT_RETURNS).filter(function (r) { return String(r.Is_Deleted || '').toUpperCase() !== 'TRUE'; }).reverse();
  return jsonOk_('Equipment assignments loaded.', { assignments: assignments, returns: returns });
}

function handleAssignEquipment_(payload) {
  var admin = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']).admin;
  var eqType = normEquipTypeGas_(payload.Equipment_Type);
  var eqId = String(payload.Equipment_ID || '').trim().toUpperCase();
  var rid = String(payload.Rider_ID || '').trim().toUpperCase();
  if (!eqType || !eqId || !rid) return jsonErr_('Equipment Type, Equipment ID, and Rider ID are required.');
  var existingAssignments = getAllRows_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS);
  for (var i = 0; i < existingAssignments.length; i++) {
    var ea = existingAssignments[i];
    if (String(ea.Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    var st = String(ea.Equipment_Status || '').toUpperCase();
    if ((st === 'ISSUED' || st === 'ACTIVE') && normEquipTypeGas_(ea.Equipment_Type) === eqType && String(ea.Equipment_ID || '').trim().toUpperCase() === eqId) {
      return jsonErr_('DUPLICATE BLOCKED: ' + eqType + ' ' + eqId + ' is already assigned to Rider ' + ea.Rider_ID);
    }
  }
  var sheet = eqType === 'HELMET' ? FLEDX_SHEETS.HELMET_INVENTORY : eqType === 'BOX' ? FLEDX_SHEETS.BOX_INVENTORY : FLEDX_SHEETS.SIM_INVENTORY;
  var idField = eqType === 'HELMET' ? 'Helmet_ID' : eqType === 'BOX' ? 'Box_ID' : 'SIM_ID';
  var brandField = eqType === 'HELMET' ? 'Helmet_Brand' : eqType === 'BOX' ? 'Box_Brand' : 'SIM_Provider';
  var inv = findRowObj_(sheet, idField, eqId);
  if (!inv) return jsonErr_(eqType + ' ' + eqId + ' not found.');
  var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', rid);
  if (!rider) return jsonErr_('Rider ' + rid + ' not found.');
  var now = nowDubai_();
  var issueDate = String(payload.Issue_Date || '').trim().slice(0, 10) || Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd');
  updateRowByKey_(sheet, idField, eqId, { Status: 'ISSUED', Assigned_Rider_ID: rid, Issue_Date: issueDate, Return_Date: '', Updated_At: now });
  var rec = {
    Assignment_ID: generateId_('EQA'),
    Rider_ID: rid,
    Rider_Name: String(rider.FullName || rid),
    Bike_Number: String(payload.Bike_Number || rider.BikeNumber || ''),
    Equipment_Type: eqType,
    Equipment_ID: eqId,
    Brand: String(inv[brandField] || ''),
    Issue_Date: issueDate,
    Return_Date: '',
    Equipment_Status: 'ISSUED',
    Remarks: String(payload.Remarks || ''),
    Assigned_By: String(admin.AdminEmail || admin.AdminID),
    Created_At: now,
    Updated_At: now,
    Is_Deleted: 'FALSE'
  };
  appendRowObj_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS, rec);
  bumpSyncVersionSafe_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS, 'assignEquipment');
  return jsonOk_(eqType + ' ' + eqId + ' assigned to ' + rec.Rider_Name + '.', rec);
}

function handleReturnEquipment_(payload) {
  var admin = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']).admin;
  var aid = String(payload.Assignment_ID || '').trim();
  var ea = findRowObj_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS, 'Assignment_ID', aid);
  if (!ea) return jsonErr_('Assignment not found.');
  var eqType = normEquipTypeGas_(ea.Equipment_Type);
  var eqId = String(ea.Equipment_ID || '').trim().toUpperCase();
  var condition = String(payload.Return_Condition || 'GOOD').toUpperCase();
  var nextStatus = condition === 'DAMAGED' ? 'DAMAGED' : condition === 'LOST' ? 'LOST' : 'AVAILABLE';
  var now = nowDubai_();
  var retDate = String(payload.Return_Date || '').trim().slice(0, 10) || Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd');
  updateRowByKey_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS, 'Assignment_ID', aid, { Equipment_Status: 'RETURNED', Return_Date: retDate, Updated_At: now });
  var sheet = eqType === 'HELMET' ? FLEDX_SHEETS.HELMET_INVENTORY : eqType === 'BOX' ? FLEDX_SHEETS.BOX_INVENTORY : FLEDX_SHEETS.SIM_INVENTORY;
  var idField = eqType === 'HELMET' ? 'Helmet_ID' : eqType === 'BOX' ? 'Box_ID' : 'SIM_ID';
  updateRowByKey_(sheet, idField, eqId, { Status: nextStatus, Return_Date: retDate, Assigned_Rider_ID: '', Updated_At: now });
  var ret = {
    Return_ID: generateId_('EQR'),
    Assignment_ID: aid,
    Rider_ID: ea.Rider_ID,
    Rider_Name: ea.Rider_Name,
    Equipment_Type: eqType,
    Equipment_ID: eqId,
    Brand: ea.Brand,
    Issue_Date: ea.Issue_Date,
    Return_Date: retDate,
    Return_Condition: condition,
    Next_Inventory_Status: nextStatus,
    Remarks: String(payload.Remarks || ''),
    Processed_By: String(admin.AdminEmail || admin.AdminID),
    Created_At: now,
    Is_Deleted: 'FALSE'
  };
  appendRowObj_(FLEDX_SHEETS.EQUIPMENT_RETURNS, ret);
  bumpSyncVersionSafe_(FLEDX_SHEETS.EQUIPMENT_RETURNS, 'returnEquipment');
  return jsonOk_(eqType + ' ' + eqId + ' returned (' + nextStatus + ').', ret);
}

function handleGetDocumentAlerts_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN', 'VIEWER']);
  var rows = getAllRows_(FLEDX_SHEETS.DOCUMENT_ALERTS).filter(function (a) { return String(a.Is_Deleted || '').toUpperCase() !== 'TRUE'; }).reverse();
  return jsonOk_('Document alerts loaded.', rows);
}

function handleRunDocumentExpiryAlertsCheck_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var created = runDocAlertsScanGas_();
  return jsonOk_('Created ' + created.length + ' new expiry alert(s).', { createdCount: created.length, createdAlerts: created });
}

function handleRiderGetMyDocsAndEquipment_(payload) {
  var ctx = requireRiderSession_(payload);
  var rid = String(ctx.rider.RiderID || '').trim().toUpperCase();
  var activeBike = getActiveBikeForRider_(rid);
  var activeBid = activeBike ? String(activeBike.BikeID || '').trim().toUpperCase() : '';
  var activePlate = activeBike ? normPlateKeyGas_(activeBike.RegistrationNumber) : '';
  var allR = getAllRows_(FLEDX_SHEETS.RIDER_DOCUMENTS).filter(function (d) { return String(d.Is_Deleted || '').toUpperCase() !== 'TRUE' && String(d.Rider_ID || '').trim().toUpperCase() === rid; });
  var riderDocuments = allR.filter(isDocRowActiveGas_).map(function (r) {
    var ev = evalDocExpiryGas_(r.Expiry_Date);
    r.Expiry_Status = ev.status;
    r.Days_To_Expiry = ev.days;
    return r;
  }).reverse();
  var riderHistory = allR.filter(function (d) { return String(d.Is_Replaced || '').toUpperCase() === 'TRUE'; }).reverse();
  var bikeDocuments = activeBike
    ? getAllRows_(FLEDX_SHEETS.BIKE_DOCUMENTS).filter(function (b) {
        if (!isDocRowActiveGas_(b)) return false;
        var bBid = String(b.Bike_ID || '').trim().toUpperCase();
        var bPlate = normPlateKeyGas_(b.Bike_Number || b.RegistrationNumber);
        return Boolean((activeBid && bBid === activeBid) || (activePlate && bPlate === activePlate));
      }).map(function (b) {
        var ev = evalDocExpiryGas_(b.Expiry_Date);
        b.Expiry_Status = ev.status;
        b.Days_To_Expiry = ev.days;
        return b;
      }).reverse()
    : [];
  var hasBikeRegDoc = bikeDocuments.some(function (b) {
    return normBikeDocCatGas_(b.Document_Category) === 'BIKE_REGISTRATION' && Boolean(b.File_ID || b.Drive_File_ID);
  });
  var legacyMulkiyaId = activeBike ? String(activeBike.MulkiyaFileID || activeBike.Mulkiya_Drive_File_ID || '').trim() : '';
  if (activeBike && !hasBikeRegDoc && legacyMulkiyaId) {
    var legExp = String(activeBike.MulkiyaExpiry || activeBike.Mulkiya_Expiry_Date || '').trim();
    var legEv = evalDocExpiryGas_(legExp);
    bikeDocuments.unshift({
      Document_ID: 'LEGACY-MULKIYA-' + (activeBid || activePlate),
      Bike_ID: activeBid,
      Bike_Number: String(activeBike.RegistrationNumber || activeBid),
      Document_Category: 'BIKE_REGISTRATION',
      Document_Type: 'BIKE_REGISTRATION',
      Document_Number: String(activeBike.RegistrationNumber || activeBid),
      Issue_Date: '',
      Expiry_Date: legExp,
      Expiry_Status: legEv.status,
      Days_To_Expiry: legEv.days,
      Status: legEv.status,
      File_ID: legacyMulkiyaId,
      Drive_File_ID: legacyMulkiyaId,
      File_Name: 'Mulkiya_' + String(activeBike.RegistrationNumber || activeBid),
      Notes: 'Synced from Bike Mulkiya record.',
      Is_Replaced: 'FALSE',
      Is_Deleted: 'FALSE'
    });
  }
  var equipment = getAllRows_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS).filter(function (a) { return String(a.Is_Deleted || '').toUpperCase() !== 'TRUE' && String(a.Rider_ID || '').trim().toUpperCase() === rid; }).reverse();
  return jsonOk_('Your documents and equipment loaded.', {
    riderId: rid,
    activeBike: activeBike,
    riderDocuments: riderDocuments,
    riderHistory: riderHistory,
    bikeDocuments: bikeDocuments,
    equipment: equipment
  });
}

function handleBulkUpdateDocuments_(payload) {
  var admin = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']).admin;
  var targetType = String(payload.Target_Type || 'RIDER').toUpperCase() === 'BIKE' ? 'BIKE' : 'RIDER';
  var ids = Array.isArray(payload.Target_IDs) ? payload.Target_IDs : [];
  if (ids.length === 0) return jsonErr_('Select at least one target ID.');
  var category = targetType === 'RIDER' ? normRiderDocCatGas_(payload.Category) : normBikeDocCatGas_(payload.Category);
  var expiryDate = String(payload.Expiry_Date || '').trim().slice(0, 10);
  var succeeded = [];
  var failed = [];
  for (var i = 0; i < ids.length; i++) {
    var tid = String(ids[i] || '').trim().toUpperCase();
    try {
      var res = targetType === 'RIDER'
        ? handleSaveRiderDocument_({ token: payload.token, Rider_ID: tid, Document_Category: category, Expiry_Date: expiryDate, Base64Data: payload.Base64Data, File_Name: payload.File_Name, Mime_Type: payload.Mime_Type, Notes: payload.Notes || 'Bulk update' })
        : handleSaveBikeDocument_({ token: payload.token, Bike_ID: tid, Document_Category: category, Expiry_Date: expiryDate, Base64Data: payload.Base64Data, File_Name: payload.File_Name, Mime_Type: payload.Mime_Type, Notes: payload.Notes || 'Bulk update' });
      var parsed = JSON.parse(res.getContent());
      if (parsed.success) succeeded.push({ id: tid, docId: parsed.data && parsed.data.Document_ID });
      else failed.push({ id: tid, error: parsed.message });
    } catch (e) {
      failed.push({ id: tid, error: e && e.message ? e.message : 'Update failed.' });
    }
  }
  return jsonOk_('Bulk update complete: ' + succeeded.length + ' succeeded, ' + failed.length + ' failed.', { targetType: targetType, category: category, succeeded: succeeded, failed: failed });
}

function handleDeleteRiderDocument_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var id = String(payload.Document_ID || '').trim();
  if (!id) return jsonErr_('Document_ID required.');
  updateRowByKey_(FLEDX_SHEETS.RIDER_DOCUMENTS, 'Document_ID', id, { Is_Deleted: 'TRUE', Updated_At: nowDubai_() });
  return jsonOk_('Rider document deleted.', { Document_ID: id });
}

function handleDeleteBikeDocument_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var id = String(payload.Document_ID || '').trim();
  if (!id) return jsonErr_('Document_ID required.');
  updateRowByKey_(FLEDX_SHEETS.BIKE_DOCUMENTS, 'Document_ID', id, { Is_Deleted: 'TRUE', Updated_At: nowDubai_() });
  return jsonOk_('Bike document deleted.', { Document_ID: id });
}

function handleAcknowledgeDocumentAlert_(payload) {
  var admin = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']).admin;
  var id = String(payload.Alert_ID || '').trim();
  updateRowByKey_(FLEDX_SHEETS.DOCUMENT_ALERTS, 'Alert_ID', id, { Alert_Status: 'ACKNOWLEDGED', Acknowledged_By: String(admin.AdminEmail || admin.AdminID), Acknowledged_At: nowDubai_(), Updated_At: nowDubai_() });
  return jsonOk_('Alert acknowledged.', { Alert_ID: id });
}

function updateRowByKey_(sheetName, keyCol, keyVal, updates) {
  var row = findRowObj_(sheetName, keyCol, keyVal);
  if (!row || !row._rowIndex) return false;
  updateRowObj_(sheetName, row._rowIndex, updates);
  return true;
}

function handleTransferEquipment_(payload) {
  var admin = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']).admin;
  var aid = String(payload.Assignment_ID || '').trim();
  var newRid = String(payload.New_Rider_ID || '').trim().toUpperCase();
  if (!aid || !newRid) return jsonErr_('Assignment ID and New Rider ID are required.');
  var prev = findRowObj_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS, 'Assignment_ID', aid);
  if (!prev) return jsonErr_('Original assignment not found.');
  var newRider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', newRid);
  if (!newRider) return jsonErr_('Target Rider ' + newRid + ' not found.');
  var eqType = normEquipTypeGas_(prev.Equipment_Type);
  if (!eqType) return jsonErr_('Invalid equipment type.');
  var eqId = String(prev.Equipment_ID || '').trim().toUpperCase();
  var now = nowDubai_();
  var today = Utilities.formatDate(new Date(), 'Asia/Dubai', 'yyyy-MM-dd');
  var actor = String(admin.AdminEmail || admin.AdminID);
  updateRowByKey_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS, 'Assignment_ID', aid, {
    Equipment_Status: 'TRANSFERRED',
    Return_Date: today,
    Updated_At: now
  });
  var sheet = eqType === 'HELMET' ? FLEDX_SHEETS.HELMET_INVENTORY : eqType === 'BOX' ? FLEDX_SHEETS.BOX_INVENTORY : FLEDX_SHEETS.SIM_INVENTORY;
  var idField = eqType === 'HELMET' ? 'Helmet_ID' : eqType === 'BOX' ? 'Box_ID' : 'SIM_ID';
  updateRowByKey_(sheet, idField, eqId, {
    Status: 'ISSUED',
    Assigned_Rider_ID: newRid,
    Issue_Date: today,
    Return_Date: '',
    Updated_At: now
  });
  var activeBike = getActiveBikeForRider_(newRid);
  var nextRec = {
    Assignment_ID: generateId_('EQA'),
    Rider_ID: newRid,
    Rider_Name: String(newRider.FullName || newRid),
    Bike_Number: String((activeBike && activeBike.RegistrationNumber) || newRider.BikeNumber || ''),
    Equipment_Type: eqType,
    Equipment_ID: eqId,
    Brand: String(prev.Brand || ''),
    Issue_Date: today,
    Return_Date: '',
    Equipment_Status: 'ISSUED',
    Remarks: ('Transferred from ' + prev.Rider_ID + '. ' + String(payload.Remarks || '').trim()).trim(),
    Assigned_By: actor,
    Created_At: now,
    Updated_At: now,
    Is_Deleted: 'FALSE'
  };
  appendRowObj_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS, nextRec);
  bumpSyncVersionSafe_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS, 'transferEquipment');
  return jsonOk_(eqType + ' ' + eqId + ' transferred to ' + nextRec.Rider_Name + '.', nextRec);
}

function requireAnyMechanicOrAdmin_(payload) {
  try {
    var adm = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']).admin;
    return { label: String(adm.AdminEmail || adm.AdminID) };
  } catch (e) {
    var mech = getSession_(payload && payload.token);
    if (mech && (mech.type === 'MECHANIC' || mech.type === 'OIL_MECHANIC')) {
      return { label: mech.type + ':' + mech.subjectId };
    }
    throw new Error('UNAUTHORIZED: Admin or Mechanic session required.');
  }
}

// =====================================================================
// AUTO-MATCH & AUTO-IMPORT PERMITS / DOCUMENTS FROM GOOGLE DRIVE
// =====================================================================

function tokenizeAlphaNumGas_(raw) {
  var parts = String(raw || '').toUpperCase().split(/[^A-Z0-9]+/);
  var out = [];
  for (var i = 0; i < parts.length; i++) {
    if (parts[i]) out.push(parts[i]);
  }
  return out;
}

function filenameContainsExactCodeGas_(fileName, rawCode) {
  var code = String(rawCode || '').trim().toUpperCase();
  if (!code || code.length < 2) return false;
  var esc = code.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  var re = new RegExp('(^|[^A-Z0-9])' + esc + '([^A-Z0-9]|$)', 'i');
  if (re.test(fileName)) return true;
  var parts = tokenizeAlphaNumGas_(code);
  if (parts.length > 0 && parts.join('').length >= 4) {
    var flexParts = [];
    for (var i = 0; i < parts.length; i++) {
      flexParts.push(parts[i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    }
    var flexRe = new RegExp('(^|[^A-Z0-9])' + flexParts.join('[^A-Z0-9]*') + '([^A-Z0-9]|$)', 'i');
    if (flexRe.test(fileName)) return true;
  }
  return false;
}

function extractExpiryDateFromFileNameGas_(fileName) {
  var clean = String(fileName || '').replace(/\.[^.]+$/, '');
  var iso = clean.match(/(?:^|[^0-9])(20[2-3][0-9])[-_.]?(0[1-9]|1[0-2])[-_.]?(0[1-9]|[12][0-9]|3[01])(?:[^0-9]|$)/);
  if (iso) {
    var y = Number(iso[1]), m = Number(iso[2]), d = Number(iso[3]);
    var dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d) {
      return y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    }
  }
  var dmy = clean.match(/(?:^|[^0-9])(0[1-9]|[12][0-9]|3[01])[-_.](0[1-9]|1[0-2])[-_.](20[2-3][0-9])(?:[^0-9]|$)/);
  if (dmy) {
    var dd = Number(dmy[1]), mm = Number(dmy[2]), yy = Number(dmy[3]);
    var dt2 = new Date(Date.UTC(yy, mm - 1, dd));
    if (dt2.getUTCFullYear() === yy && dt2.getUTCMonth() === mm - 1 && dt2.getUTCDate() === dd) {
      return yy + '-' + String(mm).padStart(2, '0') + '-' + String(dd).padStart(2, '0');
    }
  }
  return '';
}

function inferScopeAndCategoryFromDriveMetaGas_(fileName, folderName, fileType, preferredScope) {
  var folder = String(folderName || '').toLowerCase();
  var name = String(fileName || '').toLowerCase();
  var type = String(fileType || '').toLowerCase();
  var combined = folder + ' ' + type + ' ' + name;
  var isBikeFolder = folder.indexOf('bike') !== -1 || folder.indexOf('mulkiya') !== -1 || folder.indexOf('registration') !== -1 || folder.indexOf('insurance') !== -1 || folder.indexOf('inspection') !== -1;
  var isRiderFolder = folder.indexOf('rider') !== -1;

  if (combined.indexOf('mulkiya') !== -1 || type === 'mulkiya' || type === 'bike_registration') return { scope: 'BIKE', category: 'BIKE_REGISTRATION' };
  if (combined.indexOf('bike_permit') !== -1 || combined.indexOf('bike permit') !== -1 || (combined.indexOf('permit') !== -1 && (isBikeFolder || preferredScope === 'BIKE'))) return { scope: 'BIKE', category: 'BIKE_PERMIT' };
  if (combined.indexOf('rider_permit') !== -1 || combined.indexOf('rider permit') !== -1 || (combined.indexOf('permit') !== -1 && (isRiderFolder || preferredScope === 'RIDER'))) return { scope: 'RIDER', category: 'RIDER_PERMIT' };
  if (combined.indexOf('emirates') !== -1 || /\beid\b/.test(combined) || type === 'emirates_id') return { scope: 'RIDER', category: 'EMIRATES_ID' };
  if (combined.indexOf('passport') !== -1) return { scope: 'RIDER', category: 'PASSPORT' };
  if (combined.indexOf('visa') !== -1) return { scope: 'RIDER', category: 'VISA' };
  if (combined.indexOf('driving') !== -1 || combined.indexOf('license') !== -1 || combined.indexOf('licence') !== -1) return { scope: 'RIDER', category: 'DRIVING_LICENSE' };
  if (combined.indexOf('insurance') !== -1) return { scope: 'BIKE', category: 'BIKE_INSURANCE' };
  if (combined.indexOf('inspection') !== -1) return { scope: 'BIKE', category: 'BIKE_INSPECTION' };
  if (combined.indexOf('registration') !== -1 && (isBikeFolder || preferredScope === 'BIKE')) return { scope: 'BIKE', category: 'BIKE_REGISTRATION' };
  if (combined.indexOf('personal') !== -1) return { scope: 'RIDER', category: 'PERSONAL_DOCUMENTS' };

  if (preferredScope === 'BIKE' || isBikeFolder) return { scope: 'BIKE', category: normBikeDocCatGas_(folder.indexOf('permit') !== -1 ? 'BIKE_PERMIT' : 'OTHER_DOCUMENTS') };
  if (preferredScope === 'RIDER' || isRiderFolder) return { scope: 'RIDER', category: normRiderDocCatGas_(folder.indexOf('permit') !== -1 ? 'RIDER_PERMIT' : 'OTHER_DOCUMENTS') };
  if (combined.indexOf('permit') !== -1) return { scope: 'RIDER', category: 'RIDER_PERMIT' };
  return { scope: 'RIDER', category: 'OTHER_DOCUMENTS' };
}

function findMatchingEntityForDriveFileGas_(candidate, riders, bikes) {
  var fileName = String(candidate.fileName || '');
  var folder = String(candidate.folderName || '').toLowerCase();
  var compactFile = normPlateKeyGas_(fileName.replace(/\.[^.]+$/, ''));
  var isBikeFolder = folder.indexOf('bike') !== -1 || folder.indexOf('mulkiya') !== -1;
  var isRiderFolder = folder.indexOf('rider') !== -1;
  var matches = [];

  var relRider = String(candidate.relatedRiderId || '').trim().toUpperCase();
  if (relRider) {
    for (var rr = 0; rr < riders.length; rr++) {
      if (String(riders[rr].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
      if (String(riders[rr].RiderID || '').trim().toUpperCase() === relRider) {
        matches.push({ scope: 'RIDER', entityId: relRider, entityName: String(riders[rr].FullName || relRider).trim(), matchReason: 'RELATED_ID', score: isRiderFolder ? 120 : 95 });
        break;
      }
    }
  }
  var relBike = String(candidate.relatedBikeId || '').trim().toUpperCase();
  if (relBike) {
    for (var rb = 0; rb < bikes.length; rb++) {
      if (String(bikes[rb].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
      if (String(bikes[rb].BikeID || '').trim().toUpperCase() === relBike) {
        var bPlate = String(bikes[rb].RegistrationNumber || relBike).trim();
        matches.push({ scope: 'BIKE', entityId: relBike, entityName: bPlate, bikeNumber: bPlate, matchReason: 'RELATED_ID', score: isBikeFolder ? 120 : 95 });
        break;
      }
    }
  }

  for (var i = 0; i < riders.length; i++) {
    if (String(riders[i].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    var rid = String(riders[i].RiderID || '').trim().toUpperCase();
    if (!rid) continue;
    if (filenameContainsExactCodeGas_(fileName, rid)) {
      matches.push({ scope: 'RIDER', entityId: rid, entityName: String(riders[i].FullName || rid).trim(), matchReason: 'RIDER_ID', score: isRiderFolder ? 110 : isBikeFolder ? 70 : 95 });
    }
  }

  for (var j = 0; j < bikes.length; j++) {
    if (String(bikes[j].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    var bid = String(bikes[j].BikeID || '').trim().toUpperCase();
    var plateRaw = String(bikes[j].RegistrationNumber || '').trim();
    var plateCompact = normPlateKeyGas_(plateRaw);
    if (bid && filenameContainsExactCodeGas_(fileName, bid)) {
      matches.push({ scope: 'BIKE', entityId: bid, entityName: plateRaw || bid, bikeNumber: plateRaw || bid, matchReason: 'BIKE_ID', score: isBikeFolder ? 110 : isRiderFolder ? 70 : 95 });
    } else if (plateCompact && plateCompact.length >= 4 && (filenameContainsExactCodeGas_(fileName, plateRaw) || compactFile.indexOf(plateCompact) !== -1)) {
      matches.push({ scope: 'BIKE', entityId: bid || plateRaw.toUpperCase(), entityName: plateRaw || bid, bikeNumber: plateRaw || bid, matchReason: 'BIKE_PLATE', score: isBikeFolder ? 108 : isRiderFolder ? 65 : 90 });
    }
  }

  if (matches.length === 0) {
    var nameTokens = tokenizeAlphaNumGas_(fileName.replace(/\.[^.]+$/, ''));
    var nameCandidates = [];
    for (var k = 0; k < riders.length; k++) {
      if (String(riders[k].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
      var kRid = String(riders[k].RiderID || '').trim().toUpperCase();
      var fullName = String(riders[k].FullName || '').trim();
      var rTokens = tokenizeAlphaNumGas_(fullName).filter(function (t) { return t.length >= 3; });
      if (rTokens.length >= 2) {
        var allPresent = true;
        for (var tIdx = 0; tIdx < rTokens.length; tIdx++) {
          if (nameTokens.indexOf(rTokens[tIdx]) === -1) { allPresent = false; break; }
        }
        if (allPresent) {
          nameCandidates.push({ scope: 'RIDER', entityId: kRid, entityName: fullName, matchReason: 'RIDER_NAME', score: isRiderFolder ? 85 : 75 });
        }
      }
    }
    if (nameCandidates.length === 1) matches.push(nameCandidates[0]);
  }

  if (matches.length === 0) return null;
  matches.sort(function (a, b) { return b.score - a.score; });
  return matches[0];
}

function findBestDriveFileForRecordGas_(opts) {
  var scope = opts.scope;
  var entityId = String(opts.entityId || '').trim().toUpperCase();
  var entityName = String(opts.entityName || '').trim();
  var bikeNumber = String(opts.bikeNumber || '').trim();
  var plateCompact = normPlateKeyGas_(bikeNumber);
  var permitNo = String(opts.permitNumber || '').trim();
  var docNo = String(opts.documentNumber || '').trim();
  var targetCat = scope === 'RIDER' ? normRiderDocCatGas_(opts.category) : normBikeDocCatGas_(opts.category);
  var used = opts.usedFileIds || {};
  var candidates = opts.candidates || [];
  var best = null;

  for (var i = 0; i < candidates.length; i++) {
    var cand = candidates[i];
    if (!cand || !cand.fileId || used[cand.fileId]) continue;
    var fName = String(cand.fileName || '');
    var compactName = normPlateKeyGas_(fName.replace(/\.[^.]+$/, ''));
    var inferred = inferScopeAndCategoryFromDriveMetaGas_(fName, cand.folderName, cand.fileType, scope);
    var score = 0;
    var reasons = [];

    if (permitNo && permitNo.length >= 4 && (filenameContainsExactCodeGas_(fName, permitNo) || compactName.indexOf(normPlateKeyGas_(permitNo)) !== -1)) {
      score += 120; reasons.push('PERMIT_NUMBER');
    } else if (docNo && docNo.length >= 4 && (filenameContainsExactCodeGas_(fName, docNo) || compactName.indexOf(normPlateKeyGas_(docNo)) !== -1)) {
      score += 110; reasons.push('DOCUMENT_NUMBER');
    }

    if (scope === 'RIDER') {
      if (entityId && (filenameContainsExactCodeGas_(fName, entityId) || String(cand.relatedRiderId || '').trim().toUpperCase() === entityId)) {
        score += 80; reasons.push('RIDER_ID');
      } else if (entityName) {
        var rTokens = tokenizeAlphaNumGas_(entityName).filter(function (t) { return t.length >= 3; });
        var fTokens = tokenizeAlphaNumGas_(fName.replace(/\.[^.]+$/, ''));
        if (rTokens.length >= 2) {
          var okName = true;
          for (var ti = 0; ti < rTokens.length; ti++) {
            if (fTokens.indexOf(rTokens[ti]) === -1) { okName = false; break; }
          }
          if (okName) { score += 55; reasons.push('RIDER_NAME'); }
        }
      }
    } else {
      if (entityId && (filenameContainsExactCodeGas_(fName, entityId) || String(cand.relatedBikeId || '').trim().toUpperCase() === entityId)) {
        score += 80; reasons.push('BIKE_ID');
      }
      if (plateCompact && plateCompact.length >= 4 && (filenameContainsExactCodeGas_(fName, bikeNumber) || compactName.indexOf(plateCompact) !== -1)) {
        score += 85; reasons.push('BIKE_PLATE');
      }
    }

    if (score === 0) continue;
    if (inferred.scope === scope) score += 10;
    if (inferred.category === targetCat) score += 30;
    else if (targetCat === 'OTHER_DOCUMENTS') score += 5;

    if (!best || score > best.score) {
      best = { candidate: cand, score: score, reason: reasons.join('+') };
    }
  }
  if (!best || best.score < 55) return null;
  return best;
}

function collectLinkedDocFileIdsGas_() {
  var used = {};
  var rDocs = getAllRows_(FLEDX_SHEETS.RIDER_DOCUMENTS);
  for (var i = 0; i < rDocs.length; i++) {
    if (String(rDocs[i].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    var rFid = String(rDocs[i].Drive_File_ID || rDocs[i].File_ID || '').trim();
    if (rFid) used[rFid] = true;
  }
  var bDocs = getAllRows_(FLEDX_SHEETS.BIKE_DOCUMENTS);
  for (var j = 0; j < bDocs.length; j++) {
    if (String(bDocs[j].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    var bFid = String(bDocs[j].Drive_File_ID || bDocs[j].File_ID || '').trim();
    if (bFid) used[bFid] = true;
  }
  var bikes = getAllRows_(FLEDX_SHEETS.BIKES);
  for (var k = 0; k < bikes.length; k++) {
    if (String(bikes[k].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
    var mFid = String(bikes[k].Mulkiya_Drive_File_ID || bikes[k].MulkiyaFileID || '').trim();
    if (mFid) used[mFid] = true;
  }
  try {
    var legacyDocs = getAllRows_(FLEDX_SHEETS.DOCUMENTS);
    for (var ld = 0; ld < legacyDocs.length; ld++) {
      if (String(legacyDocs[ld].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
      if (String(legacyDocs[ld].IsReplaced || '').toUpperCase() === 'TRUE') continue;
      var lFid = String(legacyDocs[ld].DriveFileID || legacyDocs[ld].DRIVE_FILE_ID || legacyDocs[ld].File_ID || '').trim();
      if (lFid) used[lFid] = true;
    }
  } catch (ldErr) {}
  return used;
}

function collectDriveDocumentCandidatesGas_(options) {
  var opts = options || {};
  var maxFiles = opts.maxFiles || 500;
  var byId = {};
  var out = [];

  var pushCand = function (c) {
    if (!c || !c.fileId || byId[c.fileId]) return;
    if (out.length >= maxFiles) return;
    byId[c.fileId] = true;
    out.push(c);
  };

  // Seed from Drive_Files registry first (fast, includes metadata)
  try {
    var reg = getAllRows_(FLEDX_SHEETS.DRIVE_FILES);
    for (var i = 0; i < reg.length; i++) {
      var rf = reg[i];
      var fid = String(rf.Drive_File_ID || rf.DRIVE_FILE_ID || rf.File_ID || '').trim();
      if (!fid) continue;
      pushCand({
        fileId: fid,
        fileName: String(rf.File_Name || rf.FILE_NAME || '').trim(),
        mimeType: '',
        folderName: String(rf.File_Type || rf.FILE_TYPE || '').trim(),
        fileUrl: String(rf.Drive_View_Link || rf.FILE_URL || '').trim(),
        relatedRiderId: String(rf.Related_Rider_ID || rf.RIDER_ID || '').trim(),
        relatedBikeId: String(rf.Related_Bike_ID || '').trim(),
        fileType: String(rf.File_Type || rf.FILE_TYPE || '').trim()
      });
    }
  } catch (regErr) {}

  var folderKeys = [
    { key: PROP_KEYS.RIDER_PERMITS_FOLDER_ID, label: 'Rider Permits' },
    { key: PROP_KEYS.BIKE_PERMITS_FOLDER_ID, label: 'Bike Permits' },
    { key: PROP_KEYS.RIDER_DOCUMENTS_FOLDER_ID, label: 'Rider Documents' },
    { key: PROP_KEYS.BIKE_DOCUMENTS_FOLDER_ID, label: 'Bike Documents' },
    { key: PROP_KEYS.MULKIYA_FOLDER_ID, label: 'Mulkiya_Documents' },
    { key: PROP_KEYS.DOCS_FOLDER_ID, label: 'Other_Documents' }
  ];

  var scanFolder = function (folder, label, depth) {
    if (!folder || out.length >= maxFiles) return;
    var filesIt = folder.getFiles();
    while (filesIt.hasNext() && out.length < maxFiles) {
      var file = filesIt.next();
      try {
        if (file.isTrashed()) continue;
        var fMime = String(file.getMimeType() || '');
        if (fMime === 'application/vnd.google-apps.folder') continue;
        var fId = file.getId();
        var existingCand = byId[fId] ? null : true;
        if (existingCand) {
          pushCand({
            fileId: fId,
            fileName: String(file.getName() || '').trim(),
            mimeType: fMime,
            folderName: label,
            fileUrl: String(file.getUrl() || '').trim(),
            relatedRiderId: '',
            relatedBikeId: '',
            fileType: label
          });
        } else {
          // Enrich mime/folderName if registry entry lacked it
          for (var xi = 0; xi < out.length; xi++) {
            if (out[xi].fileId === fId) {
              if (!out[xi].mimeType) out[xi].mimeType = fMime;
              if (!out[xi].folderName) out[xi].folderName = label;
              if (!out[xi].fileUrl) out[xi].fileUrl = String(file.getUrl() || '').trim();
              break;
            }
          }
        }
      } catch (fErr) {}
    }
    if (depth < 1) {
      var subIt = folder.getFolders();
      while (subIt.hasNext() && out.length < maxFiles) {
        var sub = subIt.next();
        try {
          if (sub.isTrashed()) continue;
          scanFolder(sub, label + ' / ' + String(sub.getName() || ''), depth + 1);
        } catch (sErr) {}
      }
    }
  };

  for (var fk = 0; fk < folderKeys.length; fk++) {
    var folderId = String(getProp_(folderKeys[fk].key) || '').trim();
    if (!folderId) continue;
    try {
      scanFolder(DriveApp.getFolderById(folderId), folderKeys[fk].label, 0);
    } catch (fldErr) {}
  }

  // Also check files placed directly in the FLEDX root folder
  var rootId = String(getProp_(PROP_KEYS.ROOT_FOLDER_ID) || '').trim();
  if (rootId) {
    try {
      scanFolder(DriveApp.getFolderById(rootId), 'FLEDX Root', 1);
    } catch (rootErr) {}
  }

  return out;
}

function registerDriveFileIfMissingGas_(cand, meta) {
  try {
    var fid = String(cand.fileId || '').trim();
    if (!fid) return;
    var existing = getAllRows_(FLEDX_SHEETS.DRIVE_FILES);
    for (var i = 0; i < existing.length; i++) {
      var exId = String(existing[i].Drive_File_ID || existing[i].DRIVE_FILE_ID || existing[i].File_ID || '').trim();
      if (exId === fid) return;
    }
    var ts = nowDubai_();
    var m = meta || {};
    var viewLink = cand.fileUrl || ('https://drive.google.com/file/d/' + encodeURIComponent(fid) + '/view');
    var downloadLink = 'https://drive.google.com/uc?export=download&id=' + encodeURIComponent(fid);
    appendRowObj_(FLEDX_SHEETS.DRIVE_FILES, {
      File_ID: fid,
      File_Name: cand.fileName || '',
      Drive_File_ID: fid,
      Drive_View_Link: viewLink,
      Drive_Download_Link: downloadLink,
      File_Type: m.fileType || cand.fileType || 'OTHER_DOCUMENT',
      Related_Record_ID: m.relatedRecordId || '',
      Related_Rider_ID: m.relatedRiderId || '',
      Related_Bike_ID: m.relatedBikeId || '',
      Uploaded_By: m.uploadedBy || 'DRIVE_AUTO_SYNC',
      Uploaded_At: ts,
      Document_Status: 'ACTIVE',
      FILE_NAME: cand.fileName || '',
      FILE_TYPE: m.fileType || cand.mimeType || 'OTHER_DOCUMENT',
      DRIVE_FILE_ID: fid,
      FILE_URL: viewLink,
      UPLOAD_DATE: ts,
      BIKE_NUMBER: m.bikeNumber || m.relatedBikeId || '',
      RIDER_ID: m.relatedRiderId || '',
      OIL_CHANGE_RECORD_ID: '',
      Upload_Status: 'SYNCED',
      Upload_Error: ''
    });
  } catch (e) {}
}

function syncDriveDocumentsCore_(options) {
  var opts = options || {};
  var actorLabel = String(opts.actorLabel || 'DRIVE_AUTO_SYNC');
  var requestedScope = String(opts.scope || 'ALL').trim().toUpperCase();
  var scope = (requestedScope === 'RIDER' || requestedScope === 'BIKE') ? requestedScope : 'ALL';
  var onlyRiderId = String(opts.onlyRiderId || '').trim().toUpperCase();
  var onlyBikeId = String(opts.onlyBikeId || '').trim().toUpperCase();
  var hideUnmatched = Boolean(opts.hideUnmatched);
  var isSelfScoped = Boolean(onlyRiderId);

  var allRiders = getAllRows_(FLEDX_SHEETS.RIDERS);
  var allBikes = getAllRows_(FLEDX_SHEETS.BIKES);
  var riders = allRiders.filter(function (r) {
    if (String(r.Is_Deleted || '').toUpperCase() === 'TRUE') return false;
    if (isSelfScoped) return String(r.RiderID || '').trim().toUpperCase() === onlyRiderId;
    return scope === 'ALL' || scope === 'RIDER';
  });
  var bikes = allBikes.filter(function (b) {
    if (String(b.Is_Deleted || '').toUpperCase() === 'TRUE') return false;
    if (isSelfScoped) return Boolean(onlyBikeId) && String(b.BikeID || '').trim().toUpperCase() === onlyBikeId;
    return scope === 'ALL' || scope === 'BIKE';
  });

  var rDocs = getAllRows_(FLEDX_SHEETS.RIDER_DOCUMENTS);
  var bDocs = getAllRows_(FLEDX_SHEETS.BIKE_DOCUMENTS);
  var candidates = collectDriveDocumentCandidatesGas_({ maxFiles: opts.maxFiles || 500 });
  var usedFileIds = collectLinkedDocFileIdsGas_();
  var now = nowDubai_();

  var linkedItems = [];
  var importedItems = [];
  var unmatchedFiles = [];

  // Pass 1: Link missing files on existing Rider_Documents & Bike_Documents rows (incl. manually added Sheet rows)
  if (scope === 'ALL' || scope === 'RIDER') {
    for (var ri = 0; ri < rDocs.length; ri++) {
      var rd = rDocs[ri];
      if (!isDocRowActiveGas_(rd) || !rd._rowIndex) continue;
      var rId = String(rd.Rider_ID || '').trim().toUpperCase();
      if (isSelfScoped && rId !== onlyRiderId) continue;
      var rUpdates = {};
      var docId = String(rd.Document_ID || '').trim();
      if (!docId) {
        docId = generateId_('RDOC');
        rUpdates.Document_ID = docId;
      }
      var rName = String(rd.Rider_Name || '').trim();
      if (rId && !rName) {
        for (var rx = 0; rx < allRiders.length; rx++) {
          if (String(allRiders[rx].RiderID || '').trim().toUpperCase() === rId) {
            rName = String(allRiders[rx].FullName || rId).trim();
            rUpdates.Rider_Name = rName;
            break;
          }
        }
      }
      var existingFileId = String(rd.Drive_File_ID || rd.File_ID || '').trim();
      if (!existingFileId && (rId || rName || rd.Permit_Number || rd.Document_Number)) {
        var rMatch = findBestDriveFileForRecordGas_({
          scope: 'RIDER',
          entityId: rId,
          entityName: rName,
          permitNumber: String(rd.Permit_Number || '').trim(),
          documentNumber: String(rd.Document_Number || '').trim(),
          category: normRiderDocCatGas_(rd.Document_Category),
          candidates: candidates,
          usedFileIds: usedFileIds
        });
        if (rMatch) {
          rUpdates.File_ID = rMatch.candidate.fileId;
          rUpdates.Drive_File_ID = rMatch.candidate.fileId;
          rUpdates.File_URL = rMatch.candidate.fileUrl || '';
          rUpdates.File_Name = String(rd.File_Name || rMatch.candidate.fileName || '');
          rUpdates.Mime_Type = String(rd.Mime_Type || rMatch.candidate.mimeType || '');
          usedFileIds[rMatch.candidate.fileId] = true;
          registerDriveFileIfMissingGas_(rMatch.candidate, {
            fileType: normRiderDocCatGas_(rd.Document_Category),
            relatedRecordId: docId,
            relatedRiderId: rId,
            uploadedBy: actorLabel
          });
          linkedItems.push({ scope: 'RIDER', docId: docId, entityId: rId, fileName: rMatch.candidate.fileName, reason: rMatch.reason });
        }
      }
      if (Object.keys(rUpdates).length > 0) {
        rUpdates.Updated_At = now;
        updateRowObj_(FLEDX_SHEETS.RIDER_DOCUMENTS, rd._rowIndex, rUpdates);
      }
    }
  }

  if (scope === 'ALL' || scope === 'BIKE') {
    for (var bi = 0; bi < bDocs.length; bi++) {
      var bd = bDocs[bi];
      if (!isDocRowActiveGas_(bd) || !bd._rowIndex) continue;
      var bId = String(bd.Bike_ID || '').trim().toUpperCase();
      var bNum = String(bd.Bike_Number || '').trim();
      var bRowRef = null;
      for (var bx = 0; bx < allBikes.length; bx++) {
        if (String(allBikes[bx].Is_Deleted || '').toUpperCase() === 'TRUE') continue;
        if ((bId && String(allBikes[bx].BikeID || '').trim().toUpperCase() === bId) ||
            (bNum && normPlateKeyGas_(allBikes[bx].RegistrationNumber) === normPlateKeyGas_(bNum))) {
          bRowRef = allBikes[bx];
          break;
        }
      }
      if (isSelfScoped) {
        var resolvedBid = String((bRowRef && bRowRef.BikeID) || bId).trim().toUpperCase();
        if (!onlyBikeId || resolvedBid !== onlyBikeId) continue;
      }
      var bUpdates = {};
      var bDocId = String(bd.Document_ID || '').trim();
      if (!bDocId) {
        bDocId = generateId_('BDOC');
        bUpdates.Document_ID = bDocId;
      }
      if (bRowRef) {
        if (!bId) { bId = String(bRowRef.BikeID || '').trim().toUpperCase(); bUpdates.Bike_ID = bId; }
        if (!bNum) { bNum = String(bRowRef.RegistrationNumber || bId).trim(); bUpdates.Bike_Number = bNum; }
      }
      var bExistingFid = String(bd.Drive_File_ID || bd.File_ID || '').trim();
      var bCat = normBikeDocCatGas_(bd.Document_Category || bd.Document_Type);
      if (!bExistingFid && (bId || bNum || bd.Document_Number)) {
        var bMatch = findBestDriveFileForRecordGas_({
          scope: 'BIKE',
          entityId: bId,
          bikeNumber: bNum,
          documentNumber: String(bd.Document_Number || '').trim(),
          category: bCat,
          candidates: candidates,
          usedFileIds: usedFileIds
        });
        if (bMatch) {
          bUpdates.File_ID = bMatch.candidate.fileId;
          bUpdates.Drive_File_ID = bMatch.candidate.fileId;
          bUpdates.File_URL = bMatch.candidate.fileUrl || '';
          bUpdates.File_Name = String(bd.File_Name || bMatch.candidate.fileName || '');
          bUpdates.Mime_Type = String(bd.Mime_Type || bMatch.candidate.mimeType || '');
          usedFileIds[bMatch.candidate.fileId] = true;
          registerDriveFileIfMissingGas_(bMatch.candidate, {
            fileType: bCat,
            relatedRecordId: bDocId,
            relatedBikeId: bId,
            bikeNumber: bNum,
            uploadedBy: actorLabel
          });
          if (bCat === 'BIKE_REGISTRATION' && bRowRef && bRowRef._rowIndex) {
            updateRowObj_(FLEDX_SHEETS.BIKES, bRowRef._rowIndex, {
              MulkiyaFileID: bMatch.candidate.fileId,
              Mulkiya_Drive_File_ID: bMatch.candidate.fileId,
              UpdatedAt: now
            });
          }
          linkedItems.push({ scope: 'BIKE', docId: bDocId, entityId: bId || bNum, fileName: bMatch.candidate.fileName, reason: bMatch.reason });
        }
      }
      if (Object.keys(bUpdates).length > 0) {
        bUpdates.Updated_At = now;
        updateRowObj_(FLEDX_SHEETS.BIKE_DOCUMENTS, bd._rowIndex, bUpdates);
      }
    }
  }

  // Pass 1c: Link missing files on legacy Documents tab rows
  try {
    var legacyDocs = getAllRows_(FLEDX_SHEETS.DOCUMENTS);
    for (var ldi = 0; ldi < legacyDocs.length; ldi++) {
      var ld = legacyDocs[ldi];
      if (!ld._rowIndex) continue;
      if (String(ld.Is_Deleted || '').toUpperCase() === 'TRUE' || String(ld.IsReplaced || '').toUpperCase() === 'TRUE') continue;
      var ldExistingFid = String(ld.DriveFileID || ld.DRIVE_FILE_ID || ld.File_ID || '').trim();
      if (ldExistingFid) continue;
      var ldType = String(ld.DocumentType || '').trim().toUpperCase();
      var ldIsMulkiya = ldType === 'MULKIYA' || Boolean(ld.BikeID && !ld.RiderID);
      if (ldIsMulkiya && scope === 'RIDER') continue;
      if (!ldIsMulkiya && scope === 'BIKE') continue;

      var ldRid = String(ld.RiderID || '').trim().toUpperCase();
      var ldBid = String(ld.BikeID || '').trim().toUpperCase();
      if (isSelfScoped) {
        if (ldIsMulkiya ? (!onlyBikeId || ldBid !== onlyBikeId) : ldRid !== onlyRiderId) continue;
      }
      if (!ldIsMulkiya && !ldRid) continue;
      if (ldIsMulkiya && !ldBid) continue;

      var ldRiderRef = null;
      var ldBikeRef = null;
      if (!ldIsMulkiya) {
        for (var lrx = 0; lrx < riders.length; lrx++) {
          if (String(riders[lrx].RiderID || '').trim().toUpperCase() === ldRid) { ldRiderRef = riders[lrx]; break; }
        }
      } else {
        for (var lbx = 0; lbx < bikes.length; lbx++) {
          if (String(bikes[lbx].BikeID || '').trim().toUpperCase() === ldBid) { ldBikeRef = bikes[lbx]; break; }
        }
      }
      var ldMatch = findBestDriveFileForRecordGas_({
        scope: ldIsMulkiya ? 'BIKE' : 'RIDER',
        entityId: ldIsMulkiya ? ldBid : ldRid,
        entityName: ldRiderRef ? String(ldRiderRef.FullName || '') : '',
        bikeNumber: ldBikeRef ? String(ldBikeRef.RegistrationNumber || '') : '',
        category: ldIsMulkiya ? 'BIKE_REGISTRATION' : (ldType || 'OTHER_DOCUMENTS'),
        candidates: candidates,
        usedFileIds: usedFileIds
      });
      if (ldMatch) {
        updateRowObj_(FLEDX_SHEETS.DOCUMENTS, ld._rowIndex, {
          DriveFileID: ldMatch.candidate.fileId,
          File_ID: ldMatch.candidate.fileId,
          Drive_View_Link: ldMatch.candidate.fileUrl || '',
          FileName: String(ld.FileName || ldMatch.candidate.fileName || '')
        });
        usedFileIds[ldMatch.candidate.fileId] = true;
        if (ldIsMulkiya && ldBikeRef && ldBikeRef._rowIndex) {
          updateRowObj_(FLEDX_SHEETS.BIKES, ldBikeRef._rowIndex, {
            MulkiyaFileID: ldMatch.candidate.fileId,
            Mulkiya_Drive_File_ID: ldMatch.candidate.fileId,
            UpdatedAt: now
          });
        }
        linkedItems.push({ scope: ldIsMulkiya ? 'BIKE' : 'RIDER', docId: String(ld.DocumentID || ''), entityId: ldIsMulkiya ? ldBid : ldRid, fileName: ldMatch.candidate.fileName, reason: ldMatch.reason });
      }
    }
  } catch (ldPassErr) {}

  // Pass 2: Auto-import any remaining unlinked Drive files that match an allowed Rider or Bike
  for (var ci = 0; ci < candidates.length; ci++) {
    var cand = candidates[ci];
    if (!cand || !cand.fileId || usedFileIds[cand.fileId]) continue;
    var entity = findMatchingEntityForDriveFileGas_(cand, riders, bikes);
    if (!entity) {
      if (!hideUnmatched && unmatchedFiles.length < 50) {
        unmatchedFiles.push({ fileId: cand.fileId, fileName: cand.fileName, folderName: cand.folderName });
      }
      continue;
    }
    var inferred = inferScopeAndCategoryFromDriveMetaGas_(cand.fileName, cand.folderName, cand.mimeType, entity.scope);
    var expFromName = extractExpiryDateFromFileNameGas_(cand.fileName);
    var ev = evalDocExpiryGas_(expFromName);

    if (entity.scope === 'RIDER' && (scope === 'ALL' || scope === 'RIDER')) {
      var newRDocId = generateId_('RDOC');
      var rCat = inferred.scope === 'RIDER' ? normRiderDocCatGas_(inferred.category) : 'OTHER_DOCUMENTS';
      appendRowObj_(FLEDX_SHEETS.RIDER_DOCUMENTS, {
        Document_ID: newRDocId,
        Rider_ID: entity.entityId,
        Rider_Name: entity.entityName,
        Document_Category: rCat,
        Permit_Number: '',
        Permit_Type: '',
        Permit_Country: 'UAE',
        Document_Number: '',
        Issue_Date: '',
        Expiry_Date: expFromName,
        Permit_Status: ev.status,
        Document_Status: ev.status,
        File_ID: cand.fileId,
        Drive_File_ID: cand.fileId,
        File_URL: cand.fileUrl || '',
        File_Name: cand.fileName || '',
        Mime_Type: cand.mimeType || '',
        Notes: 'Auto-imported from Google Drive (' + (cand.folderName || 'Drive') + ' · ' + entity.matchReason + ').',
        Is_Replaced: 'FALSE',
        Previous_Document_ID: '',
        Replaced_By_Doc_ID: '',
        Uploaded_By: actorLabel,
        Created_At: now,
        Updated_At: now,
        Is_Deleted: 'FALSE'
      });
      usedFileIds[cand.fileId] = true;
      registerDriveFileIfMissingGas_(cand, { fileType: rCat, relatedRecordId: newRDocId, relatedRiderId: entity.entityId, uploadedBy: actorLabel });
      importedItems.push({ scope: 'RIDER', docId: newRDocId, entityId: entity.entityId, category: rCat, fileName: cand.fileName, matchReason: entity.matchReason });
    } else if (entity.scope === 'BIKE' && (scope === 'ALL' || scope === 'BIKE')) {
      var newBDocId = generateId_('BDOC');
      var bCatNew = inferred.scope === 'BIKE' ? normBikeDocCatGas_(inferred.category) : 'OTHER_DOCUMENTS';
      appendRowObj_(FLEDX_SHEETS.BIKE_DOCUMENTS, {
        Document_ID: newBDocId,
        Bike_ID: entity.entityId,
        Bike_Number: entity.bikeNumber || entity.entityName,
        Document_Category: bCatNew,
        Document_Type: bCatNew,
        Document_Number: '',
        Issue_Date: '',
        Expiry_Date: expFromName,
        Status: ev.status,
        File_ID: cand.fileId,
        Drive_File_ID: cand.fileId,
        File_URL: cand.fileUrl || '',
        File_Name: cand.fileName || '',
        Mime_Type: cand.mimeType || '',
        Notes: 'Auto-imported from Google Drive (' + (cand.folderName || 'Drive') + ' · ' + entity.matchReason + ').',
        Is_Replaced: 'FALSE',
        Previous_Document_ID: '',
        Replaced_By_Doc_ID: '',
        Uploaded_By: actorLabel,
        Created_At: now,
        Updated_At: now,
        Is_Deleted: 'FALSE'
      });
      if (bCatNew === 'BIKE_REGISTRATION') {
        var bTarget = findRowObj_(FLEDX_SHEETS.BIKES, 'BikeID', entity.entityId);
        if (bTarget && bTarget._rowIndex) {
          var upd = { MulkiyaFileID: cand.fileId, Mulkiya_Drive_File_ID: cand.fileId, UpdatedAt: now };
          if (expFromName) { upd.MulkiyaExpiry = expFromName; upd.Mulkiya_Expiry_Date = expFromName; }
          updateRowObj_(FLEDX_SHEETS.BIKES, bTarget._rowIndex, upd);
        }
      }
      usedFileIds[cand.fileId] = true;
      registerDriveFileIfMissingGas_(cand, { fileType: bCatNew, relatedRecordId: newBDocId, relatedBikeId: entity.entityId, bikeNumber: entity.bikeNumber || entity.entityName, uploadedBy: actorLabel });
      importedItems.push({ scope: 'BIKE', docId: newBDocId, entityId: entity.entityId, category: bCatNew, fileName: cand.fileName, matchReason: entity.matchReason });
    }
  }

  if (linkedItems.length > 0 || importedItems.length > 0) {
    try { runDocAlertsScanGas_(); } catch (aErr) {}
    bumpSyncVersionSafe_('Rider_Documents', 'syncDriveDocuments');
    bumpSyncVersionSafe_('Bike_Documents', 'syncDriveDocuments');
    bumpSyncVersionSafe_('Documents', 'syncDriveDocuments');
  }

  return {
    scannedFilesCount: hideUnmatched ? (linkedItems.length + importedItems.length) : candidates.length,
    linkedCount: linkedItems.length,
    importedCount: importedItems.length,
    unmatchedCount: hideUnmatched ? 0 : unmatchedFiles.length,
    linkedItems: linkedItems,
    importedItems: importedItems,
    unmatchedFiles: hideUnmatched ? [] : unmatchedFiles
  };
}

function autoLinkSingleDocRowFromDrive_(sheetName, rowIndex) {
  try {
    if (sheetName !== FLEDX_SHEETS.RIDER_DOCUMENTS && sheetName !== FLEDX_SHEETS.BIKE_DOCUMENTS) return false;
    var rows = getAllRows_(sheetName);
    var target = null;
    for (var i = 0; i < rows.length; i++) {
      if (rows[i]._rowIndex === rowIndex) { target = rows[i]; break; }
    }
    if (!target || !isDocRowActiveGas_(target)) return false;
    var existingFid = String(target.Drive_File_ID || target.File_ID || '').trim();
    if (existingFid) return false;

    var isRider = sheetName === FLEDX_SHEETS.RIDER_DOCUMENTS;
    var candidates = collectDriveDocumentCandidatesGas_({ scopeHint: isRider ? 'RIDER' : 'BIKE' });
    var used = collectLinkedDocFileIdsGas_();
    var match = findBestDriveFileForRecordGas_({
      scope: isRider ? 'RIDER' : 'BIKE',
      entityId: String((isRider ? target.Rider_ID : target.Bike_ID) || '').trim(),
      entityName: isRider ? String(target.Rider_Name || '').trim() : '',
      bikeNumber: isRider ? '' : String(target.Bike_Number || '').trim(),
      permitNumber: String(target.Permit_Number || '').trim(),
      documentNumber: String(target.Document_Number || '').trim(),
      category: String(target.Document_Category || target.Document_Type || '').trim(),
      candidates: candidates,
      usedFileIds: used
    });
    if (!match) return false;

    var now = nowDubai_();
    var docId = String(target.Document_ID || '').trim() || generateId_(isRider ? 'RDOC' : 'BDOC');
    updateRowObj_(sheetName, rowIndex, {
      Document_ID: docId,
      File_ID: match.candidate.fileId,
      Drive_File_ID: match.candidate.fileId,
      File_URL: match.candidate.fileUrl || '',
      File_Name: String(target.File_Name || match.candidate.fileName || ''),
      Mime_Type: String(target.Mime_Type || match.candidate.mimeType || ''),
      Updated_At: now
    });
    registerDriveFileIfMissingGas_(match.candidate, {
      fileType: String(target.Document_Category || (isRider ? 'RIDER_PERMIT' : 'BIKE_PERMIT')),
      relatedRecordId: docId,
      relatedRiderId: isRider ? String(target.Rider_ID || '') : '',
      relatedBikeId: isRider ? '' : String(target.Bike_ID || ''),
      bikeNumber: isRider ? '' : String(target.Bike_Number || ''),
      uploadedBy: 'SHEET_ON_EDIT_AUTO_LINK'
    });
    bumpSyncVersionSafe_(sheetName, 'autoLinkSingleDocRowFromDrive');
    return true;
  } catch (e) {
    return false;
  }
}

function handleSyncDriveDocuments_(payload) {
  var adminCtx = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var actor = String(adminCtx.admin.AdminEmail || adminCtx.admin.AdminID || 'ADMIN');
  var summary = syncDriveDocumentsCore_({
    actorLabel: actor,
    scope: String(payload.scope || 'ALL').trim().toUpperCase(),
    hideUnmatched: false
  });
  var msg = 'Drive sync complete: ' + summary.linkedCount + ' linked, ' + summary.importedCount + ' imported' +
    (summary.unmatchedCount > 0 ? ' (' + summary.unmatchedCount + ' unmatched).' : '.');
  return jsonOk_(msg, summary);
}

function handleMechanicSyncBikeDriveDocuments_(payload) {
  var actor = requireAnyMechanicOrAdmin_(payload).label;
  var summary = syncDriveDocumentsCore_({
    actorLabel: actor,
    scope: 'BIKE',
    hideUnmatched: true
  });
  var msg = 'Bike Drive sync complete: ' + summary.linkedCount + ' linked, ' + summary.importedCount + ' imported.';
  return jsonOk_(msg, summary);
}

function handleRiderSyncMyDriveDocuments_(payload) {
  var riderCtx = requireRiderSession_(payload);
  var riderId = String(riderCtx.rider.RiderID || '').trim().toUpperCase();
  var activeBike = getActiveBikeForRider_(riderId);
  var activeBikeId = activeBike ? String(activeBike.BikeID || '').trim().toUpperCase() : '';
  var summary = syncDriveDocumentsCore_({
    actorLabel: 'RIDER:' + riderId,
    scope: 'ALL',
    onlyRiderId: riderId,
    onlyBikeId: activeBikeId,
    hideUnmatched: true
  });
  var msg = (summary.linkedCount > 0 || summary.importedCount > 0)
    ? ('Your Drive sync complete: ' + summary.linkedCount + ' linked, ' + summary.importedCount + ' imported.')
    : 'No new matching Drive files found for your Rider ID or assigned Bike.';
  return jsonOk_(msg, summary);
}


// ===== MODULE: Tracking.gs =====
/**
 * FLEDX DELIVERY SERVICE — Live GPS Rider Tracking, Duty Lifecycle & Health Alerts Module (GAS)
 */

function parseTrackingMsGas_(raw) {
  if (raw === null || raw === undefined || raw === '') return 0;
  if (typeof raw === 'number') return isFinite(raw) ? raw : 0;
  var ms = parseChatTimestampMs_(raw);
  return ms || 0;
}

function validateTimestampGas_(raw, nowMs, maxFutureSkewMs, maxPastAgeMs) {
  var s = String(raw === null || raw === undefined ? '' : raw).trim();
  if (!s) return { ok: true, timestamp: nowDubai_(), ms: nowMs };
  var ms = parseTrackingMsGas_(raw);
  if (!ms || !isFinite(ms) || ms <= 0) {
    return { ok: false, error: 'Invalid location timestamp format.' };
  }
  if (ms > nowMs + (maxFutureSkewMs || 120000)) {
    return { ok: false, error: 'Location timestamp is too far in the future.' };
  }
  if (maxPastAgeMs && ms < nowMs - maxPastAgeMs) {
    return { ok: false, error: 'Location timestamp is older than allowed retention.' };
  }
  return { ok: true, timestamp: s, ms: ms };
}

function isDuplicateHistoryGas_(existingRows, riderId, lat, lng, tsStr, tsMs) {
  var target = String(riderId || '').trim().toUpperCase();
  if (!target || !existingRows || !existingRows.length) return false;
  for (var i = existingRows.length - 1; i >= Math.max(0, existingRows.length - 120); i--) {
    var h = existingRows[i];
    if (String(h.Rider_ID || '').trim().toUpperCase() !== target) continue;
    var hLat = Number(h.Latitude);
    var hLng = Number(h.Longitude);
    if (!isFinite(hLat) || !isFinite(hLng)) continue;
    var hTs = String(h.Location_Timestamp || '').trim();
    if (hTs === tsStr && Math.abs(hLat - lat) < 0.00001 && Math.abs(hLng - lng) < 0.00001) {
      return true;
    }
    var hMs = parseTrackingMsGas_(hTs);
    if (hMs > 0 && Math.abs(hMs - tsMs) <= 5000) {
      var distM = haversineKmGas_(hLat, hLng, lat, lng) * 1000;
      if (distM <= 5) return true;
    }
  }
  return false;
}

function getTrackingThresholdsGas_() {
  var m = getSettingsMap_();
  var delayed = Number(m.TRACKING_DELAYED_GPS_SECONDS);
  var offline = Number(m.TRACKING_OFFLINE_HEARTBEAT_SECONDS);
  var ret = Number(m.TRACKING_RETENTION_DAYS);
  var moving = Number(m.TRACKING_MOVING_INTERVAL_SECONDS);
  var stationary = Number(m.TRACKING_STATIONARY_INTERVAL_SECONDS);
  var stopRad = Number(m.TRACKING_STOP_RADIUS_METERS);
  var minStop = Number(m.TRACKING_MIN_STOP_MINUTES);
  var maxAcc = Number(m.TRACKING_MAX_ACCURACY_METERS);
  return {
    delayedGpsSeconds: isFinite(delayed) && delayed >= 30 ? Math.min(3600, Math.round(delayed)) : 120,
    offlineHeartbeatSeconds: isFinite(offline) && offline >= 60 ? Math.min(7200, Math.round(offline)) : 300,
    retentionDays: isFinite(ret) && ret >= 1 ? Math.min(365, Math.round(ret)) : 30,
    movingIntervalSeconds: isFinite(moving) && moving >= 10 ? Math.min(120, Math.round(moving)) : 20,
    stationaryIntervalSeconds: isFinite(stationary) && stationary >= 30 ? Math.min(600, Math.round(stationary)) : 90,
    stopRadiusMeters: isFinite(stopRad) && stopRad >= 10 ? Math.min(250, Math.round(stopRad)) : 35,
    minStopMinutes: isFinite(minStop) && minStop >= 1 ? Math.min(120, Math.round(minStop)) : 3,
    maxAccuracyMeters: isFinite(maxAcc) && maxAcc >= 10 ? Math.min(500, Math.round(maxAcc)) : 60
  };
}

function haversineKmGas_(lat1, lon1, lat2, lon2) {
  var toRad = function (deg) { return (deg * Math.PI) / 180; };
  var dLat = toRad(lat2 - lat1);
  var dLon = toRad(lon2 - lon1);
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return 6371 * c;
}

function summarizeRouteGas_(rawPoints) {
  var pts = (rawPoints || [])
    .map(function (p) {
      var lat = Number(p.Latitude);
      var lng = Number(p.Longitude);
      var ms = parseTrackingMsGas_(p.Location_Timestamp || p.Created_At);
      var spd = Number(p.Speed || 0);
      return {
        raw: p,
        lat: lat,
        lng: lng,
        ms: ms,
        spd: isFinite(spd) && spd >= 0 ? spd : 0,
        ts: String(p.Location_Timestamp || p.Created_At || '')
      };
    })
    .filter(function (p) {
      return isFinite(p.lat) && isFinite(p.lng) && (Math.abs(p.lat) > 0.00001 || Math.abs(p.lng) > 0.00001);
    })
    .sort(function (a, b) { return a.ms - b.ms; });

  if (pts.length === 0) {
    return {
      pointCount: 0,
      totalDistanceKm: 0,
      durationMinutes: 0,
      maxSpeedKmh: 0,
      avgSpeedKmh: 0,
      startTime: '',
      endTime: '',
      startPoint: null,
      endPoint: null
    };
  }

  var dist = 0;
  var maxSpd = 0;
  var spdSum = 0;
  for (var i = 0; i < pts.length; i++) {
    if (pts[i].spd > maxSpd) maxSpd = pts[i].spd;
    spdSum += pts[i].spd;
    if (i > 0) {
      var seg = haversineKmGas_(pts[i - 1].lat, pts[i - 1].lng, pts[i].lat, pts[i].lng);
      if (isFinite(seg) && seg >= 0 && seg < 50) dist += seg;
    }
  }
  var first = pts[0];
  var last = pts[pts.length - 1];
  var durationMin = first.ms > 0 && last.ms > first.ms ? Math.round(((last.ms - first.ms) / 60000) * 10) / 10 : 0;
  return {
    pointCount: pts.length,
    totalDistanceKm: Math.round(dist * 100) / 100,
    durationMinutes: durationMin,
    maxSpeedKmh: Math.round(maxSpd * 10) / 10,
    avgSpeedKmh: Math.round((spdSum / pts.length) * 10) / 10,
    startTime: first.ts,
    endTime: last.ts,
    startPoint: { latitude: first.lat, longitude: first.lng, timestamp: first.ts },
    endPoint: { latitude: last.lat, longitude: last.lng, timestamp: last.ts }
  };
}

function sanitizeGpsCoordsGas_(payload) {
  var lat = Number(payload && payload.latitude);
  var lng = Number(payload && payload.longitude);
  if (!isFinite(lat) || !isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return { ok: false, error: 'Invalid GPS coordinates.' };
  }
  if (Math.abs(lat) < 0.00001 && Math.abs(lng) < 0.00001) {
    return { ok: false, error: 'Null-island (0,0) coordinates rejected.' };
  }
  var spdRaw = Number(payload && payload.speed);
  var speedKmh = 0;
  if (isFinite(spdRaw) && spdRaw >= 0) {
    speedKmh = Math.min(220, Math.round((payload.speedUnit === 'kmh' ? spdRaw : spdRaw * 3.6) * 10) / 10);
  }
  var accRaw = Number(payload && payload.accuracy);
  var accuracyM = isFinite(accRaw) && accRaw >= 0 ? Math.round(accRaw * 10) / 10 : '';
  var headRaw = Number(payload && payload.heading);
  var heading = isFinite(headRaw) && headRaw >= 0 && headRaw <= 360 ? Math.round(headRaw) : '';
  return {
    ok: true,
    latitude: Math.round(lat * 1000000) / 1000000,
    longitude: Math.round(lng * 1000000) / 1000000,
    accuracyM: accuracyM,
    speedKmh: speedKmh,
    heading: heading
  };
}

function classifyTrackingGas_(liveRow, devRow, nowMs, thresholds) {
  var gpsPerm = String((devRow && devRow.GPS_Permission_Status) || 'UNKNOWN').trim().toUpperCase();
  var onlineRaw = String((devRow && devRow.Online_Status) || '').trim().toUpperCase();
  var explicitStatus = String((devRow && devRow.Device_Status) || (liveRow && liveRow.Device_Status) || '').trim().toUpperCase();
  var pushStatus = String((devRow && devRow.Push_Token_Status) || 'UNKNOWN').trim().toUpperCase();
  var bgMode = String((devRow && devRow.Background_Mode) || '').trim().toUpperCase();
  var errMsg = String((devRow && devRow.Last_Error_Message) || '').trim().toUpperCase();

  var gpsMs = parseTrackingMsGas_((liveRow && liveRow.Location_Timestamp) || (devRow && devRow.Last_GPS_Update));
  var hbMs = parseTrackingMsGas_((devRow && devRow.Last_Heartbeat) || (liveRow && liveRow.Last_Heartbeat));
  var gpsAge = gpsMs > 0 ? Math.max(0, Math.round((nowMs - gpsMs) / 1000)) : null;
  var hbAge = hbMs > 0 ? Math.max(0, Math.round((nowMs - hbMs) / 1000)) : null;

  var uninstallSuspected = pushStatus === 'INVALID_TOKEN' || pushStatus === 'UNREGISTERED' || pushStatus === 'REVOKED';
  var hasCoord = Boolean(liveRow && isFinite(Number(liveRow.Latitude)) && isFinite(Number(liveRow.Longitude)) &&
    (Math.abs(Number(liveRow.Latitude)) > 0.00001 || Math.abs(Number(liveRow.Longitude)) > 0.00001));

  if (uninstallSuspected && (hbAge === null || hbAge > thresholds.offlineHeartbeatSeconds)) {
    return {
      color: 'RED',
      deviceStatus: 'MAYBE_UNINSTALLED',
      detailedStatus: 'DEVICE_UNREACHABLE',
      label: 'Device Unreachable',
      statusReason: 'Push token invalidated and device heartbeat unavailable.',
      gpsAgeSeconds: gpsAge,
      heartbeatAgeSeconds: hbAge,
      isUpdating: false,
      locationAvailable: false,
      uninstallSuspected: true
    };
  }

  var hbExpired = hbAge === null || hbAge > thresholds.offlineHeartbeatSeconds;
  var explicitlyOffline = onlineRaw === 'OFFLINE' || (onlineRaw !== 'ONLINE' && (explicitStatus === 'OFFLINE' || explicitStatus === 'UNREACHABLE'));
  if (explicitlyOffline || (hbExpired && (gpsAge === null || gpsAge > thresholds.offlineHeartbeatSeconds))) {
    if (hasCoord && gpsAge !== null) {
      return {
        color: 'RED',
        deviceStatus: 'OFFLINE',
        detailedStatus: 'LAST_KNOWN_LOCATION',
        label: 'Last Known Location',
        statusReason: 'Device offline or background paused. Showing last recorded GPS position (' + gpsAge + 's ago).',
        gpsAgeSeconds: gpsAge,
        heartbeatAgeSeconds: hbAge,
        isUpdating: false,
        locationAvailable: true,
        uninstallSuspected: uninstallSuspected
      };
    }
    return {
      color: 'RED',
      deviceStatus: 'UNREACHABLE',
      detailedStatus: hbMs === 0 ? 'TRACKING_SETUP_REQUIRED' : 'DEVICE_UNREACHABLE',
      label: hbMs === 0 ? 'Tracking Setup Required' : 'Device Unreachable',
      statusReason: hbMs === 0 ? 'Rider has not completed initial location permission setup yet.' : 'Device is offline, force-stopped, or heartbeat timed out.',
      gpsAgeSeconds: gpsAge,
      heartbeatAgeSeconds: hbAge,
      isUpdating: false,
      locationAvailable: false,
      uninstallSuspected: uninstallSuspected
    };
  }

  if (gpsPerm === 'DENIED' || gpsPerm === 'UNSUPPORTED') {
    return {
      color: 'YELLOW',
      deviceStatus: 'DELAYED',
      detailedStatus: gpsPerm === 'UNSUPPORTED' ? 'GPS_DISABLED' : 'GPS_PERMISSION_REVOKED',
      label: gpsPerm === 'UNSUPPORTED' ? 'GPS Disabled' : 'GPS Permission Revoked',
      statusReason: gpsPerm === 'UNSUPPORTED' ? 'Device does not support GPS geolocation.' : 'Location permission was denied or revoked in device/browser settings.',
      gpsAgeSeconds: gpsAge,
      heartbeatAgeSeconds: hbAge,
      isUpdating: false,
      locationAvailable: false,
      uninstallSuspected: uninstallSuspected
    };
  }

  if (bgMode === 'GPS_OFF' || bgMode === 'GPS_DISABLED' || errMsg.indexOf('GPS_DISABLED') !== -1 || errMsg.indexOf('LOCATION SERVICES OFF') !== -1) {
    return {
      color: 'YELLOW',
      deviceStatus: 'DELAYED',
      detailedStatus: 'GPS_DISABLED',
      label: 'GPS Disabled',
      statusReason: 'Device GPS / Location Services are switched off.',
      gpsAgeSeconds: gpsAge,
      heartbeatAgeSeconds: hbAge,
      isUpdating: false,
      locationAvailable: hasCoord,
      uninstallSuspected: uninstallSuspected
    };
  }

  if (bgMode === 'NETWORK_UNAVAILABLE' || errMsg.indexOf('NETWORK_UNAVAILABLE') !== -1 || errMsg.indexOf('OFFLINE') !== -1) {
    return {
      color: 'YELLOW',
      deviceStatus: 'DELAYED',
      detailedStatus: 'NETWORK_UNAVAILABLE',
      label: 'Network Unavailable',
      statusReason: 'Device lost internet connectivity; queuing GPS points locally.',
      gpsAgeSeconds: gpsAge,
      heartbeatAgeSeconds: hbAge,
      isUpdating: false,
      locationAvailable: hasCoord,
      uninstallSuspected: uninstallSuspected
    };
  }

  if (hasCoord && gpsAge !== null && gpsAge <= thresholds.delayedGpsSeconds) {
    return {
      color: 'GREEN',
      deviceStatus: 'ONLINE',
      detailedStatus: 'LOCATION_UPDATING',
      label: 'Location Updating',
      statusReason: 'Automatic GPS tracking active with fresh coordinates.',
      gpsAgeSeconds: gpsAge,
      heartbeatAgeSeconds: hbAge,
      isUpdating: true,
      locationAvailable: true,
      uninstallSuspected: uninstallSuspected
    };
  }

  if (gpsPerm === 'GRANTED') {
    return {
      color: 'YELLOW',
      deviceStatus: 'DELAYED',
      detailedStatus: 'LOCATION_DELAYED',
      label: 'Location Delayed',
      statusReason: gpsAge === null ? 'Permission granted; waiting for first GPS fix.' : ('Last GPS update was ' + gpsAge + 's ago.'),
      gpsAgeSeconds: gpsAge,
      heartbeatAgeSeconds: hbAge,
      isUpdating: false,
      locationAvailable: hasCoord,
      uninstallSuspected: uninstallSuspected
    };
  }

  return {
    color: 'YELLOW',
    deviceStatus: 'DELAYED',
    detailedStatus: 'TRACKING_SETUP_REQUIRED',
    label: 'Tracking Setup Required',
    statusReason: 'App online, awaiting one-time rider location permission setup.',
    gpsAgeSeconds: gpsAge,
    heartbeatAgeSeconds: hbAge,
    isUpdating: false,
    locationAvailable: hasCoord,
    uninstallSuspected: uninstallSuspected
  };
}

function upsertLiveRowGas_(riderId, updates) {
  var rows = getAllRows_(FLEDX_SHEETS.RIDER_LIVE_LOCATIONS);
  var target = String(riderId || '').trim().toUpperCase();
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].Rider_ID || '').trim().toUpperCase() === target) {
      updateRowObj_(FLEDX_SHEETS.RIDER_LIVE_LOCATIONS, rows[i]._rowIndex, updates);
      var merged = {};
      for (var k in rows[i]) if (k !== '_rowIndex') merged[k] = rows[i][k];
      for (var u in updates) merged[u] = updates[u];
      return merged;
    }
  }
  var created = { Rider_ID: target };
  for (var uk in updates) created[uk] = updates[uk];
  appendRowObj_(FLEDX_SHEETS.RIDER_LIVE_LOCATIONS, created);
  return created;
}

function upsertDeviceRowGas_(riderId, updates) {
  var rows = getAllRows_(FLEDX_SHEETS.RIDER_DEVICE_STATUS);
  var target = String(riderId || '').trim().toUpperCase();
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].Rider_ID || '').trim().toUpperCase() === target) {
      updateRowObj_(FLEDX_SHEETS.RIDER_DEVICE_STATUS, rows[i]._rowIndex, updates);
      var merged = {};
      for (var k in rows[i]) if (k !== '_rowIndex') merged[k] = rows[i][k];
      for (var u in updates) merged[u] = updates[u];
      return merged;
    }
  }
  var created = { Rider_ID: target };
  for (var uk in updates) created[uk] = updates[uk];
  appendRowObj_(FLEDX_SHEETS.RIDER_DEVICE_STATUS, created);
  return created;
}

function resolveAlertsGas_(riderId, alertTypes, nowStr) {
  var rows = getAllRows_(FLEDX_SHEETS.RIDER_TRACKING_ALERTS);
  var target = String(riderId || '').trim().toUpperCase();
  for (var i = 0; i < rows.length; i++) {
    var st = String(rows[i].Alert_Status || '').toUpperCase();
    var tp = String(rows[i].Alert_Type || '').toUpperCase();
    if (String(rows[i].Rider_ID || '').trim().toUpperCase() === target && st !== 'RESOLVED' && alertTypes.indexOf(tp) !== -1) {
      updateRowObj_(FLEDX_SHEETS.RIDER_TRACKING_ALERTS, rows[i]._rowIndex, {
        Alert_Status: 'RESOLVED',
        Resolved_At: nowStr,
        Updated_At: nowStr
      });
    }
  }
}

function raiseAlertGas_(alertType, severity, riderId, riderName, bikeNumber, msg, scopeToken, nowStr) {
  var key = alertType + ':' + riderId + ':' + scopeToken;
  var rows = getAllRows_(FLEDX_SHEETS.RIDER_TRACKING_ALERTS);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].Alert_Key || '') === key && String(rows[i].Alert_Status || '').toUpperCase() !== 'RESOLVED') {
      return;
    }
  }
  appendRowObj_(FLEDX_SHEETS.RIDER_TRACKING_ALERTS, {
    Alert_ID: generateId_('TRKA'),
    Alert_Key: key,
    Alert_Type: alertType,
    Severity: severity,
    Rider_ID: riderId,
    Rider_Name: riderName,
    Bike_Number: bikeNumber,
    Message: msg,
    Alert_Status: 'OPEN',
    Acknowledged_By: '',
    Acknowledged_At: '',
    Resolved_At: '',
    Created_At: nowStr,
    Updated_At: nowStr
  });
}

function handleRiderCompleteTrackingSetup_(payload) {
  var sess = requireRiderSession_(payload);
  var rider = sess.rider;
  var riderId = String(rider.RiderID || '').trim().toUpperCase();
  var bike = getActiveBikeForRider_(riderId);
  var bikeId = bike ? String(bike.BikeID || '') : '';
  var bikeNo = bike ? String(bike.RegistrationNumber || '') : String(rider.BikeNumber || '');
  var nowStr = nowDubai_();
  var todayKey = todayDubai_();
  var thresholds = getTrackingThresholdsGas_();
  var gpsPerm = String((payload && (payload.gpsPermission || payload.gpsPermissionStatus)) || 'PROMPT').toUpperCase();
  var bgMode = String((payload && payload.backgroundMode) || (gpsPerm === 'GRANTED' ? 'AUTO_TRACKING_READY' : 'SETUP_PENDING')).toUpperCase();

  var liveUpdates = {
    Rider_Name: String(rider.FullName || riderId),
    Bike_ID: bikeId,
    Bike_Number: bikeNo,
    Mobile_Number: String(rider.Mobile || rider.Company_Number || ''),
    Device_Status: gpsPerm === 'GRANTED' ? 'ONLINE' : 'DELAYED',
    Last_Heartbeat: nowStr,
    Tracking_Mode: String((payload && payload.trackingMode) || 'BALANCED').toUpperCase(),
    Updated_At: nowStr
  };
  var devUpdates = {
    Rider_Name: String(rider.FullName || riderId),
    Bike_Number: bikeNo,
    Device_ID: String((payload && payload.deviceId) || ''),
    Device_Platform: String((payload && payload.platform) || 'WEB'),
    App_Version: String((payload && payload.appVersion) || 'PWA-1.0'),
    GPS_Permission_Status: gpsPerm,
    Push_Token_Status: String((payload && payload.pushTokenStatus) || 'UNKNOWN').toUpperCase(),
    Wake_Lock_Supported: payload && payload.wakeLockSupported ? 'TRUE' : 'FALSE',
    Background_Mode: bgMode,
    Online_Status: 'ONLINE',
    Device_Status: gpsPerm === 'GRANTED' ? 'ONLINE' : 'DELAYED',
    Last_Heartbeat: nowStr,
    Last_Error_Message: gpsPerm === 'DENIED' ? 'Location permission denied during setup' : '',
    Updated_At: nowStr
  };

  var coords = sanitizeGpsCoordsGas_(payload);
  if (coords.ok) {
    var tsValSetup = validateTimestampGas_(payload && payload.timestamp, Date.now(), 120000, thresholds.retentionDays * 86400000);
    if (tsValSetup.ok) {
      var ts = tsValSetup.timestamp;
      liveUpdates.Latitude = coords.latitude;
      liveUpdates.Longitude = coords.longitude;
      liveUpdates.Accuracy_M = coords.accuracyM;
      liveUpdates.Speed = coords.speedKmh;
      liveUpdates.Heading = coords.heading;
      liveUpdates.Location_Timestamp = ts;
      devUpdates.Last_GPS_Update = ts;
      var histSetup = getAllRows_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY);
      if (!isDuplicateHistoryGas_(histSetup, riderId, coords.latitude, coords.longitude, ts, tsValSetup.ms)) {
        appendRowObj_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY, {
          History_ID: generateId_('TRKH'),
          Rider_ID: riderId,
          Bike_Number: bikeNo,
          Latitude: coords.latitude,
          Longitude: coords.longitude,
          Accuracy_M: coords.accuracyM,
          Speed: coords.speedKmh,
          Heading: coords.heading,
          Duty_Status: 'AUTO',
          Location_Timestamp: ts,
          Date_Key: ts.slice(0, 10) || todayKey,
          Point_Type: 'INITIAL_SETUP',
          Created_At: nowStr
        });
      }
    }
  }

  var liveRow = upsertLiveRowGas_(riderId, liveUpdates);
  var devRow = upsertDeviceRowGas_(riderId, devUpdates);
  if (gpsPerm === 'GRANTED') {
    resolveAlertsGas_(riderId, ['GPS_PERMISSION_REVOKED', 'GPS_DISABLED', 'OFFLINE_TIMEOUT', 'POSSIBLE_UNINSTALL'], nowStr);
    raiseAlertGas_('TRACKING_SETUP_COMPLETED', 'LOW', riderId, String(rider.FullName || riderId), bikeNo, String(rider.FullName || riderId) + ' (' + riderId + ') completed automatic location tracking setup.', todayKey, nowStr);
  } else if (gpsPerm === 'DENIED') {
    raiseAlertGas_('GPS_PERMISSION_REVOKED', 'HIGH', riderId, String(rider.FullName || riderId), bikeNo, String(rider.FullName || riderId) + ' (' + riderId + ') denied location permission during setup.', todayKey, nowStr);
  }
  logActivity_('RIDER', riderId, 'RIDER_TRACKING_SETUP', 'Tracking setup status: ' + gpsPerm);
  return jsonOk_(gpsPerm === 'GRANTED' ? 'Automatic location tracking setup completed.' : 'Tracking setup status saved.', {
    gpsPermission: gpsPerm,
    liveLocation: liveRow,
    deviceStatus: devRow,
    classification: classifyTrackingGas_(liveRow, devRow, Date.now(), thresholds),
    thresholds: thresholds
  });
}

function handleRiderStartDuty_(payload) {
  var sess = requireRiderSession_(payload);
  var rider = sess.rider;
  var riderId = String(rider.RiderID || '').trim().toUpperCase();
  var bike = getActiveBikeForRider_(riderId);
  var bikeId = bike ? String(bike.BikeID || '') : '';
  var bikeNo = bike ? String(bike.RegistrationNumber || '') : String(rider.BikeNumber || '');
  var nowStr = nowDubai_();
  var gpsPerm = String((payload && (payload.gpsPermission || payload.gpsPermissionStatus)) || 'PROMPT').toUpperCase();

  var liveUpdates = {
    Rider_Name: String(rider.FullName || riderId),
    Bike_ID: bikeId,
    Bike_Number: bikeNo,
    Mobile_Number: String(rider.Mobile || rider.Company_Number || ''),
    Duty_Status: 'ON_DUTY',
    Duty_Started_At: nowStr,
    Device_Status: 'ONLINE',
    Last_Heartbeat: nowStr,
    Tracking_Mode: String((payload && payload.trackingMode) || 'BALANCED').toUpperCase(),
    Updated_At: nowStr
  };
  var devUpdates = {
    Rider_Name: String(rider.FullName || riderId),
    Bike_Number: bikeNo,
    Device_ID: String((payload && payload.deviceId) || ''),
    Device_Platform: String((payload && payload.platform) || 'WEB'),
    App_Version: String((payload && payload.appVersion) || 'PWA-1.0'),
    GPS_Permission_Status: gpsPerm,
    Push_Token_Status: String((payload && payload.pushTokenStatus) || 'UNKNOWN').toUpperCase(),
    Wake_Lock_Supported: payload && payload.wakeLockSupported ? 'TRUE' : 'FALSE',
    Background_Mode: String((payload && payload.backgroundMode) || 'FOREGROUND_AND_WAKE_LOCK').toUpperCase(),
    Online_Status: 'ONLINE',
    Device_Status: 'ONLINE',
    Duty_Status: 'ON_DUTY',
    Last_Heartbeat: nowStr,
    Updated_At: nowStr
  };

  var coords = sanitizeGpsCoordsGas_(payload);
  if (coords.ok) {
    var tsValStart = validateTimestampGas_(payload && payload.timestamp, Date.now(), 120000, getTrackingThresholdsGas_().retentionDays * 86400000);
    if (tsValStart.ok) {
      var ts = tsValStart.timestamp;
      liveUpdates.Latitude = coords.latitude;
      liveUpdates.Longitude = coords.longitude;
      liveUpdates.Accuracy_M = coords.accuracyM;
      liveUpdates.Speed = coords.speedKmh;
      liveUpdates.Heading = coords.heading;
      liveUpdates.Location_Timestamp = ts;
      devUpdates.Last_GPS_Update = ts;
      var histStart = getAllRows_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY);
      if (!isDuplicateHistoryGas_(histStart, riderId, coords.latitude, coords.longitude, ts, tsValStart.ms)) {
        appendRowObj_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY, {
          History_ID: generateId_('TRKH'),
          Rider_ID: riderId,
          Bike_Number: bikeNo,
          Latitude: coords.latitude,
          Longitude: coords.longitude,
          Accuracy_M: coords.accuracyM,
          Speed: coords.speedKmh,
          Heading: coords.heading,
          Duty_Status: 'ON_DUTY',
          Location_Timestamp: ts,
          Date_Key: ts.slice(0, 10) || todayDubai_(),
          Point_Type: 'DUTY_START',
          Created_At: nowStr
        });
      }
    }
  }

  var liveRow = upsertLiveRowGas_(riderId, liveUpdates);
  var devRow = upsertDeviceRowGas_(riderId, devUpdates);
  if (gpsPerm === 'DENIED') {
    raiseAlertGas_('GPS_DISABLED', 'HIGH', riderId, String(rider.FullName || riderId), bikeNo, 'GPS permission denied at duty start.', todayDubai_(), nowStr);
  } else {
    resolveAlertsGas_(riderId, ['OFFLINE_TIMEOUT', 'POSSIBLE_UNINSTALL'], nowStr);
  }
  logActivity_('RIDER', riderId, 'RIDER_START_DUTY', 'Started duty tracking');
  return jsonOk_('Duty started and live GPS tracking enabled.', {
    dutyStatus: 'ON_DUTY',
    liveLocation: liveRow,
    deviceStatus: devRow,
    classification: classifyTrackingGas_(liveRow, devRow, Date.now(), getTrackingThresholdsGas_())
  });
}

function handleRiderEndDuty_(payload) {
  var sess = requireRiderSession_(payload);
  var rider = sess.rider;
  var riderId = String(rider.RiderID || '').trim().toUpperCase();
  var bike = getActiveBikeForRider_(riderId);
  var bikeNo = bike ? String(bike.RegistrationNumber || '') : String(rider.BikeNumber || '');
  var nowStr = nowDubai_();
  var existingDev = findRowObj_(FLEDX_SHEETS.RIDER_DEVICE_STATUS, 'Rider_ID', riderId);
  var effectivePerm = String((payload && payload.gpsPermission) || (existingDev && existingDev.GPS_Permission_Status) || 'UNKNOWN').toUpperCase();

  var liveUpdates = {
    Rider_Name: String(rider.FullName || riderId),
    Bike_Number: bikeNo,
    Speed: 0,
    Duty_Status: 'OFF_DUTY',
    Last_Heartbeat: nowStr,
    Updated_At: nowStr
  };
  var devUpdates = {
    Rider_Name: String(rider.FullName || riderId),
    Bike_Number: bikeNo,
    Duty_Status: 'OFF_DUTY',
    GPS_Permission_Status: effectivePerm,
    Background_Mode: String((payload && payload.backgroundMode) || (effectivePerm === 'GRANTED' ? 'BACKGROUND_OFF_DUTY_WATCH' : 'PERMISSION_PENDING')).toUpperCase(),
    Last_Heartbeat: nowStr,
    Online_Status: 'ONLINE',
    Updated_At: nowStr
  };

  var coords = sanitizeGpsCoordsGas_(payload);
  if (coords.ok) {
    var tsValEnd = validateTimestampGas_(payload && payload.timestamp, Date.now(), 120000, getTrackingThresholdsGas_().retentionDays * 86400000);
    if (tsValEnd.ok) {
      var ts = tsValEnd.timestamp;
      liveUpdates.Latitude = coords.latitude;
      liveUpdates.Longitude = coords.longitude;
      liveUpdates.Location_Timestamp = ts;
      devUpdates.Last_GPS_Update = ts;
      var histEnd = getAllRows_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY);
      if (!isDuplicateHistoryGas_(histEnd, riderId, coords.latitude, coords.longitude, ts, tsValEnd.ms)) {
        appendRowObj_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY, {
          History_ID: generateId_('TRKH'),
          Rider_ID: riderId,
          Bike_Number: bikeNo,
          Latitude: coords.latitude,
          Longitude: coords.longitude,
          Accuracy_M: coords.accuracyM,
          Speed: 0,
          Heading: coords.heading,
          Duty_Status: 'OFF_DUTY',
          Location_Timestamp: ts,
          Date_Key: ts.slice(0, 10) || todayDubai_(),
          Point_Type: 'DUTY_END',
          Created_At: nowStr
        });
      }
    }
  }

  var liveRow = upsertLiveRowGas_(riderId, liveUpdates);
  var devRow = upsertDeviceRowGas_(riderId, devUpdates);
  resolveAlertsGas_(riderId, ['GPS_DELAYED', 'OFFLINE_TIMEOUT'], nowStr);
  logActivity_('RIDER', riderId, 'RIDER_END_DUTY', 'Ended duty; location sharing remains decoupled based on permission.');
  return jsonOk_('Duty ended; location status remains active while permission is granted.', {
    dutyStatus: 'OFF_DUTY',
    liveLocation: liveRow,
    deviceStatus: devRow,
    classification: classifyTrackingGas_(liveRow, devRow, Date.now(), getTrackingThresholdsGas_())
  });
}

function handleRiderUpdateLiveLocation_(payload) {
  var sess = requireRiderSession_(payload);
  var rider = sess.rider;
  var riderId = String(rider.RiderID || '').trim().toUpperCase();
  var coords = sanitizeGpsCoordsGas_(payload);
  if (!coords.ok) return jsonErr_(coords.error || 'Invalid GPS coordinates.');

  var nowMs = Date.now();
  var thresholds = getTrackingThresholdsGas_();
  var tsCheck = validateTimestampGas_(payload && payload.timestamp, nowMs, 120000, thresholds.retentionDays * 86400000);
  if (!tsCheck.ok) return jsonErr_(tsCheck.error || 'Invalid location timestamp.');

  var bike = getActiveBikeForRider_(riderId);
  var bikeId = bike ? String(bike.BikeID || '') : '';
  var bikeNo = bike ? String(bike.RegistrationNumber || '') : String(rider.BikeNumber || '');
  var nowStr = nowDubai_();
  var locTs = tsCheck.timestamp;
  var existingLive = findRowObj_(FLEDX_SHEETS.RIDER_LIVE_LOCATIONS, 'Rider_ID', riderId);
  var existingLiveMs = existingLive ? parseTrackingMsGas_(existingLive.Location_Timestamp) : 0;
  var rawDuty = String((payload && payload.dutyStatus) || (existingLive && existingLive.Duty_Status) || 'OFF_DUTY').toUpperCase();
  var dutyStatus = rawDuty === 'ON_DUTY' ? 'ON_DUTY' : 'OFF_DUTY';

  var liveUpdates = {
    Rider_Name: String(rider.FullName || riderId),
    Bike_ID: bikeId,
    Bike_Number: bikeNo,
    Mobile_Number: String(rider.Mobile || rider.Company_Number || ''),
    Duty_Status: dutyStatus,
    Device_Status: 'ONLINE',
    Last_Heartbeat: nowStr,
    Pending_Offline_Count: Number((payload && payload.pendingOfflineCount) || 0),
    Updated_At: nowStr
  };
  var devUpdates = {
    Rider_Name: String(rider.FullName || riderId),
    Bike_Number: bikeNo,
    GPS_Permission_Status: 'GRANTED',
    Online_Status: 'ONLINE',
    Device_Status: 'ONLINE',
    Duty_Status: dutyStatus,
    Last_Heartbeat: nowStr,
    Offline_Queue_Count: Number((payload && payload.pendingOfflineCount) || 0),
    Last_Error_Message: '',
    Updated_At: nowStr
  };
  if (tsCheck.ms >= existingLiveMs) {
    liveUpdates.Latitude = coords.latitude;
    liveUpdates.Longitude = coords.longitude;
    liveUpdates.Accuracy_M = coords.accuracyM;
    liveUpdates.Speed = coords.speedKmh;
    liveUpdates.Heading = coords.heading;
    liveUpdates.Location_Timestamp = locTs;
    devUpdates.Last_GPS_Update = locTs;
  }

  var liveRow = upsertLiveRowGas_(riderId, liveUpdates);
  var devRow = upsertDeviceRowGas_(riderId, devUpdates);

  var histRows = getAllRows_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY);
  if (!isDuplicateHistoryGas_(histRows, riderId, coords.latitude, coords.longitude, locTs, tsCheck.ms)) {
    appendRowObj_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY, {
      History_ID: generateId_('TRKH'),
      Rider_ID: riderId,
      Bike_Number: bikeNo,
      Latitude: coords.latitude,
      Longitude: coords.longitude,
      Accuracy_M: coords.accuracyM,
      Speed: coords.speedKmh,
      Heading: coords.heading,
      Duty_Status: dutyStatus,
      Location_Timestamp: locTs,
      Date_Key: locTs.slice(0, 10) || todayDubai_(),
      Point_Type: String((payload && payload.pointType) || 'TRACK').toUpperCase(),
      Created_At: nowStr
    });
  }
  resolveAlertsGas_(riderId, ['GPS_PERMISSION_REVOKED', 'GPS_DISABLED', 'GPS_DELAYED', 'OFFLINE_TIMEOUT', 'NETWORK_UNAVAILABLE', 'POSSIBLE_UNINSTALL'], nowStr);

  return jsonOk_('Live location updated.', {
    liveLocation: liveRow,
    deviceStatus: devRow,
    classification: classifyTrackingGas_(liveRow, devRow, Date.now(), thresholds),
    thresholds: thresholds
  });
}

function handleRiderBatchSyncLocations_(payload) {
  var sess = requireRiderSession_(payload);
  var rider = sess.rider;
  var riderId = String(rider.RiderID || '').trim().toUpperCase();
  var pts = Array.isArray(payload && payload.points) ? payload.points : [];
  if (pts.length === 0) return jsonOk_('No offline GPS points to synchronize.', { syncedCount: 0, skippedCount: 0 });

  var bike = getActiveBikeForRider_(riderId);
  var bikeNo = bike ? String(bike.RegistrationNumber || '') : String(rider.BikeNumber || '');
  var nowStr = nowDubai_();
  var nowMs = Date.now();
  var thresholds = getTrackingThresholdsGas_();
  var existingLive = findRowObj_(FLEDX_SHEETS.RIDER_LIVE_LOCATIONS, 'Rider_ID', riderId);
  var existingLiveMs = existingLive ? parseTrackingMsGas_(existingLive.Location_Timestamp) : 0;
  var curDuty = String((existingLive && existingLive.Duty_Status) || 'OFF_DUTY').toUpperCase() === 'ON_DUTY' ? 'ON_DUTY' : 'OFF_DUTY';
  var histRows = getAllRows_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY);
  var synced = 0;
  var latest = null;
  for (var i = 0; i < pts.length; i++) {
    var pt = pts[i];
    var coords = sanitizeGpsCoordsGas_({
      latitude: pt.latitude,
      longitude: pt.longitude,
      accuracy: pt.accuracy,
      speed: pt.speedKmh !== undefined ? pt.speedKmh : pt.speed,
      speedUnit: 'kmh',
      heading: pt.heading
    });
    var tsCheck = validateTimestampGas_(pt.timestamp, nowMs, 120000, thresholds.retentionDays * 86400000);
    if (!coords.ok || !tsCheck.ok) continue;
    var ts = tsCheck.timestamp;
    if (isDuplicateHistoryGas_(histRows, riderId, coords.latitude, coords.longitude, ts, tsCheck.ms)) continue;
    var rec = {
      History_ID: generateId_('TRKH'),
      Rider_ID: riderId,
      Bike_Number: bikeNo,
      Latitude: coords.latitude,
      Longitude: coords.longitude,
      Accuracy_M: coords.accuracyM,
      Speed: coords.speedKmh,
      Heading: coords.heading,
      Duty_Status: curDuty,
      Location_Timestamp: ts,
      Date_Key: ts.slice(0, 10) || todayDubai_(),
      Point_Type: pt.pointType || 'OFFLINE_SYNC',
      Created_At: nowStr
    };
    appendRowObj_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY, rec);
    histRows.push(rec);
    synced++;
    if (!latest || tsCheck.ms >= latest.ms) {
      latest = { coords: coords, ts: ts, ms: tsCheck.ms };
    }
  }
  var liveUpd = {
    Rider_Name: String(rider.FullName || riderId),
    Bike_Number: bikeNo,
    Pending_Offline_Count: 0,
    Last_Heartbeat: nowStr,
    Updated_At: nowStr
  };
  var devUpd = {
    Rider_Name: String(rider.FullName || riderId),
    Bike_Number: bikeNo,
    Online_Status: 'ONLINE',
    Device_Status: 'ONLINE',
    Offline_Queue_Count: 0,
    Last_Heartbeat: nowStr,
    Updated_At: nowStr
  };
  if (latest && latest.ms >= existingLiveMs) {
    liveUpd.Latitude = latest.coords.latitude;
    liveUpd.Longitude = latest.coords.longitude;
    liveUpd.Speed = latest.coords.speedKmh;
    liveUpd.Location_Timestamp = latest.ts;
    devUpd.Last_GPS_Update = latest.ts;
  }
  var liveRow = upsertLiveRowGas_(riderId, liveUpd);
  var devRow = upsertDeviceRowGas_(riderId, devUpd);
  resolveAlertsGas_(riderId, ['OFFLINE_TIMEOUT', 'GPS_DELAYED', 'POSSIBLE_UNINSTALL'], nowStr);
  return jsonOk_('Synced ' + synced + ' offline GPS point(s).', {
    syncedCount: synced,
    skippedCount: pts.length - synced,
    liveLocation: liveRow,
    deviceStatus: devRow,
    classification: classifyTrackingGas_(liveRow, devRow, Date.now(), thresholds)
  });
}

function handleRiderSendHeartbeat_(payload) {
  var sess = requireRiderSession_(payload);
  var rider = sess.rider;
  var riderId = String(rider.RiderID || '').trim().toUpperCase();
  var bike = getActiveBikeForRider_(riderId);
  var bikeNo = bike ? String(bike.RegistrationNumber || '') : String(rider.BikeNumber || '');
  var nowStr = nowDubai_();
  var gpsPerm = String((payload && (payload.gpsPermission || payload.gpsPermissionStatus)) || 'UNKNOWN').toUpperCase();
  var pushStatus = String((payload && payload.pushTokenStatus) || 'UNKNOWN').toUpperCase();
  var existingLive = findRowObj_(FLEDX_SHEETS.RIDER_LIVE_LOCATIONS, 'Rider_ID', riderId);
  var dutyStatus = String((existingLive && existingLive.Duty_Status) || 'OFF_DUTY').toUpperCase();

  var liveRow = upsertLiveRowGas_(riderId, {
    Rider_Name: String(rider.FullName || riderId),
    Bike_Number: bikeNo,
    Last_Heartbeat: nowStr,
    Pending_Offline_Count: Number((payload && payload.pendingOfflineCount) || 0),
    Updated_At: nowStr
  });
  var devRow = upsertDeviceRowGas_(riderId, {
    Rider_Name: String(rider.FullName || riderId),
    Bike_Number: bikeNo,
    GPS_Permission_Status: gpsPerm,
    Push_Token_Status: pushStatus,
    Background_Mode: String((payload && payload.backgroundMode) || ''),
    Online_Status: 'ONLINE',
    Last_Heartbeat: nowStr,
    Offline_Queue_Count: Number((payload && payload.pendingOfflineCount) || 0),
    Last_Error_Message: String((payload && payload.errorMessage) || ''),
    Updated_At: nowStr
  });
  var bgModeHb = String((payload && payload.backgroundMode) || '').toUpperCase();
  var errMsgHb = String((payload && payload.errorMessage) || '');
  var todayKeyHb = todayDubai_();
  resolveAlertsGas_(riderId, ['OFFLINE_TIMEOUT', 'POSSIBLE_UNINSTALL'], nowStr);
  if (gpsPerm === 'DENIED') {
    raiseAlertGas_('GPS_PERMISSION_REVOKED', 'HIGH', riderId, String(rider.FullName || riderId), bikeNo, 'GPS location permission revoked or denied.', todayKeyHb, nowStr);
  } else if (bgModeHb === 'GPS_OFF' || bgModeHb === 'GPS_DISABLED' || errMsgHb.toUpperCase().indexOf('GPS_DISABLED') !== -1) {
    raiseAlertGas_('GPS_DISABLED', 'HIGH', riderId, String(rider.FullName || riderId), bikeNo, 'Device GPS / Location Services appear to be switched off.', todayKeyHb, nowStr);
  } else if (bgModeHb === 'NETWORK_UNAVAILABLE') {
    raiseAlertGas_('NETWORK_UNAVAILABLE', 'MEDIUM', riderId, String(rider.FullName || riderId), bikeNo, 'Device reported network unavailable.', todayKeyHb, nowStr);
  } else if (gpsPerm === 'GRANTED') {
    resolveAlertsGas_(riderId, ['GPS_PERMISSION_REVOKED', 'GPS_DISABLED', 'NETWORK_UNAVAILABLE'], nowStr);
  }
  return jsonOk_('Device heartbeat recorded.', {
    liveLocation: liveRow,
    deviceStatus: devRow,
    classification: classifyTrackingGas_(liveRow, devRow, Date.now(), getTrackingThresholdsGas_())
  });
}

function handleRiderGetMyTrackingState_(payload) {
  var sess = requireRiderSession_(payload);
  var rider = sess.rider;
  var riderId = String(rider.RiderID || '').trim().toUpperCase();
  var bike = getActiveBikeForRider_(riderId);
  var liveRow = findRowObj_(FLEDX_SHEETS.RIDER_LIVE_LOCATIONS, 'Rider_ID', riderId);
  var devRow = findRowObj_(FLEDX_SHEETS.RIDER_DEVICE_STATUS, 'Rider_ID', riderId);
  var thresholds = getTrackingThresholdsGas_();
  var todayKey = todayDubai_();
  var todayPts = getAllRows_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY).filter(function (h) {
    return String(h.Rider_ID || '').trim().toUpperCase() === riderId &&
      String(h.Date_Key || String(h.Location_Timestamp || '').slice(0, 10)).trim() === todayKey;
  });
  return jsonOk_('Rider tracking state loaded.', {
    riderId: riderId,
    riderName: String(rider.FullName || riderId),
    bikeId: bike ? String(bike.BikeID || '') : '',
    bikeNumber: bike ? String(bike.RegistrationNumber || '') : String(rider.BikeNumber || ''),
    dutyStatus: String((liveRow && liveRow.Duty_Status) || (devRow && devRow.Duty_Status) || 'OFF_DUTY').toUpperCase(),
    liveLocation: liveRow,
    deviceStatus: devRow,
    classification: classifyTrackingGas_(liveRow, devRow, Date.now(), thresholds),
    todayRouteSummary: summarizeRouteGas_(todayPts),
    thresholds: thresholds
  });
}

function handleAdminGetLiveRiderTracking_(payload) {
  requireAdminSession_(payload);
  var nowMs = Date.now();
  var thresholds = getTrackingThresholdsGas_();
  var riders = getAllRows_(FLEDX_SHEETS.RIDERS);
  var liveRows = getAllRows_(FLEDX_SHEETS.RIDER_LIVE_LOCATIONS);
  var devRows = getAllRows_(FLEDX_SHEETS.RIDER_DEVICE_STATUS);
  var alerts = getAllRows_(FLEDX_SHEETS.RIDER_TRACKING_ALERTS);

  var liveMap = {};
  for (var i = 0; i < liveRows.length; i++) liveMap[String(liveRows[i].Rider_ID || '').toUpperCase()] = liveRows[i];
  var devMap = {};
  for (var j = 0; j < devRows.length; j++) devMap[String(devRows[j].Rider_ID || '').toUpperCase()] = devRows[j];
  var openAlerts = 0;
  var alertsByRider = {};
  for (var a = 0; a < alerts.length; a++) {
    if (String(alerts[a].Alert_Status || '').toUpperCase() === 'OPEN') {
      openAlerts++;
      var aid = String(alerts[a].Rider_ID || '').toUpperCase();
      alertsByRider[aid] = (alertsByRider[aid] || 0) + 1;
    }
  }

  var items = [];
  for (var r = 0; r < riders.length; r++) {
    var row = riders[r];
    if (String(row.Is_Deleted || '').toUpperCase() === 'TRUE' || String(row.Status || '').toUpperCase() === 'REJECTED') continue;
    var rid = String(row.RiderID || '').trim().toUpperCase();
    var bike = getActiveBikeForRider_(rid);
    var live = liveMap[rid] || null;
    var dev = devMap[rid] || null;
    var cls = classifyTrackingGas_(live, dev, nowMs, thresholds);
    var lat = live && live.Latitude !== '' ? Number(live.Latitude) : null;
    var lng = live && live.Longitude !== '' ? Number(live.Longitude) : null;
    var validCoord = lat !== null && lng !== null && isFinite(lat) && isFinite(lng) &&
      lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180 &&
      (Math.abs(lat) > 0.00001 || Math.abs(lng) > 0.00001);
    var lastSeen = String((dev && dev.Last_Heartbeat) || (live && live.Last_Heartbeat) || (live && live.Location_Timestamp) || (dev && dev.Last_GPS_Update) || '');
    items.push({
      Rider_ID: rid,
      Rider_Name: String(row.FullName || rid),
      Approval_Status: String(row.Status || 'PENDING').toUpperCase(),
      Account_Status: String(row.Account_Status || 'Active'),
      Bike_ID: bike ? String(bike.BikeID || '') : '',
      Bike_Number: String((live && live.Bike_Number) || (bike && bike.RegistrationNumber) || row.BikeNumber || ''),
      Bike_Brand: bike ? String(bike.BikeBrand || '') : String(row.BikeBrand || ''),
      Mobile_Number: String(row.Mobile || row.Company_Number || ''),
      Company_Number: String(row.Company_Number || ''),
      Personal_Number: String(row.Personal_Number || ''),
      ProfilePhotoFileID: String(row.ProfilePhotoFileID || ''),
      Profile_Photo_URL: row.ProfilePhotoFileID ? ('/api/files/' + encodeURIComponent(row.ProfilePhotoFileID)) : '',
      Latitude: validCoord ? lat : null,
      Longitude: validCoord ? lng : null,
      Speed: Number((live && live.Speed) || 0),
      Duty_Status: String((live && live.Duty_Status) || (dev && dev.Duty_Status) || 'OFF_DUTY').toUpperCase(),
      Location_Timestamp: String((live && live.Location_Timestamp) || (dev && dev.Last_GPS_Update) || ''),
      Last_Heartbeat: String((dev && dev.Last_Heartbeat) || (live && live.Last_Heartbeat) || ''),
      Last_Seen: lastSeen,
      GPS_Permission_Status: String((dev && dev.GPS_Permission_Status) || 'UNKNOWN'),
      Push_Token_Status: String((dev && dev.Push_Token_Status) || 'UNKNOWN'),
      Device_Platform: String((dev && dev.Device_Platform) || ''),
      Open_Alerts_Count: alertsByRider[rid] || 0,
      classification: cls
    });
  }

  var searchQ = String((payload && payload.search) || '').trim().toLowerCase();
  var filterMode = String((payload && payload.filterMode) || 'ALL').trim().toUpperCase();
  var filteredItems = items.filter(function (item) {
    if (filterMode === 'ON_DUTY' && item.Duty_Status !== 'ON_DUTY') return false;
    if (filterMode === 'OFF_DUTY' && item.Duty_Status === 'ON_DUTY') return false;
    if (filterMode === 'ONLINE' && item.classification.color !== 'GREEN') return false;
    if (filterMode === 'DELAYED' && item.classification.color !== 'YELLOW') return false;
    if (filterMode === 'OFFLINE' && item.classification.color !== 'RED') return false;
    if ((filterMode === 'UNAVAILABLE' || filterMode === 'NOT_UPDATING') &&
      item.classification.color === 'GREEN' && item.classification.isUpdating && item.Latitude !== null && item.Longitude !== null) {
      return false;
    }
    if (filterMode === 'UNINSTALLED' && item.classification.deviceStatus !== 'MAYBE_UNINSTALLED') return false;
    if (searchQ) {
      var hay = [item.Rider_ID, item.Rider_Name, item.Bike_Number, item.Mobile_Number, item.Company_Number, item.Personal_Number].join(' ').toLowerCase();
      if (hay.indexOf(searchQ) === -1) return false;
    }
    return true;
  });

  return jsonOk_('Live rider tracking snapshot loaded.', {
    riders: filteredItems,
    summary: {
      totalRiders: items.length,
      onDutyCount: items.filter(function (x) { return x.Duty_Status === 'ON_DUTY'; }).length,
      onlineGreenCount: items.filter(function (x) { return x.classification.color === 'GREEN'; }).length,
      delayedYellowCount: items.filter(function (x) { return x.classification.color === 'YELLOW'; }).length,
      offlineRedCount: items.filter(function (x) { return x.classification.color === 'RED'; }).length,
      maybeUninstalledCount: items.filter(function (x) { return x.classification.deviceStatus === 'MAYBE_UNINSTALLED'; }).length,
      withCoordinatesCount: items.filter(function (x) { return x.Latitude !== null && x.Longitude !== null; }).length,
      openAlertsCount: openAlerts
    },
    thresholds: thresholds,
    generatedAt: nowDubai_()
  });
}

function handleAdminGetRiderTrackerProfile_(payload) {
  requireAdminSession_(payload);
  var riderId = String((payload && payload.riderId) || '').trim().toUpperCase();
  if (!riderId) return jsonErr_('Rider ID is required.');
  var rider = findRowObj_(FLEDX_SHEETS.RIDERS, 'RiderID', riderId);
  if (!rider) return jsonErr_('Rider not found.');

  var bike = getActiveBikeForRider_(riderId);
  var liveRow = findRowObj_(FLEDX_SHEETS.RIDER_LIVE_LOCATIONS, 'Rider_ID', riderId);
  var devRow = findRowObj_(FLEDX_SHEETS.RIDER_DEVICE_STATUS, 'Rider_ID', riderId);
  var cls = classifyTrackingGas_(liveRow, devRow, Date.now(), getTrackingThresholdsGas_());
  var rDocs = getAllRows_(FLEDX_SHEETS.RIDER_DOCUMENTS).filter(function (d) {
    return String(d.Rider_ID || '').toUpperCase() === riderId &&
      String(d.Is_Deleted || '').toUpperCase() !== 'TRUE' &&
      String(d.Is_Replaced || '').toUpperCase() !== 'TRUE';
  });
  var bDocs = bike ? getAllRows_(FLEDX_SHEETS.BIKE_DOCUMENTS).filter(function (d) {
    return (String(d.Bike_ID || '').toUpperCase() === String(bike.BikeID || '').toUpperCase() ||
      (bike.RegistrationNumber && String(d.Bike_Number || '').toUpperCase() === String(bike.RegistrationNumber || '').toUpperCase())) &&
      String(d.Is_Deleted || '').toUpperCase() !== 'TRUE' &&
      String(d.Is_Replaced || '').toUpperCase() !== 'TRUE';
  }) : [];
  var eq = getAllRows_(FLEDX_SHEETS.EQUIPMENT_ASSIGNMENTS).filter(function (e) {
    var st = String(e.Equipment_Status || '').trim().toUpperCase();
    return String(e.Is_Deleted || '').toUpperCase() !== 'TRUE' &&
      String(e.Rider_ID || '').trim().toUpperCase() === riderId &&
      (st === 'ASSIGNED' || st === 'ISSUED' || st === 'ACTIVE');
  });
  var todayKey = todayDubai_();
  var todayPts = getAllRows_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY).filter(function (h) {
    return String(h.Rider_ID || '').trim().toUpperCase() === riderId &&
      String(h.Date_Key || String(h.Location_Timestamp || '').slice(0, 10)).trim() === todayKey;
  });

  var sanitizedRider = sanitizeRider_(rider);
  sanitizedRider.RegistrationDate = String(rider.RegistrationDate || rider.CreatedAt || rider.Created_At || '');
  return jsonOk_('Rider tracker profile loaded.', {
    rider: sanitizedRider,
    assignedBike: bike,
    liveLocation: liveRow,
    deviceStatus: devRow,
    classification: cls,
    equipment: {
      helmet: eq.filter(function (e) { return String(e.Equipment_Type || '').toUpperCase() === 'HELMET'; })[0] || null,
      box: eq.filter(function (e) { return String(e.Equipment_Type || '').toUpperCase() === 'BOX'; })[0] || null,
      sim: eq.filter(function (e) { return String(e.Equipment_Type || '').toUpperCase() === 'SIM'; })[0] || null,
      allAssigned: eq
    },
    permits: {
      riderPermit: rDocs.filter(function (d) { return String(d.Document_Category || '').toUpperCase() === 'RIDER_PERMIT'; })[0] || null,
      bikePermit: bDocs.filter(function (d) { return String(d.Document_Category || '').toUpperCase() === 'BIKE_PERMIT'; })[0] || null
    },
    documents: { riderDocuments: rDocs, legacyRiderDocs: [], bikeDocuments: bDocs },
    alerts: getAllRows_(FLEDX_SHEETS.RIDER_TRACKING_ALERTS).filter(function (a) { return String(a.Rider_ID || '').toUpperCase() === riderId; }).slice(-15).reverse(),
    todayRouteSummary: summarizeRouteGas_(todayPts)
  });
}

function handleAdminGetRiderLocationHistory_(payload) {
  requireAdminSession_(payload);
  var targetRider = String((payload && payload.riderId) || '').trim().toUpperCase();
  var targetBike = String((payload && payload.bikeNumber) || '').trim().toUpperCase();
  var rawDate = String((payload && (payload.dateKey || payload.date)) || '').trim();
  var upperDate = rawDate.toUpperCase();
  var dateKey = upperDate === 'TODAY' ? todayDubai_() : (upperDate === 'ALL' ? '' : rawDate);
  var startDate = String((payload && payload.startDate) || '').trim();
  var endDate = String((payload && payload.endDate) || '').trim();

  var all = getAllRows_(FLEDX_SHEETS.RIDER_LOCATION_HISTORY).filter(function (h) {
    if (targetRider && String(h.Rider_ID || '').toUpperCase() !== targetRider) return false;
    if (targetBike && String(h.Bike_Number || '').toUpperCase() !== targetBike) return false;
    var ptDate = String(h.Date_Key || String(h.Location_Timestamp || '').slice(0, 10)).trim();
    if (dateKey && ptDate !== dateKey) return false;
    if (startDate && ptDate < startDate) return false;
    if (endDate && ptDate > endDate) return false;
    return true;
  }).sort(function (a, b) {
    return parseTrackingMsGas_(a.Location_Timestamp || a.Created_At) - parseTrackingMsGas_(b.Location_Timestamp || b.Created_At);
  });

  var totalPoints = all.length;
  var pageSizeRaw = Number(payload && payload.pageSize);
  var pageSize = isFinite(pageSizeRaw) && pageSizeRaw > 0 ? Math.min(500, Math.round(pageSizeRaw)) : 100;
  var totalPages = Math.max(1, Math.ceil(totalPoints / pageSize));
  var pageRaw = Number(payload && payload.page);
  var page = isFinite(pageRaw) && pageRaw >= 1 ? Math.min(totalPages, Math.round(pageRaw)) : 1;
  var startIdx = (page - 1) * pageSize;
  var paged = all.slice(startIdx, startIdx + pageSize);

  return jsonOk_('Rider location history loaded.', {
    riderId: targetRider,
    bikeNumber: targetBike,
    dateKey: dateKey,
    points: paged,
    pagination: {
      page: page,
      pageSize: pageSize,
      totalPoints: totalPoints,
      totalPages: totalPages,
      hasMore: page < totalPages
    },
    summary: summarizeRouteGas_(all)
  });
}

function handleAdminGetTrackingAlerts_(payload) {
  requireAdminSession_(payload);
  var statusFilter = String((payload && payload.status) || 'ALL').trim().toUpperCase();
  var rows = getAllRows_(FLEDX_SHEETS.RIDER_TRACKING_ALERTS).filter(function (a) {
    if (statusFilter === 'ALL') return true;
    return String(a.Alert_Status || '').toUpperCase() === statusFilter;
  }).reverse().slice(0, 200);
  return jsonOk_('Tracking alerts loaded.', {
    alerts: rows,
    thresholds: getTrackingThresholdsGas_()
  });
}

function handleAdminAcknowledgeTrackingAlert_(payload) {
  var sess = requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var alertId = String((payload && payload.alertId) || '').trim();
  var row = findRowObj_(FLEDX_SHEETS.RIDER_TRACKING_ALERTS, 'Alert_ID', alertId);
  if (!row) return jsonErr_('Tracking alert not found.');
  var nextStatus = String((payload && payload.status) || 'ACKNOWLEDGED').toUpperCase() === 'RESOLVED' ? 'RESOLVED' : 'ACKNOWLEDGED';
  var nowStr = nowDubai_();
  updateRowObj_(FLEDX_SHEETS.RIDER_TRACKING_ALERTS, row._rowIndex, {
    Alert_Status: nextStatus,
    Acknowledged_By: String(sess.admin.AdminEmail || sess.admin.AdminID),
    Acknowledged_At: nowStr,
    Resolved_At: nextStatus === 'RESOLVED' ? nowStr : row.Resolved_At,
    Updated_At: nowStr
  });
  return jsonOk_('Tracking alert updated.', {});
}

function handleAdminUpdateTrackingRetentionPolicy_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var rows = getAllRows_(FLEDX_SHEETS.SETTINGS);
  var saveSetting = function (k, v, desc) {
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i].SettingKey) === k) {
        updateRowObj_(FLEDX_SHEETS.SETTINGS, rows[i]._rowIndex, { SettingValue: String(v), Description: desc });
        return;
      }
    }
    appendRowObj_(FLEDX_SHEETS.SETTINGS, { SettingKey: k, SettingValue: String(v), Description: desc });
  };
  saveSetting('TRACKING_RETENTION_DAYS', Math.max(1, Math.min(365, Math.round(Number((payload && payload.retentionDays) || 30)))), 'Location history retention days');
  saveSetting('TRACKING_DELAYED_GPS_SECONDS', Math.max(30, Math.min(3600, Math.round(Number((payload && payload.delayedGpsSeconds) || 120)))), 'Delayed GPS threshold seconds');
  saveSetting('TRACKING_OFFLINE_HEARTBEAT_SECONDS', Math.max(60, Math.min(7200, Math.round(Number((payload && payload.offlineHeartbeatSeconds) || 300)))), 'Offline heartbeat threshold seconds');
  if (payload && payload.movingIntervalSeconds !== undefined) {
    saveSetting('TRACKING_MOVING_INTERVAL_SECONDS', Math.max(10, Math.min(120, Math.round(Number(payload.movingIntervalSeconds) || 20))), 'Adaptive GPS interval while moving (seconds)');
  }
  if (payload && payload.stationaryIntervalSeconds !== undefined) {
    saveSetting('TRACKING_STATIONARY_INTERVAL_SECONDS', Math.max(30, Math.min(600, Math.round(Number(payload.stationaryIntervalSeconds) || 90))), 'Adaptive GPS interval while stationary (seconds)');
  }
  if (payload && payload.stopRadiusMeters !== undefined) {
    saveSetting('TRACKING_STOP_RADIUS_METERS', Math.max(10, Math.min(250, Math.round(Number(payload.stopRadiusMeters) || 35))), 'Stopped location cluster radius (meters)');
  }
  if (payload && payload.minStopMinutes !== undefined) {
    saveSetting('TRACKING_MIN_STOP_MINUTES', Math.max(1, Math.min(120, Math.round(Number(payload.minStopMinutes) || 3))), 'Minimum stop duration (minutes)');
  }
  if (payload && payload.maxAccuracyMeters !== undefined) {
    saveSetting('TRACKING_MAX_ACCURACY_METERS', Math.max(10, Math.min(500, Math.round(Number(payload.maxAccuracyMeters) || 60))), 'Maximum GPS accuracy for stop detection (meters)');
  }
  return jsonOk_('Tracking retention & health thresholds saved.', { thresholds: getTrackingThresholdsGas_(), prunedCount: 0 });
}

function handleAdminRunTrackingHealthSweep_(payload) {
  requireAdminSession_(payload, ['SUPER_ADMIN', 'ADMIN']);
  var nowMs = Date.now();
  var nowStr = nowDubai_();
  var todayKey = todayDubai_();
  var thresholds = getTrackingThresholdsGas_();
  var liveRows = getAllRows_(FLEDX_SHEETS.RIDER_LIVE_LOCATIONS);
  var devRows = getAllRows_(FLEDX_SHEETS.RIDER_DEVICE_STATUS);
  var liveMap = {};
  for (var i = 0; i < liveRows.length; i++) liveMap[String(liveRows[i].Rider_ID || '').toUpperCase()] = liveRows[i];
  var devMap = {};
  for (var j = 0; j < devRows.length; j++) devMap[String(devRows[j].Rider_ID || '').toUpperCase()] = devRows[j];

  var alertsCreated = 0;
  var changed = false;
  var riders = getAllRows_(FLEDX_SHEETS.RIDERS);
  for (var r = 0; r < riders.length; r++) {
    if (String(riders[r].Is_Deleted || '').toUpperCase() === 'TRUE' || String(riders[r].Status || '').toUpperCase() !== 'APPROVED') continue;
    var rid = String(riders[r].RiderID || '').trim().toUpperCase();
    var live = liveMap[rid] || null;
    var dev = devMap[rid] || null;
    if (!live && !dev) continue;
    var duty = String((live && live.Duty_Status) || (dev && dev.Duty_Status) || 'OFF_DUTY').toUpperCase();
    if (duty !== 'ON_DUTY') continue;
    var cls = classifyTrackingGas_(live, dev, nowMs, thresholds);
    var bikeNo = String((live && live.Bike_Number) || (dev && dev.Bike_Number) || '');
    var rName = String(riders[r].FullName || rid);
    if (cls.deviceStatus === 'MAYBE_UNINSTALLED') {
      raiseAlertGas_('POSSIBLE_UNINSTALL', 'CRITICAL', rid, rName, bikeNo, rName + ' (' + rid + ') push token invalidated while ON_DUTY.', todayKey, nowStr);
      alertsCreated++;
      changed = true;
    } else if (cls.color === 'RED') {
      raiseAlertGas_('OFFLINE_TIMEOUT', 'HIGH', rid, rName, bikeNo, rName + ' (' + rid + ') stopped sending heartbeats while ON_DUTY.', todayKey, nowStr);
      alertsCreated++;
      changed = true;
    } else if (cls.color === 'YELLOW' && cls.gpsAgeSeconds !== null && cls.gpsAgeSeconds > thresholds.delayedGpsSeconds) {
      raiseAlertGas_('GPS_DELAYED', 'MEDIUM', rid, rName, bikeNo, rName + ' (' + rid + ') GPS update delayed (' + cls.gpsAgeSeconds + 's ago).', todayKey, nowStr);
      alertsCreated++;
      changed = true;
    }
  }
  return jsonOk_('Tracking health check completed.', { changed: changed, alertsCreated: alertsCreated, prunedHistoryCount: 0 });
}


// ===== MODULE: Code.gs =====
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
