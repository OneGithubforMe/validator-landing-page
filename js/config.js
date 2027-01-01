/**
 * Site configuration — edit values here, not in every HTML file.
 */
const SITE_CONFIG = {
  siteName: 'Visualizer',
  companyName: 'Redastic',
  siteUrl: 'https://redastic.com',
  tagline: 'See yourself in your future.',

  playStoreUrl: 'https://play.google.com/store/apps/details?id=com.visualizer.app',
  applicationId: 'com.visualizer.app',

  // Footer year: the visitor's current year, so it never goes stale in January.
  copyrightYear: new Date().getFullYear(),

  // Public contact for privacy questions and email account-deletion requests.
  privacyEmail: 'redastics@gmail.com',
  deletionEmailSubject: 'Visualizer account deletion request',
  deletionEmailBody:
    'Google Sign-In email:\n\nPlease permanently delete my Visualizer account and associated data.',

  ctaText: 'Get it on Google Play',
};
