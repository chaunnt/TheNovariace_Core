require('dotenv').config();

const express = require('express');
const app = express();
const PORT = process.env.PORT || 5001;

// Middleware example
app.use(express.json());

const route = require('./config/route');
app.use(route);

// Start server
app.listen(PORT, () => {
  console.info(`Server ${process.env.PROJECT_NAME} is start running on port ${PORT}`);
});

if (process.env.ENABLE_AUTO_RESTART === 'true') {
  console.info('Auto restart is enabled. The server will restart every 3 hours.');
  setTimeout(() => {
    console.info('Restarting server for auto-restart feature.');
    process.exit(0);
    //process will be restarted by external process manager like PM2 or Docker
  }, 3 * 60 * 60 * 1000);
}
