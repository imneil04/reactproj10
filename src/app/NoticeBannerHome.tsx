import { Info, ChevronDown } from "lucide-react";

export default function NoticeBannerHome() {

    return (
        <>
            <section className="px-6 py-8">
                <details className="group mx-auto max-w-5xl rounded-2xl border border-emerald-200 bg-emerald-50">
                    <summary className="flex cursor-pointer list-none items-center gap-4 p-6 [&::-webkit-details-marker]:hidden">
                        <Info className="h-6 w-6 shrink-0 text-emerald-700" />
                        <h3 className="flex-1 font-semibold text-emerald-900">Portfolio Demonstration</h3>
                        <ChevronDown className="h-5 w-5 shrink-0 text-emerald-700 transition-transform group-open:rotate-180" />
                    </summary>

                    <div className="px-6 pb-6 pl-16 text-sm leading-6 text-slate-700 group-open:animate-dropdown motion-reduce:animate-none">
                        <p>
                            This SaaS shift management web application showcases a modern website experience
                            built with React, Next.js, TypeScript, Tailwind CSS, Supabase (Backend), and AI-assisted development.
                        </p>
                        <ul className="mt-2 list-inside list-disc">
                            <li>Responsive Layout</li>
                            <li>Component-based Architecture</li>
                            <li>Reusable Cards</li>
                            <li>API Integrations</li>
                            <li>Modern Component Animations</li>
                            <li>Authentication & RBAC Permissions</li>
                        </ul>
                    </div>
                </details>
            </section>
        </>
    );
}