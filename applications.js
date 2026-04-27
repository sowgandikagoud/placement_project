// routes/applications.js
import express from 'express';
import db from '../db.js';

const router = express.Router();

// GET - Fetch all applications with student and job details
router.get('/', (req, res) => {
  const sql = `
  SELECT applications.application_id,
         students.student_id,
         students.name AS student_name,
         students.email,
         students.department,
         jobs.title AS job_title,
         jobs.company_name
  FROM applications
  LEFT JOIN students ON applications.student_id = students.student_id
  LEFT JOIN jobs ON applications.job_id = jobs.job_id
`;


  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching applications:', err);
      return res.status(500).json({ message: 'Error fetching applications' });
    }
    res.json(results);
  });
});

// POST - Apply to a job
router.post('/', (req, res) => {
  const { student_id, job_id } = req.body;

  if (!student_id || !job_id) {
    return res.status(400).json({ message: 'student_id and job_id are required' });
  }

  const sql = 'INSERT INTO applications (student_id, job_id) VALUES (?, ?)';
  db.query(sql, [student_id, job_id], (err, result) => {
    if (err) {
      console.error('Error inserting application:', err);
      return res.status(500).json({ message: 'Error applying to job' });
    }
    res.status(201).json({ message: 'Application successful', applicationId: result.insertId });
  });
});

export default router;
