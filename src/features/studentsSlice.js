import {
    createSlice,
    createAsyncThunk,
    nanoid
} from "@reduxjs/toolkit";


const initialStudents = [

    {
        id: "STU001",
        name: "Aarav Das",
        department: "Computer Science",
        semester: "5",
        section: "A",
        email: "aarav@example.com"
    },

    {
        id: "STU002",
        name: "Mira Sen",
        department: "Information Technology",
        semester: "5",
        section: "A",
        email: "mira@example.com"
    },

    {
        id: "STU003",
        name: "Rohan Roy",
        department: "Computer Science",
        semester: "3",
        section: "B",
        email: "rohan@example.com"
    },

    {
        id: "STU004",
        name: "Ananya Dey",
        department: "Electronics",
        semester: "5",
        section: "A",
        email: "ananya@example.com"
    }

];


// Async Thunk
export const fetchStudents = createAsyncThunk(

    "students/fetchStudents",

    async () => {

        await new Promise(resolve =>
            setTimeout(resolve, 350)
        );

        const saved = localStorage.getItem(
            "attendance_students"
        );

        return saved
            ? JSON.parse(saved)
            : initialStudents;

    }

);


const studentsSlice = createSlice({

    name: "students",

    initialState: {

        records: initialStudents,

        status: "idle",

        error: null

    },

    reducers: {

        addStudent: {

            reducer(state, action) {

                state.records.push(action.payload);

            },

            prepare(student) {

                return {

                    payload: {

                        ...student,

                        id: student.id ||
                            `STU-${nanoid(6).toUpperCase()}`

                    }

                };

            }

        },


        updateStudent(state, action) {

            const index = state.records.findIndex(

                s => s.id === action.payload.id

            );

            if (index !== -1) {

                state.records[index] = action.payload;

            }

        },


        deleteStudent(state, action) {

            state.records = state.records.filter(

                s => s.id !== action.payload

            );

        }

    },


    extraReducers: builder => {

        builder

            .addCase(fetchStudents.pending, state => {

                state.status = "loading";

                state.error = null;

            })


            .addCase(fetchStudents.fulfilled, (state, action) => {

                state.status = "succeeded";

                state.records = action.payload;

            })


            .addCase(fetchStudents.rejected, (state, action) => {

                state.status = "failed";

                state.error = action.error.message;

            });

    }

});


export const {
    addStudent,
    updateStudent,
    deleteStudent
} = studentsSlice.actions;


export default studentsSlice.reducer;