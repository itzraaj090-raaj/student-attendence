import {
    describe,
    it,
    expect
} from "vitest";

import reducer, {
    markAttendance
} from "./attendanceSlice";


describe("attendance reducer", () => {

    it("updates rather than duplicates attendance", () => {

        const first = {

            studentId: "S1",

            subject: "Maths",

            date: "2026-12-01",

            status: "P"

        };


        let state = reducer(

            undefined,

            markAttendance(first)

        );


        state = reducer(

            state,

            markAttendance({

                ...first,

                status: "A"

            })

        );


        expect(state.records).toHaveLength(1);

        expect(state.records[0].status).toBe("A");

    });

});