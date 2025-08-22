import 'dotenv/config';
import app from './app';
import { testConnection } from './db';

const PORT = process.env.PORT || 5000;

// Test database connection before starting server
testConnection()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((error: Error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });
