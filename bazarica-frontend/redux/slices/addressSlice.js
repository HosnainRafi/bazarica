import { createSlice } from "@reduxjs/toolkit";

const getSelectedAddressFromStorage = () => {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("selectedAddress");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const initialState = {
  addressList: [],
  selectedAddress: getSelectedAddressFromStorage(),
  loading: false,
  error: null,
};

const addressSlice = createSlice({
  name: "address",
  initialState,
  reducers: {
    setAddressList(state, action) {
      state.addressList = action.payload;
      state.loading = false;
      state.error = null;
    },
    setSelectedAddress(state, action) {
      state.selectedAddress = action.payload;
      if (typeof window !== "undefined") {
        localStorage.setItem("selectedAddress", JSON.stringify(action.payload));
      }
    },
    setAddressLoading(state, action) {
      state.loading = action.payload;
    },
    setAddressError(state, action) {
      state.error = action.payload;
      state.loading = false;
    },
    clearSelectedAddress(state) {
      state.selectedAddress = null;
      if (typeof window !== "undefined") {
        localStorage.removeItem("selectedAddress");
      }
    },
    clearAddressList(state) {
      state.addressList = [];
    },
  },
});

export const {
  setAddressList,
  setSelectedAddress,
  setAddressLoading,
  setAddressError,
  clearSelectedAddress,
  clearAddressList,
} = addressSlice.actions;

export default addressSlice.reducer;
