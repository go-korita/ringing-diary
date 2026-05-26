type TabHeaderProps = {
  title: string;
  subtitle: string;
  className?: string;
};

export function TabHeader({ title, subtitle, className = "" }: TabHeaderProps) {
  return (
    <div className={`tab-header ${className}`.trim()}>
      <p className="tab-header-title">{title}</p>
      <p className="tab-header-subtitle">{subtitle}</p>
    </div>
  );
}
