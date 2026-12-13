# Silkglass sharing

The official editor on GitHub Pages works without a publishing account. Selecting a photo or opening the share review does not upload a file. Upload & create link sends an encrypted copy to a dedicated Cloudflare Worker and D1 database. The browser places the viewing key in the link fragment. Sharing that link shares the key. The social preview is generic.

Links expire seven days after creation. The service stops serving expired records immediately and schedules hourly cleanup. A separate deletion control stays in the creator's browser storage. Choose **My links** in Stories to stop access early. Removing a link does not erase copies that recipients already downloaded. The service is for material you are comfortable sharing with anyone who receives the link.

The pilot allows 30 new links per UTC day across the service, up to three per minute per IP at a location. The 1.8 MB limit applies to the encrypted upload. Local editing and downloads do not consume slots. The live audit checks the health endpoint without publishing anything.

To operate a separate deployment, create your own D1 database, put its ID and your own worker name in a separate Wrangler configuration, and apply `schema.sql`. Set the viewer origin and paths in the worker, Stories, and site editor to your own deployment. Rebuild the client. The demo images are AI-generated. No personal photographs are bundled.
