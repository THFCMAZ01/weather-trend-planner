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
          if (!chartArea) return 'rgba(100, 141, 160, 0.08)';
          const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          gradient.addColorStop(0, 'rgba(100, 141, 160, 0.18)');
          gradient.addColorStop(1, 'rgba(100, 141, 160, 0.015)');
          return gradient;
        },
        borderColor: '#648DA0',
        borderWidth: 2.4,
        pointBackgroundColor: '#FFFFFF',
        pointBorderColor: '#648DA0',
        pointBorderWidth: 2.2,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointHoverBackgroundColor: '#E8F0ED',
        pointHoverBorderColor: '#172A2D',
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
        backgroundColor: '#172A2D',
        borderColor: 'rgba(255,255,255,.2)',
        borderWidth: 1,
        titleColor: '#E8F0ED',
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
          color: '#687A79',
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
        grid: { color: 'rgba(23, 42, 45, 0.12)', drawTicks: false },
        ticks: {
          color: '#687A79',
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
