import express, { type NextFunction, type Request, type Response } from 'express';
import { DnsCodeFirstContext, connectionSettings } from '../Repository_CodeFirst/DnsCodeFirstContext';
import { ZonesAccessor } from '../NivelAccessDate/ZonesAccessor';
import { ZonesController } from './controllers/ZonesController';

// Lab7: proiectul Web API al SubNET (echivalentul proiectului "ASP.NET Web API").
// Foloseste NivelAccessDate (ZonesAccessor) si LibrarieModele (entitatile), ca aplicatia MVC.
// Conexiunea la baza vine din .env (echivalentul <connectionStrings> din web.config),
// prin DnsCodeFirstContext.
const PORT = Number(process.env.API_PORT || 5000);

async function main(): Promise<void> {
  const ctx = new DnsCodeFirstContext();
  await ctx.initialize();

  const app = express();
  app.use(express.json());

  app.get('/api', (_req, res) => {
    res.json({
      name: 'SubNET API',
      endpoints: ['GET /api/zones', 'GET /api/zones/:id', 'POST /api/zones', 'PUT /api/zones/:id'],
    });
  });
  app.use('/api/zones', new ZonesController(new ZonesAccessor(ctx)).router);

  app.use((req, res) => {
    res.status(404).json({ status: 404, title: 'Ruta negasita', detail: `${req.method} ${req.path} nu exista.` });
  });
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    // JSON invalid in Body (ex. virgula lipsa) -> 400, nu 500
    if ((err as { type?: string })?.type === 'entity.parse.failed') {
      res.status(400).json({ status: 400, title: 'JSON invalid', detail: 'Body-ul cererii nu este JSON valid.' });
      return;
    }
    console.error(err);
    res.status(500).json({ status: 500, title: 'Eroare interna' });
  });

  const server = app.listen(PORT, (err?: Error) => {
    if (err) {
      console.error(`API-ul nu a putut porni pe portul ${PORT}: ${err.message}`);
      void ctx.destroy().then(() => process.exit(1));
      return;
    }
    console.log(`SubNET API ruleaza pe http://localhost:${PORT}/api  (baza: ${connectionSettings.database})`);
  });

  const shutdown = () => server.close(() => void ctx.destroy().then(() => process.exit(0)));
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => { console.error(err); process.exit(1); });
