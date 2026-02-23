// src/components/admin/StatsCard.jsx
export default function StatsCard({
  title,
  value,
  icon: Icon,
  trend,
  color = "blue",
}) {
  const colorClasses = {
    blue: "from-blue-600 to-blue-500",
    green: "from-green-600 to-green-500",
    purple: "from-purple-600 to-purple-500",
    yellow: "from-yellow-500 to-yellow-400",
    red: "from-red-500 to-red-400",
  };

  return (
    <div className="bg-white p-3 md:p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all duration-300">
      <div className="flex items-center gap-3 md:justify-between">
        <div className="flex items-center gap-3">
          <div
            className={`p-2 md:p-3 rounded-lg bg-linear-to-br ${colorClasses[color]} text-white`}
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
        {trend !== undefined && (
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
}
