// app/stays/page.tsx
// Stays is not part of the first launch, so this route shows the coming soon page.
// When Stays is ready, replace this file with the real listing page.
import type { Metadata } from "next";
// import ComingSoon from "@/components/common/ComingSoon";
import ComingSoon from "@/components/common/CommingSoon";

export const metadata: Metadata = {
    title: "Stays - Coming soon | Manzilein",
};

export default function StaysPage() {
    return (
        <ComingSoon
            feature="Stays"
            description="Verified homestays run by local hosts are coming soon. For now, explore our quick group getaways."
        />
    );
}