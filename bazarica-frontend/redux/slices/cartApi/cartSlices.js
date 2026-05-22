import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    items: [],
    count: 0,
}

export const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        setCart: (state, action) => {
            state.items = action.payload;
            state.count = action.payload.length;
        },
        addToCart: (state, action) => {
            state.items.push(action.payload);
            state.count += 1;
        },
        clearCart: (state) => {
            state.items = [];
            state.count = 0;
        },
        removeFromCart(state, action) {
            state.items = state.items.filter(item => item.productId !== action.payload);
            state.count -= 1;
        },
    },
})

export const { setCart, addToCart, clearCart, removeFromCart } = cartSlice.actions;
export default cartSlice.reducer;