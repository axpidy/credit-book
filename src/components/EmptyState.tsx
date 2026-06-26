import Link from "next/link";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
}

export default function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center border border-gray-200 dark:border-gray-700 mb-6">
        <Icon className="w-10 h-10 text-gray-400 dark:text-gray-500" />
      </div>
      <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2 text-center">{title}</h3>
      <p className="text-gray-500 dark:text-gray-400 text-sm max-w-xs text-center leading-relaxed">{description}</p>
      {action && (
        action.href ? (
          <Link
            href={action.href}
            className="btn-primary inline-flex items-center gap-2 py-3.5 px-6 mt-8 shadow-xl shadow-blue-500/20"
          >
            {action.label}
          </Link>
        ) : (
          <button
            onClick={action.onClick}
            className="btn-primary inline-flex items-center gap-2 py-3.5 px-6 mt-8 shadow-xl shadow-blue-500/20"
          >
            {action.label}
          </button>
        )
      )}
    </div>
  );
}
