"use client";

import { useEffect } from "react";
import { useAppDispatch } from "@/app/lib/redux/hooks";
import { checkAuth } from "@/app/lib/redux/features/auth/authSlice";

export default function AuthInitializer() {
    const dispatch = useAppDispatch();

    useEffect(() => {
        console.log("AuthInitializer: dispatching checkAuth"); //
        dispatch(checkAuth());
    }, [dispatch]);

    return null;
}