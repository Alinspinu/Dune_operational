/**
 * PM2 — Dune Operațional
 *
 *   pm2 start ecosystem.config.cjs --env production
 *
 * Pe VM, nginx face proxy spre 127.0.0.1:4177.
 * Cheia FlowManager nu se pune în git. Completează FLOWMANAGER_API_KEY pe server.
 */
module.exports = {
  apps: [
    {
      name: 'dune-operational',
      script: 'src/server.mjs',
      cwd: __dirname,
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      max_restarts: 15,
      min_uptime: '5s',
      max_memory_restart: '200M',
      watch: false,
      merge_logs: true,
      time: true,
      env: {
        NODE_ENV: 'development',
        PORT: 4177,
        BIND_HOST: '127.0.0.1',
        FLOWMANAGER_URL: 'https://flowmanager.ro/api',
        FLOWMANAGER_POINT_ID: '690c818c21500095430c6144',
        DUNE_OWNER_IDS: '690e3c896886c9c8131f5f31,690e3cbd6886c9c8131f5f36',
        FLOWMANAGER_API_KEY: '',
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 4177,
        BIND_HOST: '127.0.0.1',
        FLOWMANAGER_URL: 'https://flowmanager.ro/api',
        FLOWMANAGER_POINT_ID: '690c818c21500095430c6144',
        DUNE_OWNER_IDS: '690e3c896886c9c8131f5f31,690e3cbd6886c9c8131f5f36',
        FLOWMANAGER_API_KEY: '',
      },
    },
  ],
};
