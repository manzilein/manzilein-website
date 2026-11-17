// app/lib/redux/provider.tsx
"use client";

import { useRef } from "react";
import { Provider } from "react-redux";
import { makeStore, AppStore } from "./store";
import AuthInitializer from "./authInitilizer";

export default function StoreProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    // Lazily initialize the store only on the client.
    // On the server, this remains null.
    const storeRef = useRef<AppStore | null>(null);
    if (storeRef.current === null) {
        storeRef.current = makeStore();
    }

    // If we are on the server (store is null), just render children.
    // This avoids Math.random() during prerender.
    // The Header will handle its own "not mounted" state.
    if (!storeRef.current) {
        return <>{children}</>;
    }

    return (<Provider store={storeRef.current}>
        <AuthInitializer />
        {children}
    </Provider>

    );
}