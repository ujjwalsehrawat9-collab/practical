const express = require('express');
const mongoose = require('mongoose');
const shortid = require('shortid');
const Url = require('./models/Url');

const app = express();


app.use(express.json());
app.use(express.urlencoded({ extended: true }));


const DB_URI = 'mongodb://localhost:27017/urlshortner';

mongoose.connect(DB_URI)
  .then(() => console.log('Connected to MongoDB...'))
  .catch(err => console.error('Could not connect to MongoDB:', err));


app.post('/api/shorten', async (req, res) => {
  const { originalUrl } = req.body;
  const baseUrl = 'http://localhost:5000';

 
  if (!isValidUrl(originalUrl)) {
    return res.status(401).json('Invalid Original URL');
  }

 
  const urlCode = shortid.generate();

  try {
   
    let url = await Url.findOne({ originalUrl });

    if (url) {
      res.json(url);
    } else {
      
      const shortUrl = `${baseUrl}/${urlCode}`;

      url = new Url({
        originalUrl,
        shortUrl,
        urlCode,
        date: new Date()
      });

      await url.save();
      res.json(url);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json('Server error');
  }
});


app.get('/:code', async (req, res) => {
  try {
    const url = await Url.findOne({ urlCode: req.params.code });

    if (url) {
      return res.redirect(url.originalUrl);
    } else {
      return res.status(404).json('No URL found');
    }
  } catch (err) {
    console.error(err);
    res.status(500).json('Server error');
  }
});


function isValidUrl(string) {
  try {
    new URL(string);
    return true;
  } catch (err) {
    return false;
  }
}

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});