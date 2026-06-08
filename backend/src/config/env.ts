import dotenv from 'dotenv';
dotenv.config();

const requiredEnvs = [
  'CLIENT_ID',
  'CLIENT_SECRET',
  'ACCESS_CODE',
  'EMAIL',
  'NAME',
  'ROLL_NO'
];

export function validateEnv() {
  const missing = requiredEnvs.filter(env => !process.env[env]);
  if (missing.length > 0) {
    console.error(`FATAL ERROR: Missing required environment variables: ${missing.join(', ')}`);
    process.exit(1);
  }
}

export const env = {
  clientId: process.env.CLIENT_ID as string,
  clientSecret: process.env.CLIENT_SECRET as string,
  accessCode: process.env.ACCESS_CODE as string,
  email: process.env.EMAIL as string,
  name: process.env.NAME as string,
  rollNo: process.env.ROLL_NO as string,
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/afford_medical_db'
};
