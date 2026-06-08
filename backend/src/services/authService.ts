import { env } from '../config/env';

let currentToken: string | null = null;
let tokenExpiryTime: number | null = null;

export async function getAccessToken(): Promise<string> {
  // If we have a valid token that doesn't expire in the next 1 minute, use it
  if (currentToken && tokenExpiryTime && Date.now() < tokenExpiryTime - 60000) {
    return currentToken;
  }

  try {
    const response = await fetch('http://4.224.186.213/evaluation-service/auth', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        clientID: env.clientId,
        clientSecret: env.clientSecret,
        email: env.email,
        name: env.name,
        rollNo: env.rollNo,
        accessCode: env.accessCode
      })
    });

    if (!response.ok) {
      throw new Error(`Authentication failed with status: ${response.status}`);
    }

    const data = await response.json();
    
    // AffordMed API provides the token in data.access_token or similar. 
    // Assuming a standard OAuth-like response containing access_token.
    currentToken = data.access_token || data.token;
    
    if (!currentToken) {
        throw new Error('Token not found in auth response payload.');
    }

    // Default expiry 1 hour if not provided
    const expiresInSeconds = data.expires_in || 3600;
    tokenExpiryTime = Date.now() + (expiresInSeconds * 1000);

    return currentToken;
  } catch (error) {
    console.error('Auth Service Error:', error);
    throw error;
  }
}
