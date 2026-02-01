const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./utils/dbconnection');

const userroutes = require('./routes/userroutes');
const reciperoutes = require('./routes/reciperoutes');
const favroutes = require('./routes/favroutes');
const adminroutes = require('./routes/adminroutes');

const app = express();

function protectPage(req, res, next) {
  res.set({
    "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
    "Pragma": "no-cache",
    "Expires": "0",
    "Surrogate-Control": "no-store"
  });
  next();
}

app.use(express.json());
app.use(cors());
app.use(protectPage);

app.use('/api/admin', adminroutes);
app.use('/user', userroutes);
app.use('/recipe', reciperoutes);
app.use('/fav', favroutes);

app.use(express.static(path.join(__dirname, 'views')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'signup.html'));
});

db.sync()
  .then(() => {
    app.listen(3000, () => {
      console.log('✅ Server running on port 3000');
    });
  })
  .catch(err => {
    console.log('❌ Database sync failed:', err);
  });
