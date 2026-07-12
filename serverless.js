import { getRouter } from '@stremio-addon/compat';
import { landingTemplate } from '@stremio-addon/compat/landing-template';
import addonInterface from './addon.js';

const router = getRouter(addonInterface);

router.get('/', (_, res) => {
  const landingHTML = landingTemplate(addonInterface.manifest);
  res.setHeader('content-type', 'text/html');
  res.end(landingHTML);
});

export default (req, res) => {
  router(req, res, () => {
    res.statusCode = 404;
    res.end();
  });
};
