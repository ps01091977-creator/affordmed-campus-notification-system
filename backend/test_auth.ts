import { env, validateEnv } from './src/config/env';

async function testAuth() {
  validateEnv();
  
  // Try sending exactly what's in env
  const payload1 = {
    clientID: env.clientId,
    clientSecret: env.clientSecret,
    email: env.email,
    name: env.name,
    rollNo: env.rollNo,
    accessCode: env.accessCode
  };

  console.log("Payload 1:");
  console.log(payload1);

  const response = await fetch('http://4.224.186.213/evaluation-service/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload1)
  });

  console.log("Status:", response.status);
  const text = await response.text();
  console.log("Response text:", text);
}

testAuth();
