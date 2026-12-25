 const db = require("../db");

// Get all students
exports.getAllStudents = (req, res) => {
    const sql = "SELECT * FROM students ORDER BY id DESC";

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Failed to retrieve students"
            });
        }

        res.status(200).json({
            success: true,
            count: result.length,
            data: result
        });
    });
};

// Get student by ID
exports.getStudentById = (req, res) => {
    const { id } = req.params;

    db.query("SELECT * FROM students WHERE id = ?", [id], (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Failed to retrieve student"
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        res.status(200).json({
            success: true,
            data: result[0]
        });
    });
};

// Add new student
exports.addStudent = (req, res) => {
    const {
        name,
        registerNumber,
        email,
        department,
        year,
        phone,
        address
    } = req.body;

    const sql = `
        INSERT INTO students
        (name, registerNumber, email, department, year, phone, address)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [name, registerNumber, email, department, year, phone, address],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Failed to add student",
                    error: err.message
                });
            }

            res.status(201).json({
                success: true,
                message: "Student added successfully",
                studentId: result.insertId
            });
        }
    );
};

// Update student
exports.updateStudent = (req, res) => {
    const { id } = req.params;

    const {
        name,
        registerNumber,
        email,
        department,
        year,
        phone,
        address
    } = req.body;

    const sql = `
        UPDATE students
        SET name = ?,
            registerNumber = ?,
            email = ?,
            department = ?,
            year = ?,
            phone = ?,
            address = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [name, registerNumber, email, department, year, phone, address, id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Failed to update student",
                    error: err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Student not found"
                });
            }

            res.status(200).json({
                success: true,
                message: "Student updated successfully"
            });
        }
    );
};

// Delete student
exports.deleteStudent = (req, res) => {
    const { id } = req.params;

    db.query("DELETE FROM students WHERE id = ?", [id], (err, result) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Failed to delete student"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Student deleted successfully"
        });
    });
};

// Search students
exports.searchStudents = (req, res) => {
    const { keyword } = req.query;

    const sql = `
        SELECT * FROM students
        WHERE name LIKE ?
        OR registerNumber LIKE ?
        OR department LIKE ?
        OR email LIKE ?
        OR address LIKE ?
    `;

    const searchValue = `%${keyword || ""}%`;

    db.query(
        sql,
        [
            searchValue,
            searchValue,
            searchValue,
            searchValue,
            searchValue
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Failed to search students"
                });
            }

            res.status(200).json({
                success: true,
                count: result.length,
                data: result
            });
        }
    );
};