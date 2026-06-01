require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const User = require('./models/User');
const jwt = require('jsonwebtoken');
const protectRoute = require('./middleware/auth');
const weatherRoutes = require('./routes/weather.routes');


const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET;

connectDB();
app.use(express.json());

// Welcome
app.get('/', (req, res) => {
    res.status(200).json({ message: "Welcome to DecodeLabs Backend API with Secure Auth!" });
});
// Weather Routes
app.use('/api/weather', weatherRoutes);

//AUTH ROUTES

app.post('/api/auth/register', async (req, res) => {
    try {
        const { email, password, age, is_active } = req.body;

        // Input Validation
        if (!email || !password || age === undefined) {
            return res.status(400).json({ success: false, message: 'Please provide email, password, and age' });
        }
        if (typeof age !== 'number' || age < 0) {
            return res.status(400).json({ success: false, message: 'Age must be a positive number' });
        }
        if (password.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
        }

        const exists = await User.findOne({ email });
        if (exists) {
            return res.status(409).json({ message: 'Email already exists' });
        }

        const user = await User.create({ email, password, age, is_active });

        const userResponse = user.toObject();
        delete userResponse.password;

        res.status(201).json({ success: true, data: userResponse });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});
// 2.Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide email and password' });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const token = jwt.sign(
            { userId: user._id, email: user.email },
            JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.status(200).json({
            success: true,
            message: 'Login successful',
            token: `Bearer ${token}`
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


let products = [
    { id: 1, name: "Laptop", price: 1200 },
    { id: 2, name: "Smartphone", price: 800 },
    { id: 3, name: "Headphones", price: 150 }
];


app.get('/products', protectRoute, (req, res) => {
    res.status(200).json({ success: true, data: products, requestedBy: req.user.email });
});

app.post('/products', protectRoute, (req, res) => {
    const { name, price } = req.body;
    if (!name || !price) {
        return res.status(400).json({ success: false, message: "Please provide both name and price." });
    }
    const newProduct = { id: products.length + 1, name, price };
    products.push(newProduct);
    res.status(201).json({ success: true, data: newProduct });
});


app.get('/api/users', protectRoute, async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/users/:id', protectRoute, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const { email, password, age, is_active } = req.body;

        if (email) user.email = email;
        if (age) user.age = age;
        if (is_active !== undefined) user.is_active = is_active;
        if (password) user.password = password

        const updated = await user.save({ runValidators: true });

        const userResponse = updated.toObject();
        delete userResponse.password;

        res.status(200).json({ success: true, data: userResponse });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});
app.delete('/api/users/:id', protectRoute, async (req, res) => {
    try {
        const deleted = await User.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: 'User not found' });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});