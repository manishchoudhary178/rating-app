import express from 'express';

const app = express();

app.use(express.json());

// Test basic route
app.get('/api/test', (req, res) => {
  res.json({ message: 'Basic test works!' });
});

app.listen(5000, () => {
  console.log('Test server running on port 5000');
});
