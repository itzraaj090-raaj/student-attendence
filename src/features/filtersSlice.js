import { createSlice } from "@reduxjs/toolkit";


const filtersSlice = createSlice({

    name: "filters",

    initialState: {

        search: "",

        department: "All",

        semester: "All",

        section: "All",

        date: new Date().toISOString().slice(0, 10),

        subject: "Mathematics",

        threshold: 45,

        reportStudent: "All",

        reportSubject: "All",

        fromDate: "",

        toDate: ""

    },


    reducers: {

        setFilter(state, action) {

            state[action.payload.key] =
                action.payload.value;

        },


        resetFilters(state) {

            state.search = "";

            state.department = "All";

            state.semester = "All";

            state.section = "All";

            state.reportStudent = "All";

            state.reportSubject = "All";

            state.fromDate = "";

            state.toDate = "";

        }

    }

});


export const {
    setFilter,
    resetFilters
} = filtersSlice.actions;


export default filtersSlice.reducer;