/* ================================================================
   server.js  –  Student Registration Backend
   - Express REST API
   - MongoDB Atlas database via Mongoose
   - Serves all static frontend files
   ================================================================ */

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app  = express();
const PORT = 3000;

/* ── Middleware ── */
app.use(cors());
app.use(express.json());

/* Serve all frontend files (form.html, summary.html, style.css, script.js, summary.js) */
app.use(express.static(path.join(__dirname, 'public')));

/* ── Database Setup ── */
const MONGODB_URI = 'mongodb+srv://Thanoyan_mongo:Thano123@cluster0.2iuov5n.mongodb.net/student-registration?retryWrites=true&w=majority&appName=Cluster0';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB Atlas connected successfully'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

/* ── Mongoose Schema & Model ── */
const studentSchema = new mongoose.Schema({
  first_name: { type: String, required: true },
  last_name:  { type: String, required: true },
  dob:        { type: String, required: true },
  gender:     { type: String, required: true },
  nic:        { type: String },
  email:      { type: String, required: true },
  phone:      { type: String, required: true },
  address:    { type: String },
  created_at: { type: String, required: true }
}, { 
  versionKey: false,
  toJSON: { 
    virtuals: true,
    transform: function(doc, ret) {
      delete ret._id; // Remove _id, frontend expects id which is provided by virtuals
    }
  } 
});

const Student = mongoose.model('Student', studentSchema);

/* ================================================================
   API Routes
   ================================================================ */

/* GET /api/students  –  fetch all students */
app.get('/api/students', async (req, res) => {
  try {
    const students = await Student.find().sort({ _id: 1 });
    res.json({ success: true, students });
  } catch (err) {
    console.error('GET /api/students error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch students.' });
  }
});

/* POST /api/students  –  save a new student */
app.post('/api/students', async (req, res) => {
  const { firstName, lastName, dob, gender, nic, email, phone, address } = req.body;

  /* Basic server-side validation */
  if (!firstName || !lastName || !dob || !gender || !email || !phone) {
    return res.status(400).json({ success: false, message: 'Required fields missing.' });
  }

  try {
    const createdAt = new Date().toLocaleString('en-GB', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    const newStudent = await Student.create({
      first_name: firstName,
      last_name: lastName,
      dob,
      gender,
      nic: nic || null,
      email,
      phone,
      address: address || null,
      created_at: createdAt
    });

    res.status(201).json({ success: true, student: newStudent });
  } catch (err) {
    console.error('POST /api/students error:', err);
    res.status(500).json({ success: false, message: 'Failed to save student.' });
  }
});

/* DELETE /api/students  –  delete all students */
app.delete('/api/students', async (req, res) => {
  try {
    await Student.deleteMany({});
    res.json({ success: true, message: 'All students deleted.' });
  } catch (err) {
    console.error('DELETE /api/students error:', err);
    res.status(500).json({ success: false, message: 'Failed to clear students.' });
  }
});

/* DELETE /api/students/:id  –  delete one student */
app.delete('/api/students/:id', async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Student deleted.' });
  } catch (err) {
    console.error('DELETE /api/students/:id error:', err);
    res.status(500).json({ success: false, message: 'Failed to delete student.' });
  }
});

/* ── Fallback: serve form.html for root ── */
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'form.html'));
});

/* ── Start Server ── */
app.listen(PORT, () => {
  console.log('');
  console.log('🎓 Student Registration Server running!');
  console.log(`👉  Open this in your browser: http://localhost:${PORT}`);
  console.log('');
});
