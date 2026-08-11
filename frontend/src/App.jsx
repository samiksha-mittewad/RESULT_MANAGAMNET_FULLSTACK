import React from "react";
import axios from "axios";
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";
import Login from "./Login";
import "./App.css";

function ProtectedRoute({ children, role }) {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!token || !user) {
        return <Navigate to="/login" replace />;
    }

    if (role && user.role !== role) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

function AdminDashboard() {
    const user = JSON.parse(localStorage.getItem("user"));

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
    };

    return (
        <div style={{ padding: "40px" }}>
            <h1>Admin Dashboard</h1>

            <p>
                Welcome, <strong>{user?.username}</strong>
            </p>

            <p>Role: {user?.role}</p>

            <button onClick={logout}>
                Logout
            </button>
        </div>
    );
}

function FacultyDashboard() {
    const [faculty, setFaculty] = React.useState(null);
    const [subjects, setSubjects] = React.useState([]);
    const [students, setStudents] = React.useState([]);

    const [selectedSubject, setSelectedSubject] = React.useState("");
    const [search, setSearch] = React.useState("");

    const [marks, setMarks] = React.useState({});

    const [message, setMessage] = React.useState("");
    const [error, setError] = React.useState("");

    const token = localStorage.getItem("token");

    const headers = {
        Authorization: `Bearer ${token}`
    };

    React.useEffect(() => {
        loadFacultyData();
    }, []);

    const loadFacultyData = async () => {
        try {
            const profileResponse = await axios.get(
                "http://localhost:5000/api/faculty/profile",
                { headers }
            );

            const subjectResponse = await axios.get(
                "http://localhost:5000/api/faculty/subjects",
                { headers }
            );

            const studentResponse = await axios.get(
                "http://localhost:5000/api/faculty/students",
                { headers }
            );

            setFaculty(profileResponse.data.faculty);
            setSubjects(subjectResponse.data.subjects);
            setStudents(studentResponse.data.students);

        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                "Failed to load faculty dashboard"
            );
        }
    };

    const handleMarkChange = (studentId, field, value) => {
        setMarks((prev) => ({
            ...prev,
            [studentId]: {
                ...prev[studentId],
                [field]: value
            }
        }));
    };

    const saveMarks = async (studentId) => {
        setMessage("");
        setError("");

        if (!selectedSubject) {
            setError("Please select a subject first.");
            return;
        }

        const studentMarks = marks[studentId] || {};

        const mse = Number(studentMarks.mse);
        const ese = Number(studentMarks.ese);

        if (
            studentMarks.mse === undefined ||
            studentMarks.mse === "" ||
            studentMarks.ese === undefined ||
            studentMarks.ese === ""
        ) {
            setError("Please enter both MSE and ESE marks.");
            return;
        }

        if (mse < 0 || mse > 30) {
            setError("MSE must be between 0 and 30.");
            return;
        }

        if (ese < 0 || ese > 70) {
            setError("ESE must be between 0 and 70.");
            return;
        }

        try {
            const response = await axios.post(
                "http://localhost:5000/api/faculty/marks",
                {
                    student_id: studentId,
                    subject_id: Number(selectedSubject),
                    mse,
                    ese
                },
                { headers }
            );

            setMessage(
                `Marks saved successfully. Final: ${response.data.result.final_marks}, Grade: ${response.data.result.grade}`
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to save marks"
            );
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        window.location.href = "/login";
    };

    const filteredStudents = students.filter((student) => {
        const text = search.toLowerCase();

        return (
            student.name.toLowerCase().includes(text) ||
            student.prn.toLowerCase().includes(text) ||
            student.roll_no.toLowerCase().includes(text)
        );
    });

    return (
        <div className="faculty-page">

            {/* HEADER */}

            <header className="dashboard-header">

                <div>
                    <h1>VIT Result Management</h1>
                    <p>Faculty Dashboard</p>
                </div>

                <button
                    className="logout-button"
                    onClick={logout}
                >
                    Logout
                </button>

            </header>


            {/* PROFILE */}

            <div className="faculty-profile">

                <div>
                    <h2>
                        Welcome, {faculty?.name || "Faculty"}
                    </h2>

                    <p>
                        Employee ID:
                        <strong>
                            {" "}{faculty?.employee_id || "-"}
                        </strong>
                    </p>

                    <p>
                        Department:
                        <strong>
                            {" "}{faculty?.department || "-"}
                        </strong>
                    </p>
                </div>

            </div>


            {/* SUBJECT SELECTION */}

            <div className="dashboard-card">

                <h2>Select Subject</h2>

                <select
                    value={selectedSubject}
                    onChange={(e) =>
                        setSelectedSubject(e.target.value)
                    }
                >

                    <option value="">
                        -- Select Subject --
                    </option>

                    {subjects.map((subject) => (
                        <option
                            key={subject.id}
                            value={subject.id}
                        >
                            {subject.code} - {subject.name}
                        </option>
                    ))}

                </select>

            </div>


            {/* MESSAGES */}

            {message && (
                <div className="success-message">
                    {message}
                </div>
            )}

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}


            {/* STUDENTS */}

            <div className="dashboard-card">

                <div className="student-header">

                    <h2>Student Marks</h2>

                    <input
                        type="text"
                        placeholder="Search by name, PRN or roll no..."
                        value={search}
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                    />

                </div>


                {!selectedSubject ? (

                    <div className="empty-state">
                        Please select a subject to enter marks.
                    </div>

                ) : (

                    <div className="table-container">

                        <table>

                            <thead>

                                <tr>
                                    <th>Roll No</th>
                                    <th>Student</th>
                                    <th>PRN</th>
                                    <th>MSE /30</th>
                                    <th>ESE /70</th>
                                    <th>Final /100</th>
                                    <th>Grade</th>
                                    <th>Action</th>
                                </tr>

                            </thead>

                            <tbody>

                                {filteredStudents.map((student) => {

                                    const studentMarks =
                                        marks[student.id] || {};

                                    const mse =
                                        Number(studentMarks.mse) || 0;

                                    const ese =
                                        Number(studentMarks.ese) || 0;

                                    const finalMarks =
                                        mse + ese;

                                    let grade = "-";

                                    if (
                                        studentMarks.mse !== undefined &&
                                        studentMarks.ese !== undefined
                                    ) {

                                        if (finalMarks >= 90)
                                            grade = "O";
                                        else if (finalMarks >= 80)
                                            grade = "A+";
                                        else if (finalMarks >= 70)
                                            grade = "A";
                                        else if (finalMarks >= 60)
                                            grade = "B+";
                                        else if (finalMarks >= 50)
                                            grade = "B";
                                        else if (finalMarks >= 40)
                                            grade = "C";
                                        else
                                            grade = "F";
                                    }

                                    return (

                                        <tr key={student.id}>

                                            <td>
                                                {student.roll_no}
                                            </td>

                                            <td>
                                                {student.name}
                                            </td>

                                            <td>
                                                {student.prn}
                                            </td>

                                            <td>

                                                <input
                                                    className="marks-input"
                                                    type="number"
                                                    min="0"
                                                    max="30"
                                                    value={
                                                        studentMarks.mse ?? ""
                                                    }
                                                    onChange={(e) =>
                                                        handleMarkChange(
                                                            student.id,
                                                            "mse",
                                                            e.target.value
                                                        )
                                                    }
                                                />

                                            </td>

                                            <td>

                                                <input
                                                    className="marks-input"
                                                    type="number"
                                                    min="0"
                                                    max="70"
                                                    value={
                                                        studentMarks.ese ?? ""
                                                    }
                                                    onChange={(e) =>
                                                        handleMarkChange(
                                                            student.id,
                                                            "ese",
                                                            e.target.value
                                                        )
                                                    }
                                                />

                                            </td>

                                            <td>
                                                <strong>
                                                    {studentMarks.mse !== undefined &&
                                                    studentMarks.ese !== undefined
                                                        ? finalMarks
                                                        : "-"}
                                                </strong>
                                            </td>

                                            <td>

                                                <span
                                                    className={
                                                        grade === "F"
                                                            ? "grade-fail"
                                                            : "grade-pass"
                                                    }
                                                >
                                                    {grade}
                                                </span>

                                            </td>

                                            <td>

                                                <button
                                                    className="save-button"
                                                    onClick={() =>
                                                        saveMarks(student.id)
                                                    }
                                                >
                                                    Save
                                                </button>

                                            </td>

                                        </tr>

                                    );

                                })}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </div>
    );
}

function StudentDashboard() {
    return (
        <div style={{ padding: "40px" }}>
            <h1>Student Dashboard</h1>
            <p>Student result view will be added next.</p>
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>

            <Routes>

                <Route
                    path="/"
                    element={<Navigate to="/login" replace />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute role="ADMIN">
                            <AdminDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/faculty"
                    element={
                        <ProtectedRoute role="FACULTY">
                            <FacultyDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/student"
                    element={
                        <ProtectedRoute role="STUDENT">
                            <StudentDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="*"
                    element={<Navigate to="/login" replace />}
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;