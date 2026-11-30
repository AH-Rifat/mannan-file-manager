import { FolderPlus, Upload } from "lucide-react";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
    return (
        <div className="min-h-screen">
            <Navbar />

            <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
                <div className="grid grid-cols-2 gap-3 sm:flex sm:justify-end">
                    <Button variant="outline">
                        <FolderPlus />
                        Create Folder
                    </Button>
                    <Button>
                        <Upload />
                        Upload
                    </Button>
                </div>
            </main>
        </div>
    );
}
