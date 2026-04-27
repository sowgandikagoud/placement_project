import express from 'express';
import db from '../db.js';

const router = express.Router();

router.post('/register', (req, res) => {
  const { name, email, department, skills } = req.body;
  const sql = 'INSERT INTO students (name, email, department, skills) VALUES (?, ?, ?, ?)';
  db.query(sql, [name, email, department, skills], (err, result) => {
    if (err) return res.status(500).json({ message: 'Error registering' });
    res.json({ message: 'Registered successfully', studentId: result.insertId });
  });
});

router.get('/by-email', (req, res) => {
  const email = req.query.email;
  db.query('SELECT * FROM students WHERE email = ?', [email], (err, results) => {
    if (err || results.length === 0) return res.status(404).json({ message: 'Not found' });
    res.json(results[0]);
  });
});

// DELETE student by ID
router.delete('/:id', (req, res) => {
  const studentId = req.params.id;
  const { email } = req.body;

  const verifySql = 'SELECT * FROM students WHERE student_id = ? AND email = ?';
  db.query(verifySql, [studentId, email], (err, results) => {
    if (err) {
      console.error('Verification error:', err);
      return res.status(500).json({ message: 'Server error' });
    }

    if (results.length === 0) {
      return res.status(403).json({ message: 'Unauthorized: Email does not match' });
    }

    // Student verified, proceed to delete
    const deleteSql = 'DELETE FROM students WHERE student_id = ?';
    db.query(deleteSql, [studentId], (err, result) => {
      if (err) {
        console.error('Error deleting student:', err);
        return res.status(500).json({ message: 'Delete failed' });
      }
      res.json({ message: 'Student deleted successfully' });
    });
  });
});
// Update student by ID (secure with email verification)
router.put('/:id', (req, res) => {
  const studentId = req.params.id;
  const { name, email, college, cgpa, department, skills } = req.body;

  const verifySql = 'SELECT * FROM students WHERE student_id = ? AND email = ?';
  db.query(verifySql, [studentId, email], (err, results) => {
    if (err) {
      console.error('Verification error:', err);
      return res.status(500).json({ message: 'Server error' });
    }

    if (results.length === 0) {
      return res.status(403).json({ message: 'Unauthorized: Email does not match' });
    }

    // Proceed to update
    const updateSql = `
      UPDATE students 
      SET name = ?, college = ?, cgpa = ?, department = ?, skills = ?
      WHERE student_id = ?
    `;
    db.query(updateSql, [name, college, cgpa, department, skills, studentId], (err, result) => {
      if (err) {
        console.error('Update error:', err);
        return res.status(500).json({ message: 'Update failed' });
      }
      res.json({ message: 'Student updated successfully' });
    });
  });
});





export default router;
