import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler
);

export default function TrendChart({ days, temperatureUnit = 'celsius' }) {
  const labels = days.map((day) =>
    new Date(`${day.date}T12:00:00`).toLocaleDateString('en-US', {
      weekday: 'short',
      day: 'numeric',
    })
  );

  const temps = days.map((day) => (
    temperatureUnit === 'fahrenheit' ? (day.temp * 9) / 5 + 32 : day.temp
  ));
  const finiteTemps = temps.filter(Number.isFinite);
  const minTemp = Math.floor(Math.min(...finiteTemps)) - 1;
  const maxTemp = Math.ceil(Math.max(...finiteTemps)) + 1;
  const unit = temperatureUnit === 'fahrenheit' ? 'F' : 'C';

  const data = {
    labels,
    datasets: [
      {
        label: `Daily mean (°${unit})`,
        data: temps,
        fill: true,
        backgroundColor: (context) => {
          const chart = context.chart;
          const { ctx, chartArea } = chart;
          if (!chartArea) return 'rgba(77, 47, 186, 0.08)';
          const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          gradient.addColorStop(0, 'rgba(77, 47, 186, 0.16)');
          gradient.addColorStop(1, 'rgba(77, 47, 186, 0.015)');
          return gradient;
        },
        borderColor: '#4D2FBA',
        borderWidth: 2.4,
        pointBackgroundColor: '#FFFFFF',
        pointBorderColor: '#4D2FBA',
        pointBorderWidth: 2.2,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointHoverBackgroundColor: '#D7F0F1',
        pointHoverBorderColor: '#350A7F',
        pointHoverBorderWidth: 2,
        tension: 0.34,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: { left: 3, right: 10, top: 10, bottom: 1 } },
    interaction: { intersect: false, mode: 'index' },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#350A7F',
        borderColor: 'rgba(255,255,255,.2)',
        borderWidth: 1,
        titleColor: '#D7F0F1',
        bodyColor: '#FFFFFF',
        padding: 11,
        displayColors: false,
        callbacks: {
          label: (context) => ` ${context.parsed.y.toFixed(1)}°${unit}`,
        },
      },
    },
    scales: {
      x: {
        border: { display: false },
        grid: { display: false },
        ticks: {
          color: '#796C9D',
          font: { family: 'DM Sans', size: 11, weight: '600' },
          maxRotation: 0,
          autoSkip: true,
          maxTicksLimit: 7,
        },
      },
      y: {
        min: minTemp,
        max: maxTemp,
        border: { display: false },
        grid: { color: 'rgba(77, 47, 186, 0.11)', drawTicks: false },
        ticks: {
          color: '#796C9D',
          font: { family: 'DM Mono', size: 10 },
          padding: 9,
          stepSize: 1,
          callback: (value) => `${Math.round(value)}°`,
        },
      },
    },
  };

  return (
    <section className="chart-section" aria-labelledby="trend-title">
      <div className="section-heading chart-section__heading">
        <div>
          <span className="section-kicker">Temperature pattern</span>
          <h3 id="trend-title">Through the week</h3>
        </div>
        <span className="chart-section__unit">Daily mean · °{unit}</span>
      </div>
      <div className="chart-wrapper">
        <Line data={data} options={options} aria-label="Temperature trend chart" />
      </div>
    </section>
  );
}
