// PM2 ecosystem config — equivalent of NSSM on Windows
// Manages the Next.js process and restarts it if it crashes or the server reboots.
module.exports = {
  apps: [
    {
      name: 'bazarica',
      script: 'node_modules/.bin/next',
      args: 'start -p 3000',
      cwd: '/var/www/bazarica',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
    },
  ],
};
