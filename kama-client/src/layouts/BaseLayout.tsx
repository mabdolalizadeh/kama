import { useEffect, type ReactNode } from "react";

interface baseLayoutInt {
    title?: string;
    children: ReactNode
}

export default function BaseLayout({title, children}:baseLayoutInt) {
    useEffect(() => {
        if (!title) return;

        const prevTitle = document.title;
        document.title = `title | ${prevTitle}`
    }, [title]);

    return (
        <div
            className="w-full min-h-screen flex flex-col justify-center items-center m-0"
        >
            {children}
        </div>
    )
}