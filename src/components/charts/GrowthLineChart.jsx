import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

function GrowthLineChart({ points, label = 'Value' }) {
  const data = {
    labels: points.map((point) => point.label),
    datasets: [
      {
        label,
        data: points.map((point) => Math.round(point.value)),
        fill: true,
        borderColor: '#0284c7',
        backgroundColor: 'rgba(14, 165, 233, 0.15)',
        tension: 0.3
      }
    ]
  };

  return (
    <Line
      data={data}
      options={{
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false } },
          y: { beginAtZero: true }
        }
      }}
    />
  );
}

export default GrowthLineChart;
