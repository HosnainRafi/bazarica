import { createSlice } from "@reduxjs/toolkit";


const initialState = {
  selectedCartIds: []
};

const checkoutSlice = createSlice({
  name: "checkout",
  initialState,
  reducers: {
    setSelectedCartIds: (state, action) => {
      state.selectedCartIds = action.payload;
    },
    clearSelectedCartIds: (state) => {
      state.selectedCartIds = [];
    }
  }
});

export const { setSelectedCartIds, clearSelectedCartIds } =
  checkoutSlice.actions;

export default checkoutSlice.reducer;