import {configureStore} from '@reduxjs/toolkit';
import cartReducer from './slices/cartReducer';

const store = configureStore({
  reducer: {
    cart: cartReducer,
  },
});

export default store;
