const functions = require('firebase-functions');
const admin = require('firebase-admin');

admin.initializeApp();

// Email sending functionality removed. Keep a no-op Cloud Function to avoid breaking deployments
exports.sendEmployeeIdOnCreate = functions.firestore
  .document('users/{userId}')
  .onCreate(async (snap, context) => {
    // Email sending removed — do nothing when a user document is created.
    console.log('sendEmployeeIdOnCreate: email sending disabled.');
    return null;
  });
