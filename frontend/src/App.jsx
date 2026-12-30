 import { useEffect, useState } from "react";
import "./App.css";

 const API_URL = "https://campusflow-backend-api-3r60.onrender.com/api/students";
function App() {
  const [students, setStudents] = useState([]);
  const [page, setPage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedYear, setSelectedYear] = useState("All Years");
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const emptyForm = {
    name: "",
    registerNumber: "",
    email: "",
    department: "",
    year: "",
    phone: "",
    address: "",
  };

  const [form, setForm] = useState(emptyForm);

  const yearNames = [
    { year: 1, name: "First Year" },
    { year: 2, name: "Second Year" },
    { year: 3, name: "Third Year" },
    { year: 4, name: "Fourth Year" },
  ];

  const showMessage = (text) => {
    setMessage(text);
    window.clearTimeout(showMessage.timer);
    showMessage.timer = window.setTimeout(() => {
      setMessage("");
    }, 3000);
  };

  const fetchStudents = async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL);
      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to load students");
      }

      setStudents(
        Array.isArray(result)
          ? result
          : Array.isArray(result.data)
          ? result.data
          : []
      );
    } catch (error) {
      console.error("Student fetch error:", error);
      showMessage("Unable to load students. Check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const openPage = (newPage) => {
    setPage(newPage);
    setSidebarOpen(false);
    setSelectedYear("All Years");
    setSearch("");

    if (newPage === "add") {
      resetForm();
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const wasEditing = Boolean(editingId);

    const studentData = {
      name: form.name.trim(),
      registerNumber: form.registerNumber.trim(),
      email: form.email.trim(),
      department: form.department.trim(),
      year: Number(form.year),
      phone: form.phone.trim(),
      address: form.address.trim(),
    };

    try {
      const response = await fetch(
        wasEditing ? `${API_URL}/${editingId}` : API_URL,
        {
          method: wasEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(studentData),
        }
      );

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to save student");
      }

      await fetchStudents();

      resetForm();
      setPage("students");
      setSelectedYear("All Years");
      setSearch("");
      setSidebarOpen(false);

      showMessage(
        wasEditing
          ? "Student updated successfully!"
          : "Student added successfully!"
      );
    } catch (error) {
      showMessage(error.message || "Something went wrong");
    }
  };

  const handleEdit = (student) => {
    setForm({
      name: student.name || "",
      registerNumber: String(student.registerNumber || ""),
      email: student.email || "",
      department: student.department || "",
      year: String(student.year || ""),
      phone: student.phone || "",
      address: student.address || "",
    });

    setEditingId(student.id);
    setPage("add");
    setSidebarOpen(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to delete student");
      }

      await fetchStudents();
      showMessage("Student deleted successfully!");
    } catch (error) {
      showMessage(error.message || "Delete failed");
    }
  };

  const filteredStudents = students.filter((student) => {
    const keyword = search.trim().toLowerCase();

    const studentYear =
      yearNames.find(
        (item) => item.year === Number(student.year)
      )?.name || "";

    const searchableValues = [
      student.name,
      student.registerNumber,
      student.email,
      student.department,
      student.year,
      studentYear,
      student.phone,
    ];

    const matchesSearch = searchableValues.some((value) =>
      String(value || "").toLowerCase().includes(keyword)
    );

    const matchesYear =
      selectedYear === "All Years" ||
      Number(student.year) === Number(selectedYear);

    return matchesSearch && matchesYear;
  });

  const pendingStudents = students.filter(
    (student) =>
      !student.email || !student.department || !student.phone
  );

  return (
    <div className="app-container">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">C</div>
          <h2>CampusFlow</h2>
        </div>

        <p className="menu-heading">MAIN MENU</p>

        <nav className="sidebar-nav">
          <button
            className={`nav-link ${page === "dashboard" ? "active" : ""}`}
            onClick={() => openPage("dashboard")}
          >
            <span>⌂</span> Home
          </button>

          <button
            className={`nav-link ${page === "add" ? "active" : ""}`}
            onClick={() => openPage("add")}
          >
            <span>＋</span> Add Students
          </button>

          <button
            className={`nav-link ${page === "students" ? "active" : ""}`}
            onClick={() => openPage("students")}
          >
            <span>♙</span> View Students
          </button>
        </nav>

        <div className="sidebar-footer">
          <p>Student Management</p>
          <small>CampusFlow System</small>
        </div>
      </aside>

      <main className="main-content">
         {page === "dashboard" && (
  <header className="topbar">
    <button
      className="menu-button"
      onClick={() => setSidebarOpen((previous) => !previous)}
      aria-label="Toggle menu"
      aria-expanded={sidebarOpen}
    >
      ☰
    </button>
  </header>
)}

        {message && <div className="message-box">{message}</div>}

        {page === "dashboard" && (
          <div className="dashboard-page">
            <section className="welcome-banner">
              <div>
                <p className="welcome-small">STUDENT MANAGEMENT</p>
                <h2>Student Information System</h2>
                <p>Manage student records easily in one place.</p>
              </div>

              <div className="welcome-decoration">🎓</div>
            </section>

            <section className="stats-grid">
              <div className="stat-card stat-purple">
                <div className="stat-top">
                  <span>Total Students</span>
                  <span className="stat-icon"></span>
                </div>
                <h2>{students.length}</h2>
                <p>Registered students</p>
              </div>

              <div className="stat-card stat-blue">
                <div className="stat-top">
                  <span>Pending Details</span>
                  <span className="stat-icon"></span>
                </div>
                <h2>{pendingStudents.length}</h2>
                <p>Students need profile updates</p>
              </div>
            </section>

            <section className="year-section">
              <div className="section-heading">
                <div>
                  <h2>Year-wise Students</h2>
                  <p>View students by their year of study.</p>
                </div>
              </div>

              <div className="year-grid">
                {yearNames.map((item) => {
                  const count = students.filter(
                    (student) => Number(student.year) === item.year
                  ).length;

                  return (
                    <button
                      className="year-card"
                      key={item.year}
                      onClick={() => {
                        setSelectedYear(String(item.year));
                        setSearch("");
                        setPage("students");
                      }}
                    >
                      <span className="year-number">{item.year}</span>
                      <div>
                        <h3>{item.name}</h3>
                        <p>{count} Students</p>
                      </div>
                      <span className="year-arrow">→</span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {page === "students" && (
          <section className="students-page">
            <div className="section-heading">
              <div>
                <h2>View Students</h2>
                <p>View and manage student information.</p>
            </div>
            </div>

            <div className="table-panel">
              <div className="table-toolbar">
                <input
                  type="text"
                  placeholder="Search by name, register number, email, department, year or phone..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />

                <select
                  value={selectedYear}
                  onChange={(event) => setSelectedYear(event.target.value)}
                  aria-label="Filter by year"
                >
                  <option value="All Years">All Years</option>
                  <option value="1">First Year</option>
                  <option value="2">Second Year</option>
                  <option value="3">Third Year</option>
                  <option value="4">Fourth Year</option>
                </select>
              </div>

              {loading ? (
                <p className="empty-message">Loading students...</p>
              ) : (
                <div className="table-scroll">
                  <table className="students-table">
                    <thead>
                      <tr>
                        <th>Student Name</th>
                        <th>Register Number</th>
                        <th>Email ID</th>
                        <th>Department</th>
                        <th>Year of Study</th>
                        <th>Phone Number</th>
                        <th>Address</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredStudents.map((student) => (
                        <tr key={student.id}>
                          <td>{student.name}</td>
                          <td>{student.registerNumber}</td>
                          <td>{student.email || "-"}</td>
                          <td>{student.department || "-"}</td>
                          <td>
                            {yearNames.find(
                              (item) =>
                                item.year === Number(student.year)
                            )?.name || student.year}
                          </td>
                          <td>{student.phone || "-"}</td>
                          <td>{student.address || "-"}</td>
                          <td>
                            <div className="action-buttons">
                              <button
                                className="edit-button"
                                onClick={() => handleEdit(student)}
                              >
                                Edit
                              </button>

                              <button
                                className="delete-button"
                                onClick={() => handleDelete(student.id)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {filteredStudents.length === 0 && (
                    <p className="empty-message">
                      No students found. Add a student to see records here.
                    </p>
                  )}
                </div>
              )}
          </div>

            <div className="form-actions">
              <button
                type="button"
                className="back-button"
                onClick={() => {
                  resetForm();
                  openPage("dashboard");
                }}
              >
                Back
              </button>
            </div>
          </section>
        )}

        {page === "add" && (
  <section className="form-page">
    <div className="section-heading">
      <div>
        <h2>{editingId ? "Edit Student" : "Add Student"}</h2>
        <p>Enter the student information below.</p>
      </div>
    </div>

    <form className="student-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="form-group">
          <label>Student Name *</label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter student name"
            required
          />
        </div>

        <div className="form-group">
          <label>Register Number *</label>
          <input
            type="text"
            name="registerNumber"
            value={form.registerNumber}
            onChange={handleChange}
            placeholder="Enter register number"
            required
          />
        </div>

        <div className="form-group">
          <label>Email ID *</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter email address"
            required
          />
        </div>

        <div className="form-group">
          <label>Department *</label>
          <select
            name="department"
            value={form.department}
            onChange={handleChange}
            required
          >
            <option value="">Select Department</option>
            <option value="Artificial Intelligence and Data Science">
              Artificial Intelligence and Data Science
            </option>
            <option value="Computer Science and Engineering">
              Computer Science and Engineering
            </option>
            <option value="Electronics and Communication Engineering">
              Electronics and Communication Engineering
            </option>
            <option value="Electrical and Electronics Engineering">
              Electrical and Electronics Engineering
            </option>
            <option value="Mechanical Engineering">
              Mechanical Engineering
            </option>
            <option value="Civil Engineering">
              Civil Engineering
            </option>
          </select>
        </div>

        <div className="form-group">
          <label>Year of Study *</label>
          <select
            name="year"
            value={form.year}
            onChange={handleChange}
            required
          >
            <option value="">Select year</option>
            <option value="1">First Year</option>
            <option value="2">Second Year</option>
            <option value="3">Third Year</option>
            <option value="4">Fourth Year</option>
          </select>
        </div>

        <div className="form-group">
          <label>Phone Number *</label>
          <input
            type="tel"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="Enter phone number"
            required
          />
        </div>

        <div className="form-group address-group">
          <label>Address *</label>
          <textarea
            name="address"
            value={form.address}
            onChange={handleChange}
            placeholder="Enter address"
            rows="2"
            required
          />
        </div>
      </div>

      <div className="form-actions">
        <button
          type="button"
          className="back-button"
          onClick={() => {
            resetForm();
            openPage("dashboard");
          }}
        >
          Back
        </button>

        <button
          type="button"
          className="secondary-button"
          onClick={resetForm}
        >
          Clear
        </button>

        <button type="submit" className="primary-button">
          {editingId ? "Update Student" : "Save Student"}
        </button>
      </div>
    </form>
  </section>
)}
      </main>
    </div>
  );
}

export default App;