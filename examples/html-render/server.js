const express = require('express');
const app = express();

app.set('view engine', 'ejs');
app.set('views', __dirname + '/views');

const users = [
  { name: 'Jane Doe', age: 28, location: 'New York' },
  { name: 'John Smith', age: 35, location: 'San Francisco' }
];

app.get('/', (req, res) => {
    res.redirect('/profiles')
})
// Define the /profiles route
// Create a users array with two user objects
// Render the 'profiles' template and pass the users to it
app.get('/profiles', (req, res) => {
    res.render('profiles', { users })
})

app.listen(3000, () => console.log('Server running on port 3000'));