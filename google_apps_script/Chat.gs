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
