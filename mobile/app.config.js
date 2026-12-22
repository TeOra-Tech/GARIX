// Extends app.json. Android push needs Firebase's google-services.json, which is kept
// outside the repo: EAS builds receive it as the secret file variable GOOGLE_SERVICES_JSON
// (production environment). Without it the app still builds, just without Android push.
module.exports = ({ config }) => {
  const googleServicesFile = process.env.GOOGLE_SERVICES_JSON;
  if (!googleServicesFile) return config;
  return { ...config, android: { ...config.android, googleServicesFile } };
};
