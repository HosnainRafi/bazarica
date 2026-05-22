import { combineReducers, configureStore } from '@reduxjs/toolkit';
import cartReducer from "./slices/cartApi/cartSlices";
import authReducer from "./slices/authSlices";
import addressReducer from "./slices/addressSlice";
import { baseApi } from './api/baseApi';
import { persistStore, persistReducer } from 'redux-persist'
import storage from 'redux-persist/lib/storage'
import checkoutReducer from "./slices/checkoutSlice";

// combine reducers
const rootReducer = combineReducers({
    [baseApi.reducerPath]: baseApi.reducer,
    cart: cartReducer,
    auth: authReducer,
    address: addressReducer,
    checkout: checkoutReducer,
});
const persistConfig = {
    key: "root",
    storage,
    whitelist: ["cart", "auth", "checkout", "address"], 
}; 
// persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({
    reducer: persistedReducer,
    

    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false
        }).concat(baseApi.middleware),
})
// persistor
export const persistor = persistStore(store);
export default store;