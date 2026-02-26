'use client';

import TopNavigation from '@/components/editor/TopNavigation';
import LeftSidebar from '@/components/editor/LeftSidebar';
import CanvasPreview from '@/components/editor/CanvasPreview';
import RightSidebar from '@/components/editor/RightSidebar';
import BottomPanel from '@/components/editor/BottomPanel';

export default function EditorPage() {
    return (
        <div className="flex flex-col h-screen w-screen overflow-hidden bg-zinc-950 select-none">
            {/* Top Navigation Bar */}
            <TopNavigation />

            {/* Main Workspace */}
            <div className="flex flex-1 overflow-hidden min-h-0">
                {/* Left Sidebar */}
                <LeftSidebar />

                {/* Canvas Preview - Center */}
                <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                    <CanvasPreview />
                </div>

                {/* Right Sidebar */}
                <RightSidebar />
            </div>

            {/* Bottom Timeline Panel */}
            <BottomPanel />
        </div>
    );
}
