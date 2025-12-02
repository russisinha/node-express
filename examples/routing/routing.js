const express = require('express');
const app = express();
app.use(express.json());

const users = [];

app.get('/fullname', (req, res) => {
    const firstName = req.query.first || 'John';
    const lastName = req.query.last || 'Doe';
    res.send(`Full name: ${firstName} ${lastName}`);
});

app.post('/user', (req, res) => {
    const userData = req.body;
    users.push(userData);
    res.json({ message: `User ${userData.name} added successfully!` });
});

app.put('/user', (req, res) => {
    const { id, name, email } = req.body;
    const userIndex = users.findIndex(user => user.id === id);

    if (userIndex !== -1) {
        users[userIndex] = { id, name, email };
        res.json({ message: 'User updated successfully', updatedUser: users[userIndex] });
    } else {
        res.status(404).json({ message: 'User not found' });
    }  
});

app.delete('/users', (req, res) => {
    const { id } = req.body;
    const userIndex = users.findIndex(user => user.id === parseInt(id));

    if (userIndex !== -1) {
        users.splice(userIndex, 1);
        res.json({ message: `User ${id} deleted successfully` });
    } else {
        res.status(404).json({ message: 'User not found' });
    }
});

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});
