const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const multer = require('multer');
const path = require('path');
const qrcode = require('qrcode');

const app = express();
const port = 3000;

// In-memory users for testing (since MongoDB not available)
const users = [
    { _id: 'admin1', name: 'Admin User', username: 'admin', password: 'admin123', role: 'admin' },
    { _id: 'faculty1', name: 'Faculty User', username: 'faculty', password: 'faculty123', role: 'faculty', stream: 'bca-general' },
    { _id: 'student1', name: 'Student User', username: 'student', password: 'student123', role: 'student', stream: 'bca-general' }
];

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/college_website', {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => {
    console.log('Connected to MongoDB');
}).catch(err => {
    console.error('Error connecting to MongoDB:', err);
});

// User schema
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'student', 'faculty'], required: true },
    stream: { type: String, enum: ['bca-general', 'bca-ai-ml', 'bca-cyber-security'] },
    verified: { type: Boolean, default: false },
    age: { type: Number },
    address: { type: String },
    status: { type: String },
    phone: { type: String },
    otp: { type: String },
    otp_expires: { type: Date },
    created_at: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Premium subscription schema
const premiumSubscriptionSchema = new mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    subscription_start: { type: Date, required: true },
    subscription_end: { type: Date, required: true },
    is_active: { type: Boolean, default: true },
    bot_points: { type: Number, default: 10000 },
    last_usage_date: Date,
    created_at: { type: Date, default: Date.now }
});

const PremiumSubscription = mongoose.model('PremiumSubscription', premiumSubscriptionSchema);

// Material schema for faculty uploads
const materialSchema = new mongoose.Schema({
    faculty_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    stream: { type: String, enum: ['bca-general', 'bca-ai-ml', 'bca-cyber-security'], required: true },
    subject: { type: String, required: true },
    chapter: { type: String, required: true },
    title: { type: String, required: true },
    file_path: String,
    youtube_link: String,
    reference_book: String,
    uploaded_at: { type: Date, default: Date.now }
});

const Material = mongoose.model('Material', materialSchema);

// Multer setup for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'dashboard.html'));
});

app.post('/register', (req, res) => {
    const { name, email, mobile, department, password } = req.body;

    // Map department to stream
    const streamMap = {
        'BCA General': 'bca-general',
        'BCA AI/ML': 'bca-ai-ml',
        'BCA Cyber Security': 'bca-cyber-security'
    };
    const stream = streamMap[department];

    // Generate username from email
    const username = email.split('@')[0];

    const newUser = new User({
        name,
        username,
        password,
        role: 'student',
        stream,
        phone: mobile,
        verified: true // Skip OTP for simplicity
    });

    newUser.save().then(user => {
        // Create 7-day free trial subscription
        const trialStartDate = new Date();
        const trialEndDate = new Date();
        trialEndDate.setDate(trialEndDate.getDate() + 7);

        const newSubscription = new PremiumSubscription({
            user_id: user._id,
            subscription_start: trialStartDate,
            subscription_end: trialEndDate,
            bot_points: 10000
        });

        newSubscription.save().then(() => {
            res.json({
                message: 'Registration successful with 7-day free trial',
                userId: user._id,
                username: user.username,
                password: user.password
            });
        }).catch(err => {
            console.error('Error creating subscription:', err);
            res.status(500).json({ error: 'Subscription creation error' });
        });
    }).catch(err => {
        console.error('Error saving user:', err);
        if (err.code === 11000) {
            res.status(400).json({ error: 'Email already exists' });
        } else {
            res.status(500).json({ error: 'Database error' });
        }
    });
});

app.post('/verify-otp', (req, res) => {
    const { userId, otp } = req.body;

    User.findById(userId).then(user => {
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        if (user.verified) {
            return res.status(400).json({ error: 'User already verified' });
        }

        if (user.otp !== otp || user.otp_expires < new Date()) {
            return res.status(400).json({ error: 'Invalid or expired OTP' });
        }

        user.verified = true;
        user.otp = undefined;
        user.otp_expires = undefined;

        user.save().then(() => {
            // Create 7-day free trial subscription
            const trialStartDate = new Date();
            const trialEndDate = new Date();
            trialEndDate.setDate(trialEndDate.getDate() + 7);

            const newSubscription = new PremiumSubscription({
                user_id: user._id,
                subscription_start: trialStartDate,
                subscription_end: trialEndDate,
                bot_points: 10000
            });

            newSubscription.save().then(() => {
                // Generate QR code
                const qrData = `Name: ${user.name}, Phone: ${user.phone}, Role: ${user.role}`;
                qrcode.toDataURL(qrData, (err, qrUrl) => {
                    if (err) {
                        console.error('Error generating QR code:', err);
                        return res.status(500).json({ error: 'QR code generation error' });
                    }

                    res.json({
                        message: 'User verified successfully with 7-day free trial',
                        userId: user._id,
                        qrCode: qrUrl,
                        certificate: {
                            name: user.name,
                            phone: user.phone,
                            password: user.password,
                            address: user.address,
                            status: user.status
                        }
                    });
                });
            }).catch(err => {
                console.error('Error creating subscription:', err);
                res.status(500).json({ error: 'Subscription creation error' });
            });
        }).catch(err => {
            console.error('Error updating user:', err);
            res.status(500).json({ error: 'Database error' });
        });
    }).catch(err => {
        console.error('Error finding user:', err);
        res.status(500).json({ error: 'Database error' });
    });
});

// Login route for sign in
app.post('/login', (req, res) => {
    const { role, username, password, stream } = req.body;

    const user = users.find(u => u.username === username && u.password === password && u.role === role);

    if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // For non-admin roles, verify stream matches
    if (role !== 'admin' && stream && user.stream !== stream) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    res.json({ success: true, message: 'Login successful', user: { id: user._id || user.username, name: user.name, role: user.role, stream: user.stream } });
});

