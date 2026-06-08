const API_BASE = 'http://localhost:5000/api';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'fatal';
export type LogPackageFrontend = 'api' | 'component' | 'hook' | 'page' | 'state' | 'style' | 'auth' | 'config' | 'middleware' | 'utils';

export async function logFrontendEvent(level: LogLevel, pkg: LogPackageFrontend, message: string) {
  try {
    await fetch(`${API_BASE}/logs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        level,
        package: pkg,
        message
      })
    });
  } catch (error) {
    console.error('Failed to relay frontend log', error);
  }
}
