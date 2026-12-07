import {
    describe,
    it,
    expect
} from "vitest";

import reducer, {
    addStudent,
    deleteStudent
} from "./studentsSlice";


describe("students reducer", () => {

    it("adds a student", () => {

        const state = reducer(

            undefined,

            addStudent({

                id: "S1",

                name: "Test Student"

            })

        );


        expect(

            state.records.some(s => s.id === "S1")

        ).toBe(true);

    });


    it("deletes a student", () => {

        const initial = {

            records: [{ id: "S1" }],

            status: "idle",

            error: null

        };


        const state = reducer(

            initial,

            deleteStudent("S1")

        );


        expect(state.records).toHaveLength(0);

    });

});