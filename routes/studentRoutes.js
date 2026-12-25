const express = require("express");
const router = express.Router();
console.log("STUDENT ROUTES FILE LOADED");

const {
    getAllStudents,
    getStudentById,
    addStudent,
    updateStudent,
    deleteStudent,
    searchStudents
} = require("../controllers/studentController");

// Get all students
router.get("/", getAllStudents);

// Get student by ID
router.get("/search", searchStudents);
router.get("/:id", getStudentById);

// Add new student
router.post("/", addStudent);

// Update student
router.put("/:id", updateStudent);

// Delete student
router.delete("/:id", deleteStudent);

module.exports = router;