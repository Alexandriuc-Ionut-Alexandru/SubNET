// Lab8: procesele Node din productie, pornite si supravegheate de PM2 (repornire automata la eroare).
//   pm2 start ecosystem.config.cjs   -> porneste ambele aplicatii
//   pm2 status / pm2 logs            -> stare si loguri
// Setarile bazei de date se citesc din fisierul .env aflat langa acest fisier.
module.exports = {
  apps: [
    {
      name: 'subnet-mvc',                    // servit de IIS ca proiect-mvc-demo.com
      script: 'dist/WebApp/server.js',
      cwd: __dirname,
      env: { NODE_ENV: 'production', WEB_PORT: process.env.WEB_PORT || 3000 },
    },
    {
      name: 'subnet-api',                    // servit de IIS ca proiect-api-demo.com
      script: 'dist/WebApi/server.js',
      cwd: __dirname,
      env: {
        NODE_ENV: 'production',
        API_PORT: process.env.API_PORT || 5000,
        CORS_ORIGINS: process.env.CORS_ORIGINS || 'http://proiect-mvc-demo.com',
      },
    },
  ],
};
