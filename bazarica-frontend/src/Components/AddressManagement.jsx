"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import LocationSelector from "./PathaoLocation/PathaoLocation";
import {
  useCreateAddressMutation,
  useDeleteAddressMutation,
  useGetUserAddressesQuery,
  useUpdateAddressMutation,
} from "../../redux/slices/addressApi/addressApi";
import {
  setAddressList,
  setSelectedAddress,
  setAddressError,
  setAddressLoading,
} from "../../redux/slices/addressSlice";
import { useSession } from "next-auth/react";

export default function AddressManagement({ onAddressSelected }) {
  const dispatch = useDispatch();
  const selectedAddress = useSelector(
    (state) => state.address?.selectedAddress,
  );
  const [showForm, setShowForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [locationData, setLocationData] = useState(null);
  const [formMessage, setFormMessage] = useState("");
  const { data: session } = useSession();
  //console.log("Session in AddressManagement:", session);
  const {
    register,
    setValue,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      phone: "",
      addressLine: "",
      isDefault: false,
    },
  });

  const {
    data: addresses = [],
    isLoading: isAddressesLoading,
    isError: isAddressesError,
    refetch,
  } = useGetUserAddressesQuery();

  const [createAddress, { isLoading: creatingAddress }] =
    useCreateAddressMutation();
  const [updateAddress, { isLoading: updatingAddress }] =
    useUpdateAddressMutation();
  const [deleteAddress, { isLoading: deletingAddress }] =
    useDeleteAddressMutation();

  useEffect(() => {
    dispatch(setAddressLoading(false));
    if (isAddressesLoading) {
      dispatch(setAddressLoading(true));
    }
    if (isAddressesError) {
      dispatch(setAddressError("Could not load addresses"));
    }
  }, [isAddressesLoading, isAddressesError, dispatch]);

  useEffect(() => {
    if (!addresses) return;

    dispatch(setAddressList(addresses));

    if (addresses.length === 0) {
      dispatch(setSelectedAddress(null));
      return;
    }

    //  already selected থাকলে কিছু করবো না
    if (selectedAddress) return;

    const defaultAddress = addresses.find((a) => a.isDefault);
    const selected = defaultAddress || addresses[0];

    dispatch(setSelectedAddress(selected));
    onAddressSelected?.(selected);
  }, [addresses, dispatch, onAddressSelected, selectedAddress]);

  useEffect(() => {
    if (!selectedAddress) return;
    setValue("name", selectedAddress.name || "");
    setValue("phone", selectedAddress.phone || "");
    setValue("addressLine", selectedAddress.addressLine || "");
    setValue("isDefault", !!selectedAddress.isDefault);
    setLocationData({
      city_id: selectedAddress.city_id,
      city_name: selectedAddress.city_name,
      zone_id: selectedAddress.zone_id,
      zone_name: selectedAddress.zone_name,
      area_id: selectedAddress.area_id,
      area_name: selectedAddress.area_name,
    });
  }, [selectedAddress, setValue]);

  const handleSelectAddress = (address) => {
    dispatch(setSelectedAddress(address));
    onAddressSelected?.(address);
  };

  const openNewAddressForm = () => {
    setEditingAddressId(null);
    setShowForm(true);
    setLocationData(null);
    reset({ name: "", phone: "", addressLine: "", isDefault: false });
    setFormMessage("");
  };

  const openEditAddress = (address) => {
    setEditingAddressId(address._id);
    setShowForm(true);
    setFormMessage("");
    setValue("name", address.name || "");
    setValue("phone", address.phone || "");
    setValue("addressLine", address.addressLine || "");
    setValue("isDefault", !!address.isDefault);
    setLocationData({
      city_id: address.city_id,
      city_name: address.city_name,
      zone_id: address.zone_id,
      zone_name: address.zone_name,
      area_id: address.area_id,
      area_name: address.area_name,
    });
  };

  const onSubmit = async (formData) => {
    // console.log("Submitting address with location:", formData, locationData);
    if (!locationData?.city_id || !locationData?.area_id) {
      setFormMessage("Please select your city, zone, and area.");
      return;
    }

    const payload = {
      name: formData.name,
      phone: formData.phone,

      addressLine: formData.addressLine,
      isDefault: formData.isDefault || false,
      ...locationData,
    };

    try {
      if (editingAddressId) {
        await updateAddress({
          addressId: editingAddressId,
          data: payload,
        }).unwrap();
        setFormMessage("Address updated successfully.");
      } else {
        console.log("Creating address with payload:", payload);
        await createAddress(payload).unwrap();
        setFormMessage("Address saved successfully.");
      }
      setShowForm(false);
      setEditingAddressId(null);
      reset({ name: "", phone: "", addressLine: "", isDefault: false });
      setLocationData(null);
      refetch();
    } catch (err) {
      console.error(err);
      setFormMessage("Address save failed. Please try again.");
    }
  };

  const onDeleteAddress = async (addressId) => {
    if (!window.confirm("Delete this address?")) return;
    try {
      await deleteAddress(addressId).unwrap();
      if (selectedAddress?._id === addressId) {
        dispatch(setSelectedAddress(null));
      }
      setFormMessage("Address deleted.");
      refetch();
    } catch (err) {
      setFormMessage("Could not delete address.");
    }
  };

  const hasAddresses = addresses && addresses.length > 0;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 md:p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-lg font-bold">Saved Addresses</h3>
          <p className="text-sm text-slate-500">
            Use your saved address for faster checkout.
          </p>
        </div>
        <button
          type="button"
          onClick={openNewAddressForm}
          className="bg-primary text-white px-3 py-2 rounded-lg text-xs font-semibold hover:bg-primary/90"
        >
          + Add Address
        </button>
      </div>

      {isAddressesLoading ? (
        <div className="p-3 bg-slate-50 text-slate-600 rounded-lg">
          Loading addresses...
        </div>
      ) : isAddressesError ? (
        <div className="p-3 bg-rose-50 text-rose-700 rounded-lg">
          Could not load addresses. Try again.
        </div>
      ) : !hasAddresses ? (
        <div className="p-3 bg-yellow-50 rounded-lg text-slate-700">
          No saved address found. Please add one.
        </div>
      ) : (
        <div className="space-y-2 mb-4">
          {addresses.map((address) => (
            <div
              key={address._id}
              className={`border rounded-xl p-3 ${selectedAddress?._id === address._id ? "border-primary/80 bg-primary/5" : "border-slate-200"}`}
            >
              <div className="flex justify-between items-start gap-2">
                <label className="flex items-start gap-2 flex-1 cursor-pointer">
                  <input
                    type="radio"
                    name="selectedAddress"
                    className="mt-1"
                    checked={selectedAddress?._id === address._id}
                    onChange={() => handleSelectAddress(address)}
                  />
                  <div>
                    <div className="font-semibold text-slate-700">
                      {address.name} • {address.phone}
                    </div>
                    <div className="text-xs text-slate-500">
                      {address.city_name}, {address.city_id},{address.zone_name}
                      , {address.area_name}
                    </div>
                    <div className="text-xs text-slate-500">
                      {address.addressLine}
                    </div>
                    {address.isDefault && (
                      <div className="text-[11px] mt-1 inline-block px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                        Default
                      </div>
                    )}
                  </div>
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditAddress(address)}
                    className="text-xs px-2 py-1 rounded-md border border-slate-200 hover:bg-slate-50"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteAddress(address._id)}
                    className="text-xs px-2 py-1 rounded-md border border-rose-200 text-rose-600 hover:bg-rose-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="border border-slate-200 rounded-xl p-3 bg-slate-50">
          <div className="flex justify-between items-center mb-2">
            <h4 className="text-sm font-semibold">
              {editingAddressId ? "Edit Address" : "Add Address"}
            </h4>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingAddressId(null);
                setFormMessage("");
              }}
              className="text-xs text-slate-500 hover:text-slate-700"
            >
              Cancel
            </button>
          </div>
          <div className="space-y-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-semibold text-slate-600">
                  Full Name
                </label>
                <input
                 
                  {...register("name", {
                    required: "Name required",
                    minLength: {
                      value: 3,
                      message: "Name cannot contain  less then 3 letter",
                    },
                  })}
                  className="w-full p-2 border rounded-md"
                />
                {errors.name && (
                  <p className="text-xs text-rose-500">{errors.name.message}</p>
                )}
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">
                  Phone
                </label>
                <input
                  {...register("phone", {
                    required: "Phone required",
                    pattern: {
                      value: /^[0-9]{11}$/,
                      message:
                        "Phone must be exactly 11 digits, no spaces or hyphens",
                    },
                  })}
                  className="w-full p-2 border rounded-md"
                />
                {errors.phone && (
                  <p className="text-xs text-rose-500">
                    {errors.phone.message}
                  </p>
                )}
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">
                Address Line
              </label>
              <textarea
                {...register("addressLine", {
                  required: "Address required",
                  minLength: {
                    value: 10,
                    message: "Address must be at least 10 characters",
                  },
                  maxLength: {
                    value: 220,
                    message: "Address cannot exceed 220 characters",
                  },
                  
                })}
                className="w-full p-2 border rounded-md min-h-[90px]"
              />
              {errors.addressLine && (
                <p className="text-xs text-rose-500">
                  {errors.addressLine.message}
                </p>
              )}
            </div>
            <div className="text-xs font-semibold text-slate-600">
              Choose Location
            </div>
            <LocationSelector
              onLocationChange={(value) => setLocationData(value)}
            />
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                {...register("isDefault")}
                id="isDefault"
              />
              <label htmlFor="isDefault" className="text-xs">
                Set as default address
              </label>
            </div>
            {formMessage && (
              <p className="text-xs text-slate-600">{formMessage}</p>
            )}
            <button
              type="button" //
              onClick={handleSubmit(onSubmit)}
              className="px-3 py-2 rounded-md bg-primary text-white text-sm font-semibold"
            >
              {editingAddressId
                ? updatingAddress
                  ? "Saving..."
                  : "Save Changes"
                : creatingAddress
                  ? "Saving..."
                  : "Save Address"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
