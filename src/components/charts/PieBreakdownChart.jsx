import {
  ArcElement,
  Chart as ChartJS,
  Legend,
  Tooltip as ChartTooltip
} from 'chart.js';
import { Pie } from 'react-chartjs-2';
import { useAppSettings } from '../../contexts/AppSettingsContext';

ChartJS.register(ArcElement, ChartTooltip, Legend);

function PieBreakdownChart({ principal, interest }) {
  const { t } = useAppSettings();

  const data = {
    labels: [t('principal'), t('interest')],
    datasets: [
      {
        label: 'Breakdown',
        data: [principal, interest],
        backgroundColor: ['#0ea5e9', '#fb7185'],
        borderWidth: 0
      }
    ]
  };

  return (
    <div className="mx-auto max-w-xs">
      <Pie data={data} options={{ plugins: { legend: { position: 'bottom' } } }} />
    </div>
  );
}

export default PieBreakdownChart;
