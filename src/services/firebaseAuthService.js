import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

let cachedPublicKeys = null;
let keysExpiryTime = 0;

async function getFirebasePublicKeys() {
  const now = Date.now();
  if (cachedPublicKeys && now < keysExpiryTime) {
    return cachedPublicKeys;
  }

  const response = await fetch('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com');
  if (!response.ok) {
    throw new Error('Failed to fetch Firebase public keys');
  }

  // Parse cache-control headers to find expiry time if possible, or default to 1 hour
  const cacheControl = response.headers.get('cache-control');
  let maxAge = 3600; // default 1 hour in seconds
  if (cacheControl) {
    const match = cacheControl.match(/max-age=(\d+)/);
    if (match) {
      maxAge = parseInt(match[1], 10);
    }
  }

  const keys = await response.json();
  cachedPublicKeys = keys;
  keysExpiryTime = now + (maxAge * 1000);
  return keys;
}

export async function verifyFirebaseIdToken(token) {
  const decodedToken = jwt.decode(token, { complete: true });
  if (!decodedToken || !decodedToken.header || !decodedToken.header.kid) {
    throw new Error('Invalid token format or missing key ID (kid)');
  }

  const kid = decodedToken.header.kid;
  const alg = decodedToken.header.alg;

  if (alg !== 'RS256') {
    throw new Error(`Invalid signing algorithm: ${alg}. Expected RS256.`);
  }

  const publicKeys = await getFirebasePublicKeys();
  const certificate = publicKeys[kid];

  if (!certificate) {
    throw new Error(`Public key not found for kid: ${kid}`);
  }

  // Aud and iss must match the Firebase project
  const projectId = process.env.VITE_FIREBASE_PROJECT_ID || 'duckemail';

  const verified = jwt.verify(token, certificate, {
    algorithms: ['RS256'],
    audience: projectId,
    issuer: `https://securetoken.google.com/${projectId}`,
  });

  return verified;
}
