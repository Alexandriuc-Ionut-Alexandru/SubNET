import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { DnsCodeFirstContext, connectionSettings } from '../Repository_CodeFirst/DnsCodeFirstContext';
import { ZonesAccessor } from '../NivelAccessDate/ZonesAccessor';
import { ZonesController } from './controllers/ZonesController';
import { RecordsAccessor } from '../NivelAccessDate/RecordsAccessor';
import { RecordsController } from './controllers/RecordsController';
import { renderView } from './views/render';
import { NotFound } from './views/Shared/NotFound';
import { ErrorPage } from './views/Shared/Error';

// Lab5: aplicatia web MVC SubNET (Express + view-uri React randate pe server).
// Conexiunea la baza de date vine din .env (echivalentul <connectionStrings> din web.config),
// prin DnsCodeFirstContext din Repository_CodeFirst.
const PORT = Number(process.env.WEB_PORT || 3000);

async function main(): Promise<void> {
  const ctx = new DnsCodeFirstContext();
  await ctx.initialize();

  const app = express();
  app.use(express.urlencoded({ extended: false }));
  app.use(express.static(path.join(__dirname, 'public')));

  // Lab8: front-end-ul React (build-ul din dist/frontend), servit la /app
  const frontendDir = [path.join(__dirname, '..', 'frontend'), path.join(__dirname, '..', '..', 'dist', 'frontend')]
    .find((dir) => fs.existsSync(path.join(dir, 'index.html')));
  if (frontendDir) app.use('/app', express.static(frontendDir));
  else app.get('/app', (_req, res) => { res.status(503).type('text').send('Front-end-ul nu este construit. Ruleaza: npm run build'); });

  app.get('/', (_req, res) => res.redirect('/Zones'));
  app.use('/Zones', new ZonesController(new ZonesAccessor(ctx)).router);
  app.use('/Records', new RecordsController(new RecordsAccessor(ctx)).router);   // Lab6

  app.use((_req, res) => renderView(res, <NotFound />, 404));
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    renderView(res, <ErrorPage />, 500);
  });

  // In Express 5 callback-ul primeste si eroarea de pornire (ex. EADDRINUSE - portul este ocupat)
  const server = app.listen(PORT, (err?: Error) => {
    if (err) {
      console.error(`Serverul nu a putut porni pe portul ${PORT}: ${err.message}`);
      void ctx.destroy().then(() => process.exit(1));
      return;
    }
    console.log(`SubNET MVC ruleaza pe http://localhost:${PORT}  (baza: ${connectionSettings.database})`);
  });

  const shutdown = () => server.close(() => void ctx.destroy().then(() => process.exit(0)));
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => { console.error(err); process.exit(1); });
