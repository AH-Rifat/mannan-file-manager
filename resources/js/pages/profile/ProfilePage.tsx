import { useAuth } from "@/context/AuthContext";
import PageLayout from "@/components/PageLayout";
import DeleteAccountCard from "@/pages/profile/components/DeleteAccountCard";
import DetailsCard from "@/pages/profile/components/DetailsCard";
import PhotoCard from "@/pages/profile/components/PhotoCard";

export default function ProfilePage() {
    const { user } = useAuth();

    if (user === null) {
        return null;
    }

    return (
        <PageLayout
            title="My Profile"
            description="Manage your photo and personal information."
        >
            <PhotoCard user={user} />
            <DetailsCard user={user} />
            <DeleteAccountCard />
        </PageLayout>
    );
}
