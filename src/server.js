'use strict';

const config = require('./config');
const { createApp } = require('./app');

const app = createApp({
  admin: { name: 'Admin', email: 'admin@example.com', password: 'admin-password' },
});

app.listen(config.port, () => {
  console.log(`Task API listening on http://localhost:${config.port}`);
});
