// Firebase web app config (Firebase console → Project settings → Your apps → Web app → Config).
// These values are public by design: they identify the project; access is locked down by
// Firestore security rules (see firestore.rules). Leave apiKey empty to run without sign-in.
// authDomain is the hosting domain (not firebaseapp.com) so sign-in redirects stay on the same site;
// phones block the cross-site version. vice-dex.web.app/__/auth/handler is in the OAuth client's redirect URIs.
export const firebaseConfig = {
  apiKey: 'AIzaSyDjpexz2hvI_DMj1raaaW-cQ_dzwcXG2AA',
  authDomain: 'vice-dex.web.app',
  projectId: 'vice-dex',
  storageBucket: 'vice-dex.firebasestorage.app',
  messagingSenderId: '426700771556',
  appId: '1:426700771556:web:06776238d81a9150fcdcf1',
  // Google Analytics (visitor counts). Empty = no tracking.
  measurementId: 'G-ZMMBRDBW2S',
};
