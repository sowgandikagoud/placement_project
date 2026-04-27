// server.js
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import connection from './db.js';
import jobsRouter from './routes/jobs.js';
import applicationsRouter from './routes/applications.js';
const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const webdevPath = path.join(__dirname, '..', '..', 'WEBDEV');

// Middleware
app.use(express.json());
app.use(express.static(webdevPath, { index: false }));

// Custom homepage
app.get('/', (req, res) => {
  res.sendFile(path.join(webdevPath, 'new_index.html'));
});

// Student registration route
app.post('/api/students/register', (req, res) => {
  const { name, email, department, skills, college, cgpa } = req.body;

  const query = 'INSERT INTO students (name, email, department, skills, college_name, cgpa) VALUES (?, ?, ?, ?, ?, ?)';
  connection.query(query, [name, email, department, skills, college, cgpa], (err, results) => {
    if (err) {
      console.error('Registration Error:', err);
      return res.status(500).json({ message: 'An error occurred during registration.' });
    }

    res.status(201).json({
      message: 'Registration successful',
      studentId: results.insertId
    });
  });
});

// Update student details
app.put('/api/students/:id', (req, res) => {
  const { id } = req.params;
  const { name, email, department, college_name, cgpa } = req.body;

  const sql = 'UPDATE students SET name = ?, email = ?, department = ?, college_name = ?, cgpa = ? WHERE student_id = ?';
  connection.query(sql, [name, email, department, college_name, cgpa, id], (err, results) => {
    if (err) {
      console.error('Update error:', err);
      return res.status(500).json({ message: 'Update failed' });
    }
    res.json({ message: 'Student updated successfully' });
  });
});

// Delete student
app.delete('/api/students/:id', (req, res) => {
  const { id } = req.params;

  const sql = 'DELETE FROM students WHERE student_id = ?';
  connection.query(sql, [id], (err, results) => {
    if (err) {
      console.error('Delete error:', err);
      return res.status(500).json({ message: 'Delete failed' });
    }
    res.json({ message: 'Student deleted successfully' });
  });
});
// Get single student details by ID
app.get('/api/applications/student/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'SELECT * FROM students WHERE student_id = ?';

  connection.query(sql, [id], (err, results) => {
    if (err) {
      console.error('Error fetching student:', err);
      return res.status(500).json({ message: 'Failed to fetch student details' });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json(results[0]);
  });
});


// Routes
app.use('/api/jobs', jobsRouter);
app.use('/api/applications', applicationsRouter);

const PORT = 5700;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
