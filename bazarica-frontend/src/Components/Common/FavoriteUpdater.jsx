'use client';

import { useEffect } from "react";
import { useGetFavoritesQuery } from "../../../redux/api/favoriteApi";
import { useDispatch, useSelector } from "react-redux";
import { setFavorites } from "../../../redux/slices/favoritesSlice/favoritesSlice";

const FavoriteUpdater = () => {
  const dispatch = useDispatch();

  // Get user email from auth slice
  const userEmail = useSelector(state => state.auth?.user?.email);

  // RTK Query
  const { data: favorites = [] } = useGetFavoritesQuery(
    { userEmail },
    { skip: !userEmail }
  );

  // Update favorites slice when data changes
  useEffect(() => {
    if (favorites) {
      dispatch(setFavorites(favorites));
    }
  }, [favorites, dispatch]);

  return null; // UI কিছু render করবে না
};

export default FavoriteUpdater;
