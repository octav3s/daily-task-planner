
import { Target } from "lucide-react";

function ProgressCard({ completed = 0, total = 0 }) {
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="content-card progress-card">

      <h2>
        <Target size={22} />
        Progress
      </h2>

      <div className="progress-info">
        <span>Overall Progress</span>
        <strong>{percentage}%</strong>
      </div>

      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{ width: `${percentage}%` }}
        ></div>
      </div>

      <p>{completed} of {total} tasks completed</p>

    </div>
  );
}

export default ProgressCard;
