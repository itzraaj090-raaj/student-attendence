import {
    createSlice,
    createAsyncThunk,
    nanoid
} from "@reduxjs/toolkit";


// Async Thunk
export const saveAttendance = createAsyncThunk(

    "attendance/saveAttendance",

    async (records) => {

        await new Promise(resolve =>
            setTimeout(resolve, 400)
        );

        localStorage.setItem(
            "attendance_records",
            JSON.stringify(records)
        );

        return records;

    }

);


const attendanceSlice = createSlice({

    name: "attendance",

    initialState: {

        records: [],

        status: "idle",

        error: null

    },


    reducers: {

        markAttendance: {

            reducer(state, action) {

                const item = action.payload;

                const index = state.records.findIndex(r =>

                    r.studentId === item.studentId &&

                    r.subject === item.subject &&

                    r.date === item.date

                );


                if (index >= 0) {

                    state.records[index] = item;

                } else {

                    state.records.push(item);

                }

            },


            prepare(data) {

                return {

                    payload: {

                        ...data,

                        id: data.id || nanoid()

                    }

                };

            }

        },


        updateAttendance(state, action) {

            const index = state.records.findIndex(

                r => r.id === action.payload.id

            );

            if (index !== -1) {

                state.records[index] = action.payload;

            }

        },


        deleteAttendance(state, action) {

            state.records = state.records.filter(

                r => r.id !== action.payload

            );

        },


        loadSavedAttendance(state, action) {

            state.records = action.payload || [];

        }

    },


    extraReducers: builder => {

        builder

            .addCase(saveAttendance.pending, state => {

                state.status = "loading";

                state.error = null;

            })


            .addCase(saveAttendance.fulfilled, (state, action) => {

                state.status = "succeeded";

                state.records = action.payload;

            })


            .addCase(saveAttendance.rejected, (state, action) => {

                state.status = "failed";

                state.error = action.error.message;

            });

    }

});


export const {

    markAttendance,

    updateAttendance,

    deleteAttendance,

    loadSavedAttendance

} = attendanceSlice.actions;


export default attendanceSlice.reducer;