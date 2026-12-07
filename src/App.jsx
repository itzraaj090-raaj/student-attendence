import React, {
    useEffect,
    useMemo,
    useState
} from "react";

import {
    useDispatch,
    useSelector
} from "react-redux";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend
} from "recharts";


import {
    addStudent,
    updateStudent,
    deleteStudent,
    fetchStudents
} from "./features/studentsSlice";


import {
    markAttendance,
    deleteAttendance,
    loadSavedAttendance,
    saveAttendance
} from "./features/attendanceSlice";


import {
    setFilter,
    resetFilters
} from "./features/filtersSlice";


import {
    selectFilteredStudents,
    selectAttendanceReport,
    selectAttendanceSummary
} from "./selectors";


const subjects = [
    "Mathematics",
    "Physics",
    "Chemistry",
    "Computer Science",
    "English"
];


const statuses = [

    { value: "P", label: "Present" },

    { value: "A", label: "Absent" },

    { value: "PL", label: "Internship placed" },

    { value: "E", label: "Official engagement" }

];


function App() {

    const dispatch = useDispatch();


    // Redux state
    const students = useSelector(
        s => s.students.records
    );

    const studentStatus = useSelector(
        s => s.students.status
    );

    const attendance = useSelector(
        s => s.attendance.records
    );

    const attendanceStatus = useSelector(
        s => s.attendance.status
    );

    const filters = useSelector(
        s => s.filters
    );


    const visibleStudents = useSelector(
        selectFilteredStudents
    );

    const report = useSelector(
        selectAttendanceReport
    );

    const summary = useSelector(
        selectAttendanceSummary
    );


    // Local state
    const [tab, setTab] = useState("Students");

    const [form, setForm] = useState({

        id: "",
        name: "",
        department: "",
        semester: "1",
        section: "A",
        email: ""

    });

    const [editing, setEditing] = useState(false);

    const [marks, setMarks] = useState({});

    const [message, setMessage] = useState("");


    // Load data
    useEffect(() => {

        dispatch(fetchStudents());

        const saved = localStorage.getItem(
            "attendance_records"
        );

        if (saved) {

            dispatch(
                loadSavedAttendance(JSON.parse(saved))
            );

        }

    }, [dispatch]);


    // Save students in local storage
    useEffect(() => {

        if (studentStatus === "succeeded") {

            localStorage.setItem(
                "attendance_students",
                JSON.stringify(students)
            );

        }

    }, [students, studentStatus]);


    // Filter handler
    const change = (key, value) => {

        dispatch(
            setFilter({
                key,
                value
            })
        );

    };


    // Form handler
    const setField = (key, value) => {

        setForm(old => ({
            ...old,
            [key]: value
        }));

    };


    // Add or update student
    function submitStudent(e) {

        e.preventDefault();

        if (
            !form.name.trim() ||
            !form.department.trim() ||
            !form.email.trim()
        ) return;


        if (editing) {

            dispatch(updateStudent(form));

        } else {

            dispatch(addStudent(form));

        }


        setForm({

            id: "",
            name: "",
            department: "",
            semester: "1",
            section: "A",
            email: ""

        });

        setEditing(false);

    }


    // Edit student
    function editStudent(student) {

        setForm(student);

        setEditing(true);

        setTab("Students");

    }


    // Mark attendance
    function recordAttendance() {

        const selectedSemester =
            filters.semester === "All"
                ? "1"
                : filters.semester;

        const selectedSection =
            filters.section === "All"
                ? "A"
                : filters.section;


        const classStudents = students.filter(s =>

            s.semester === selectedSemester &&
            s.section === selectedSection

        );


        classStudents.forEach(s => {

            dispatch(

                markAttendance({

                    studentId: s.id,

                    subject: filters.subject,

                    date: filters.date,

                    semester: s.semester,

                    section: s.section,

                    status: marks[s.id] || "A"

                })

            );

        });


        setMessage(
            "Attendance updated. Click Save to persist the records."
        );

    }


    // Save attendance
    async function saveAll() {

        try {

            await dispatch(
                saveAttendance(attendance)
            ).unwrap();

            setMessage(
                "Attendance saved successfully."
            );

        } catch {

            setMessage(
                "Could not save attendance."
            );

        }

    }


    // Export CSV
    function exportCSV() {

        const rows = [

            [
                "Student ID",
                "Name",
                "Department",
                "Semester",
                "Section",
                "Subject",
                "Date",
                "Status",
                "Attendance %"
            ]

        ];


        report.forEach(s => {

            s.records.forEach(r => {

                rows.push([

                    s.id,
                    s.name,
                    s.department,
                    s.semester,
                    s.section,
                    r.subject,
                    r.date,
                    r.status,
                    s.percentage

                ]);

            });

        });


        const csv = rows.map(row =>

            row.map(v =>

                `"${String(v ?? "").replaceAll('"', '""')}"`

            ).join(",")

        ).join("\n");


        const url = URL.createObjectURL(

            new Blob([csv], {
                type: "text/csv;charset=utf-8;"
            })

        );


        const a = document.createElement("a");

        a.href = url;

        a.download = "attendance-report.csv";

        a.click();


        URL.revokeObjectURL(url);

    }


    // Chart data
    const chartData = report

        .filter(s => s.total)

        .map(s => ({

            name: s.name.split(" ")[0],

            percentage: s.percentage

        }));


    const pieData = [

        {
            name: "Present",
            value: summary.present
        },

        {
            name: "Absent",
            value: summary.absent
        }

    ];


    // Selected class
    const selectedClass = students.filter(s =>

        s.semester === (
            filters.semester === "All"
                ? "1"
                : filters.semester
        ) &&

        s.section === (
            filters.section === "All"
                ? "A"
                : filters.section
        )

    );


    const currentMarks = useMemo(

        () => Object.fromEntries(

            selectedClass.map(s => {

                const found = attendance.find(r =>

                    r.studentId === s.id &&

                    r.subject === filters.subject &&

                    r.date === filters.date

                );


                return [

                    s.id,

                    found?.status || "P"

                ];

            })

        ),

        [
            selectedClass,
            attendance,
            filters.subject,
            filters.date
        ]

    );


    return (

        <div className="app">

            {/* Header */}

            <header>

                <div>

                    <h1>
                        Student Attendance Management System
                    </h1>

                    <p>
                        Manage student records, attendance and reports
                    </p>

                </div>

                <span className="logo">
                    SAMS
                </span>

            </header>


            {/* Navigation */}

            <nav>

                {["Students", "Attendance", "Reports"].map(t => (

                    <button

                        className={tab === t ? "active" : ""}

                        onClick={() => setTab(t)}

                        key={t}

                    >

                        {t}

                    </button>

                ))}

            </nav>


            {/* Message */}

            {message && (

                <div className="notice">

                    {message}

                    <button
                        onClick={() => setMessage("")}
                    >
                        ×
                    </button>

                </div>

            )}


            {/* STUDENT MANAGEMENT */}

            {tab === "Students" && (

                <section>

                    <h2>
                        {editing ? "Edit Student" : "Add Student"}
                    </h2>


                    <form
                        className="student-form"
                        onSubmit={submitStudent}
                    >

                        <input

                            placeholder="Student ID (auto if blank)"

                            value={form.id}

                            disabled={editing}

                            onChange={e =>
                                setField("id", e.target.value)
                            }

                        />


                        <input

                            placeholder="Full name"

                            required

                            value={form.name}

                            onChange={e =>
                                setField("name", e.target.value)
                            }

                        />


                        <input

                            placeholder="Department"

                            required

                            value={form.department}

                            onChange={e =>
                                setField("department", e.target.value)
                            }

                        />


                        <select

                            value={form.semester}

                            onChange={e =>
                                setField("semester", e.target.value)
                            }

                        >

                            {["1","2","3","4","5","6","7","8"].map(x => (

                                <option key={x} value={x}>
                                    {x}
                                </option>

                            ))}

                        </select>


                        <select

                            value={form.section}

                            onChange={e =>
                                setField("section", e.target.value)
                            }

                        >

                            {["A","B","C","D"].map(x => (

                                <option key={x}>
                                    {x}
                                </option>

                            ))}

                        </select>


                        <input

                            type="email"

                            placeholder="Email"

                            required

                            value={form.email}

                            onChange={e =>
                                setField("email", e.target.value)
                            }

                        />


                        <button className="primary">

                            {editing
                                ? "Update Student"
                                : "Add Student"}

                        </button>


                        {editing && (

                            <button

                                type="button"

                                onClick={() => {

                                    setEditing(false);

                                    setForm({

                                        id: "",
                                        name: "",
                                        department: "",
                                        semester: "1",
                                        section: "A",
                                        email: ""

                                    });

                                }}

                            >

                                Cancel

                            </button>

                        )}

                    </form>


                    {/* Student records */}

                    <h2>
                        Student Records
                    </h2>


                    <div className="filters">

                        <input

                            placeholder="Search by ID or name"

                            value={filters.search}

                            onChange={e =>
                                change("search", e.target.value)
                            }

                        />


                        <input

                            placeholder="Department filter"

                            value={
                                filters.department === "All"
                                    ? ""
                                    : filters.department
                            }

                            onChange={e =>
                                change(
                                    "department",
                                    e.target.value || "All"
                                )
                            }

                        />


                        <select

                            value={filters.semester}

                            onChange={e =>
                                change("semester", e.target.value)
                            }

                        >

                            <option>All</option>

                            {["1","2","3","4","5","6","7","8"].map(x => (

                                <option key={x}>
                                    {x}
                                </option>

                            ))}

                        </select>


                        <select

                            value={filters.section}

                            onChange={e =>
                                change("section", e.target.value)
                            }

                        >

                            <option>All</option>

                            {["A","B","C","D"].map(x => (

                                <option key={x}>
                                    {x}
                                </option>

                            ))}

                        </select>


                        <button
                            onClick={() => dispatch(resetFilters())}
                        >
                            Clear filters
                        </button>

                    </div>


                    <div className="table-wrap">

                        <table>

                            <thead>

                                <tr>

                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Department</th>
                                    <th>Semester</th>
                                    <th>Section</th>
                                    <th>Email</th>
                                    <th>Actions</th>

                                </tr>

                            </thead>


                            <tbody>

                                {visibleStudents.map(s => (

                                    <tr key={s.id}>

                                        <td>{s.id}</td>

                                        <td>{s.name}</td>

                                        <td>{s.department}</td>

                                        <td>{s.semester}</td>

                                        <td>{s.section}</td>

                                        <td>{s.email}</td>

                                        <td>

                                            <button
                                                onClick={() => editStudent(s)}
                                            >
                                                Edit
                                            </button>


                                            <button

                                                className="danger"

                                                onClick={() =>
                                                    dispatch(deleteStudent(s.id))
                                                }

                                            >
                                                Delete
                                            </button>

                                        </td>

                                    </tr>

                                ))}


                                {!visibleStudents.length && (

                                    <tr>

                                        <td colSpan="7">
                                            No students found.
                                        </td>

                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>


                    <small>

                        {studentStatus === "loading"

                            ? "Loading students from mock API..."

                            : `${visibleStudents.length} student(s) displayed`

                        }

                    </small>

                </section>

            )}


            {/* ATTENDANCE MANAGEMENT */}

            {tab === "Attendance" && (

                <section>

                    <h2>
                        Mark Attendance
                    </h2>


                    <div className="filters">

                        <label>

                            Date

                            <input

                                type="date"

                                value={filters.date}

                                onChange={e =>
                                    change("date", e.target.value)
                                }

                            />

                        </label>


                        <label>

                            Subject

                            <select

                                value={filters.subject}

                                onChange={e =>
                                    change("subject", e.target.value)
                                }

                            >

                                {subjects.map(s => (

                                    <option key={s}>
                                        {s}
                                    </option>

                                ))}

                            </select>

                        </label>


                        <label>

                            Semester

                            <select

                                value={
                                    filters.semester === "All"
                                        ? "1"
                                        : filters.semester
                                }

                                onChange={e =>
                                    change("semester", e.target.value)
                                }

                            >

                                {["1","2","3","4","5","6","7","8"].map(s => (

                                    <option key={s}>
                                        {s}
                                    </option>

                                ))}

                            </select>

                        </label>


                        <label>

                            Section

                            <select

                                value={
                                    filters.section === "All"
                                        ? "A"
                                        : filters.section
                                }

                                onChange={e =>
                                    change("section", e.target.value)
                                }

                            >

                                {["A","B","C","D"].map(s => (

                                    <option key={s}>
                                        {s}
                                    </option>

                                ))}

                            </select>

                        </label>

                    </div>


                    <div className="table-wrap">

                        <table>

                            <thead>

                                <tr>

                                    <th>Student ID</th>
                                    <th>Name</th>
                                    <th>Attendance status</th>

                                </tr>

                            </thead>


                            <tbody>

                                {selectedClass.map(s => (

                                    <tr key={s.id}>

                                        <td>{s.id}</td>

                                        <td>{s.name}</td>

                                        <td>

                                            <select

                                                value={
                                                    marks[s.id] ||
                                                    currentMarks[s.id] ||
                                                    "P"
                                                }

                                                onChange={e =>

                                                    setMarks(old => ({

                                                        ...old,

                                                        [s.id]: e.target.value

                                                    }))

                                                }

                                            >

                                                {statuses.map(st => (

                                                    <option
                                                        value={st.value}
                                                        key={st.value}
                                                    >
                                                        {st.label}
                                                    </option>

                                                ))}

                                            </select>

                                        </td>

                                    </tr>

                                ))}


                                {!selectedClass.length && (

                                    <tr>

                                        <td colSpan="3">

                                            No students are registered in this class.

                                        </td>

                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>


                    <button

                        className="primary"

                        onClick={recordAttendance}

                    >
                        Mark / Update Attendance
                    </button>


                    <button onClick={saveAll}>
                        Save Attendance
                    </button>


                    <p className="muted">

                        Duplicate entries for the same student,
                        subject and date are updated instead of duplicated.

                    </p>


                    <h3>
                        Attendance entries ({attendance.length})
                    </h3>


                    <div className="table-wrap">

                        <table>

                            <thead>

                                <tr>

                                    <th>Date</th>
                                    <th>Student</th>
                                    <th>Subject</th>
                                    <th>Status</th>
                                    <th>Action</th>

                                </tr>

                            </thead>


                            <tbody>

                                {attendance

                                    .slice()

                                    .sort((a, b) =>
                                        b.date.localeCompare(a.date)
                                    )

                                    .map(r => (

                                        <tr key={r.id}>

                                            <td>{r.date}</td>

                                            <td>

                                                {students.find(
                                                    s => s.id === r.studentId
                                                )?.name || r.studentId}

                                            </td>

                                            <td>{r.subject}</td>

                                            <td>

                                                {statuses.find(
                                                    s => s.value === r.status
                                                )?.label || r.status}

                                            </td>

                                            <td>

                                                <button

                                                    className="danger"

                                                    onClick={() =>
                                                        dispatch(deleteAttendance(r.id))
                                                    }

                                                >
                                                    Delete
                                                </button>

                                            </td>

                                        </tr>

                                    ))}

                            </tbody>

                        </table>

                    </div>


                    {attendanceStatus === "loading" && (

                        <p>Saving attendance...</p>

                    )}

                </section>

            )}


            {/* REPORTS */}

            {tab === "Reports" && (

                <section>

                    <h2>
                        Attendance Reports
                    </h2>


                    {/* Summary cards */}

                    <div className="stats">

                        <div>

                            <strong>{summary.total}</strong>

                            <span>Total records</span>

                        </div>


                        <div>

                            <strong>{summary.present}</strong>

                            <span>Present (P, PL, E)</span>

                        </div>


                        <div>

                            <strong>{summary.absent}</strong>

                            <span>Absent</span>

                        </div>


                        <div>

                            <strong>{summary.late}</strong>

                            <span>Internship placed</span>

                        </div>


                        <div>

                            <strong>{summary.official}</strong>

                            <span>Official engagement</span>

                        </div>

                    </div>


                    {/* Report filters */}

                    <div className="filters">

                        <label>

                            Student

                            <select

                                value={filters.reportStudent}

                                onChange={e =>
                                    change("reportStudent", e.target.value)
                                }

                            >

                                <option>All</option>

                                {students.map(s => (

                                    <option
                                        value={s.id}
                                        key={s.id}
                                    >
                                        {s.name}
                                    </option>

                                ))}

                            </select>

                        </label>


                        <label>

                            Subject

                            <select

                                value={filters.reportSubject}

                                onChange={e =>
                                    change("reportSubject", e.target.value)
                                }

                            >

                                <option>All</option>

                                {subjects.map(s => (

                                    <option key={s}>
                                        {s}
                                    </option>

                                ))}

                            </select>

                        </label>


                        <label>

                            From

                            <input

                                type="date"

                                value={filters.fromDate}

                                onChange={e =>
                                    change("fromDate", e.target.value)
                                }

                            />

                        </label>


                        <label>

                            To

                            <input

                                type="date"

                                value={filters.toDate}

                                onChange={e =>
                                    change("toDate", e.target.value)
                                }

                            />

                        </label>


                        <label>

                            Low attendance threshold (%)

                            <input

                                type="number"

                                min="0"

                                max="100"

                                value={filters.threshold}

                                onChange={e =>
                                    change("threshold", Number(e.target.value))
                                }

                            />

                        </label>


                        <button onClick={exportCSV}>
                            Export CSV
                        </button>

                    </div>


                    {/* Individual attendance */}

                    <h3>
                        Individual attendance percentage
                    </h3>


                    <div className="table-wrap">

                        <table>

                            <thead>

                                <tr>

                                    <th>Student</th>
                                    <th>Total classes</th>
                                    <th>Present</th>
                                    <th>Absent</th>
                                    <th>Attendance %</th>
                                    <th>Alert</th>

                                </tr>

                            </thead>


                            <tbody>

                                {report.map(s => (

                                    <tr key={s.id}>

                                        <td>{s.name}</td>

                                        <td>{s.total}</td>

                                        <td>{s.present}</td>

                                        <td>{s.absent}</td>

                                        <td>

                                            {s.total
                                                ? `${s.percentage}%`
                                                : "N/A"}

                                        </td>

                                        <td>

                                            {s.total &&
                                            s.percentage < filters.threshold

                                                ? <span className="low">
                                                    Below threshold
                                                  </span>

                                                : "-"

                                            }

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>


                    {/* Charts */}

                    <div className="charts">


                        <div className="chart">

                            <h3>
                                Student attendance percentage
                            </h3>


                            <ResponsiveContainer
                                width="100%"
                                height={260}
                            >

                                <BarChart data={chartData}>

                                    <XAxis dataKey="name" />

                                    <YAxis domain={[0, 100]} />

                                    <Tooltip />

                                    <Bar
                                        dataKey="percentage"
                                        fill="#2878d0"
                                    />

                                </BarChart>

                            </ResponsiveContainer>

                        </div>


                        <div className="chart">

                            <h3>
                                Present and absent records
                            </h3>


                            <ResponsiveContainer
                                width="100%"
                                height={260}
                            >

                                <PieChart>

                                    <Pie

                                        data={pieData}

                                        dataKey="value"

                                        nameKey="name"

                                        outerRadius={85}

                                        label

                                    >

                                        {pieData.map((entry, index) => (

                                            <Cell

                                                key={entry.name}

                                                fill={
                                                    index === 0
                                                        ? "#269b69"
                                                        : "#df5b5b"
                                                }

                                            />

                                        ))}

                                    </Pie>


                                    <Tooltip />

                                    <Legend />

                                </PieChart>

                            </ResponsiveContainer>

                        </div>

                    </div>


                    <p className="muted">

                        Daily and monthly reports are generated by
                        selecting a date range. Use the same filters
                        to view a single student or subject.

                    </p>

                </section>

            )}


            <footer>

                Student Attendance Management System
                · Redux Toolkit

            </footer>

        </div>

    );

}


export default App;