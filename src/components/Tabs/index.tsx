interface Tab {
  id: string;
  label: string;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (id: string) => void;
}

export default function Tabs({ tabs, activeTab, onChange }: TabsProps) {
  return (
    <nav className="flex items-center gap-1 sm:gap-2 px-4 sm:px-5 overflow-x-auto custom-scrollbar" aria-label="Tabs">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`whitespace-nowrap py-3.5 px-3 border-b-2 text-[13.5px] transition-all duration-150 ${
              isActive
                ? 'border-brand-red text-brand-red font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300 dark:text-slate-400 dark:hover:text-white font-medium'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}
