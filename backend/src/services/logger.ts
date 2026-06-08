import { getAccessToken } from './authService';

export type LogStack = 'backend' | 'frontend';
export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'fatal';
export type LogPackageBackend = 'cache' | 'controller' | 'cron_job' | 'db' | 'domain' | 'handler' | 'repository' | 'route' | 'service' | 'auth' | 'config' | 'middleware' | 'utils';
export type LogPackageFrontend = 'api' | 'component' | 'hook' | 'page' | 'state' | 'style' | 'auth' | 'config' | 'middleware' | 'utils';

export type LogPackage = LogPackageBackend | LogPackageFrontend | string;

export async function Log(stack: LogStack, level: LogLevel, pkg: LogPackage, message: string) {
  try {
    const token = await getAccessToken();

    const response = await fetch('http://4.224.186.213/evaluation-service/logs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        stack: stack,
        level: level,
        package: pkg,
        message: message
      })
    });

    if (!response.ok) {
      console.error(`Failed to push log to AffordMed: ${response.status} ${response.statusText}`);
    }
  } catch (error) {
    // Fallback to console in case auth or network fails so we don't completely lose visibility
    console.error(`[FALLBACK LOG] [${stack}] [${level}] [${pkg}]: ${message}`);
  }
}
