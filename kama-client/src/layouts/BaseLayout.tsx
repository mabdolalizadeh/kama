import { useEffect, type ReactNode } from "react";
import { cn } from "../utils/cn";

interface baseLayoutInt {
    title?: string;
    children: ReactNode;
    className?:string;
}

export default function BaseLayout({title, children, className}:baseLayoutInt) {
    useEffect(() => {
        if (!title) return;

        const prevTitle = document.title;
        document.title = `title | ${prevTitle}`
    }, [title]);

    return (
        <div
            className={cn("w-full min-h-screen flex flex-col justify-center items-center m-0", className)}
        >
            {children}
        </div>
    )
}