import {configureStore} from '@reduxjs/toolkit';

const store = configureStore({
  reducer: {
    enquiry: enquiryReducer,
  },
});

export default store;
