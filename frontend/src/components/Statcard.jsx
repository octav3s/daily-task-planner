
function StatCard({ title, count, icon, color }) {
  return (
    <div className={`stat-card ${color}`}>

      <div className="stat-icon">
        {icon}
      </div>

      <div className="stat-info">
        <p>{title}</p>
        <h2>{count}</h2>
      </div>

    </div>
  );
}

export default StatCard;
