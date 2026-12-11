import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { Response } from 'express';

// Echivalentul `return View(model)` din ASP.NET MVC: randeaza pe server
// componenta React a view-ului si trimite HTML-ul complet.
export function renderView(res: Response, view: ReactElement, status = 200): void {
  res.status(status).type('html').send('<!DOCTYPE html>' + renderToStaticMarkup(view));
}
