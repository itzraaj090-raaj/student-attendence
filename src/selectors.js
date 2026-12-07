import { createSelector } from "@reduxjs/toolkit";


// Filter students
export const selectFilteredStudents = createSelector(

    [
        state => state.students.records,
        state => state.filters
    ],

    (students, filters) => students.filter(s => {

        const q = filters.search.trim().toLowerCase();

        return (

            (!q ||
                s.id.toLowerCase().includes(q) ||
                s.name.toLowerCase().includes(q)
            ) &&

            (filters.department === "All" ||
                s.department === filters.department
            ) &&

            (filters.semester === "All" ||
                s.semester === filters.semester
            ) &&

            (filters.section === "All" ||
                s.section === filters.section
            )

        );

    })

);


// Attendance report
export const selectAttendanceReport = createSelector(

    [
        state => state.students.records,
        state => state.attendance.records,
        state => state.filters
    ],

    (students, records, filters) => {

        const filtered = records.filter(r =>

            (filters.reportStudent === "All" ||
                r.studentId === filters.reportStudent) &&

            (filters.reportSubject === "All" ||
                r.subject === filters.reportSubject) &&

            (!filters.fromDate ||
                r.date >= filters.fromDate) &&

            (!filters.toDate ||
                r.date <= filters.toDate)

        );


        return students.map(student => {

            const own = filtered.filter(

                r => r.studentId === student.id

            );

            const present = own.filter(

                r => ["P", "PL", "E"].includes(r.status)

            ).length;

            const absent = own.filter(

                r => r.status === "A"

            ).length;


            const percentage = own.length

                ? Math.round((present / own.length) * 100)

                : 0;


            return {

                ...student,

                total: own.length,

                present,

                absent,

                percentage,

                records: own

            };

        });

    }

);


// Attendance summary
export const selectAttendanceSummary = createSelector(

    [
        state => state.attendance.records
    ],

    records => ({

        total: records.length,

        present: records.filter(
            r => ["P", "PL", "E"].includes(r.status)
        ).length,

        absent: records.filter(
            r => r.status === "A"
        ).length,

        late: records.filter(
            r => r.status === "PL"
        ).length,

        official: records.filter(
            r => r.status === "E"
        ).length

    })

);