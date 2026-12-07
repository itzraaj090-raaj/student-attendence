import { configureStore } from "@reduxjs/toolkit";

import studentsReducer
    from "./features/studentsSlice";

import attendanceReducer
    from "./features/attendanceSlice";

import filtersReducer
    from "./features/filtersSlice";


const loggerMiddleware = () => next => action => {

    console.log("Redux action:", action.type, action.payload ?? "");

    return next(action);
};


export const store = configureStore({

    reducer: {

        students: studentsReducer,

        attendance: attendanceReducer,

        filters: filtersReducer

    },

    middleware: getDefaultMiddleware =>
        getDefaultMiddleware().concat(loggerMiddleware)

});