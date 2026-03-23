// src/components/admin/StatsCard.jsx
import { Link } from "react-router-dom";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon?: React.ElementType;
  trend?: number;
  color?: string;
  to?: string;
}

export default function StatsCard({
  title,
  value,
  icon: Icon,
  trend,
  color = "blue",
  to,
}: StatsCardProps) {
  const colorClasses: Record<string, string> = {
    primary: "from-primary-600 to-primary-500",
    blue: "from-primary-600 to-primary-500",
    green: "from-green-600 to-green-500",
    purple: "from-primary-700 to-primary-800",
    yellow: "from-primary-500 to-primary-400",
    red: "from-red-500 to-red-400",
  };

  const CardContent = (
    <div className={`bg-white p-3 md:p-6 rounded-xl shadow-sm border border-gray-200 transition-all duration-300 ${to ? 'hover:shadow-md hover:border-primary-200 cursor-pointer hover:-translate-y-1' : 'hover:shadow-md'}`}>
      <div className="flex items-center gap-3 md:justify-between">
        <div className="flex items-center gap-3">
          <div
            className={`p-2 md:p-3 rounded-lg bg-gradient-to-br ${colorClasses[color]} text-white`}
          >
            {Icon && <Icon className="h-4 w-4 md:h-6 md:w-6" />}
          </div>
          <div>
            <h3 className="text-base md:text-2xl font-bold text-gray-800">
              {value}
            </h3>
            <p className="text-xs md:text-sm text-gray-500">{title}</p>
          </div>
        </div>
        {trend !== undefined && trend !== 0 && (
          <span
            className={`ml-auto md:ml-0 text-xs md:text-sm font-medium ${trend > 0 ? "text-green-600" : "text-red-600"}`}
          >
            {trend > 0 ? "+" : ""}
            {trend}%
          </span>
        )}
      </div>
    </div>
  );

  if (to) {
    return <Link to={to} className="block">{CardContent}</Link>;
  }

  return CardContent;
}
