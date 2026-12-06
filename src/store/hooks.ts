import { useDispatch, useSelector } from 'react-redux';

import type { AppDispatch, RootState } from './store.types';

/** `useDispatch` typed for the app (thunks return their results). */
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();

/** `useSelector` typed with the app's RootState. */
export const useAppSelector = useSelector.withTypes<RootState>();