// Signin route for sign up
app.post('/signin', (req, res) => {
    const { role, username, password, name, stream } = req.body;

    const newUser = new User({
        name: name,
        username: username,
        password: password,
        role: role,
        stream: role === 'admin' ? undefined : stream
    });

    newUser.save().then(user => {
        res.json({ success: true, message: 'Sign up successful', user: { id: user._id, name: user.name, role: user.role, stream: user.stream } });
    }).catch(err => {
        console.error('Error during sign up:', err);
        if (err.code === 11000) { // Duplicate key error
            res.status(400).json({ success: false, message: 'Username already exists' });
        } else {
            res.status(500).json({ success: false, message: 'Server error' });
        }
    });
});

// Premium subscription routes
app.post('/subscribe-premium', (req, res) => {
    const { userId } = req.body;
    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 1);

    const newSubscription = new PremiumSubscription({
        user_id: userId,
        subscription_start: startDate,
        subscription_end: endDate,
        bot_points: 10000
    });

    newSubscription.save().then(subscription => {
        res.json({ message: 'Premium subscription activated with 10,000 bot points', subscriptionId: subscription._id });
    }).catch(err => {
        console.error('Error creating premium subscription:', err);
        res.status(500).json({ error: 'Database error' });
    });
});

app.get('/check-premium/:userId', (req, res) => {
    PremiumSubscription.findOne({ user_id: req.params.userId, is_active: true, subscription_end: { $gte: new Date() } }).then(subscription => {
        res.json({ isPremium: !!subscription, subscription: subscription });
    }).catch(err => {
        console.error('Error checking premium status:', err);
        res.status(500).json({ error: 'Database error' });
    });
});

// AI Bot routes
app.get('/ai-bot', (req, res) => {
    res.sendFile(path.join(__dirname, 'ai-bot.html'));
});

app.post('/ai-bot/chat', (req, res) => {
    const { userId, message } = req.body;

    // Check premium status and bot points
    PremiumSubscription.findOne({ user_id: userId, is_active: true, subscription_end: { $gte: new Date() } }).then(subscription => {
        if (!subscription) {
            return res.status(403).json({ error: 'Premium subscription required' });
        }

        // Check if user has enough bot points (200 points per task)
        if (subscription.bot_points < 200) {
            return res.status(429).json({ error: 'Insufficient bot points. Please renew your subscription.' });
        }

        // Deduct 200 bot points
        subscription.bot_points -= 200;
        subscription.last_usage_date = new Date();

        subscription.save().then(() => {
            // Simulate AI response (replace with actual AI API call)
            const aiResponse = `AI Bot Response to: "${message}". This is a simulated response. In a real implementation, this would connect to an AI service like OpenAI.`;

            res.json({ response: aiResponse, remainingPoints: subscription.bot_points });
        }).catch(err => {
            console.error('Error updating bot points:', err);
            res.status(500).json({ error: 'Database error' });
        });
    }).catch(err => {
        console.error('Error checking premium status:', err);
        res.status(500).json({ error: 'Database error' });
    });
});

// Material upload route
app.post('/upload-material', upload.single('file'), (req, res) => {
    const { facultyId, stream, subject, chapter, title, youtubeLink, referenceBook } = req.body;
    const filePath = req.file ? req.file.path : null;

    const newMaterial = new Material({
        faculty_id: facultyId,
        stream: stream,
        subject: subject,
        chapter: chapter,
        title: title,
        file_path: filePath,
        youtube_link: youtubeLink,
        reference_book: referenceBook
    });

    newMaterial.save().then(material => {
        res.json({ success: true, message: 'Material uploaded successfully' });
    }).catch(err => {
        console.error('Error uploading material:', err);
        res.status(500).json({ success: false, message: 'Upload failed' });
    });
});

// Get materials for students
app.get('/materials/:stream', (req, res) => {
    Material.find({ stream: req.params.stream }).populate('faculty_id', 'name').then(materials => {
        res.json(materials);
    }).catch(err => {
        console.error('Error fetching materials:', err);
        res.status(500).json({ error: 'Database error' });
    });
});

// Admin routes
app.get('/admin/faculty/:stream', (req, res) => {
    User.find({ role: 'faculty', stream: req.params.stream }).then(faculty => {
        res.json(faculty);
    }).catch(err => {
        res.status(500).json({ error: 'Database error' });
    });
});

app.post('/admin/add-faculty', (req, res) => {
    const { name, username, password, stream } = req.body;
    const newFaculty = new User({
        name: name,
        username: username,
        password: password,
        role: 'faculty',
        stream: stream
    });

    newFaculty.save().then(faculty => {
        res.json({ success: true, message: 'Faculty added successfully' });
    }).catch(err => {
        if (err.code === 11000) {
            res.status(400).json({ success: false, message: 'Username already exists' });
        } else {
            res.status(500).json({ success: false, message: 'Database error' });
        }
    });
});

app.delete('/admin/delete-faculty/:id', (req, res) => {
    User.findByIdAndDelete(req.params.id).then(() => {
        res.json({ success: true, message: 'Faculty deleted successfully' });
    }).catch(err => {
        res.status(500).json({ success: false, message: 'Database error' });
    });
});

app.get('/admin/subjects/:stream', (req, res) => {
    // For simplicity, we'll use a simple array or extend schema later
    // For now, return hardcoded subjects
    const subjects = [
        { name: 'Programming Fundamentals' },
        { name: 'Data Structures' },
        { name: 'Database Management' },
        { name: 'Web Development' },
        { name: 'Software Engineering' }
    ];
    res.json(subjects);
});

app.listen(port, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${port}`);
});
