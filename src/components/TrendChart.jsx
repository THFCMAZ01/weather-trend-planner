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

  const data = {
    labels,
    datasets: [
      {
        label: `Daily mean (°${temperatureUnit === 'fahrenheit' ? 'F' : 'C'})`,
        data: temps,
        fill: true,
        backgroundColor: (context) => {
          const chart = context.chart;
          const { ctx, chartArea } = chart;
          if (!chartArea) return 'rgba(76, 157, 219, 0.12)';
          const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          gradient.addColorStop(0, 'rgba(76, 157, 219, 0.23)');
          gradient.addColorStop(1, 'rgba(76, 157, 219, 0.015)');
          return gradient;
        },
        borderColor: '#348BCB',
        borderWidth: 3,
        pointBackgroundColor: '#FFFFFF',
        pointBorderColor: '#348BCB',
        pointBorderWidth: 2.5,
        pointRadius: 4,
        pointHoverRadius: 7,
        pointHoverBackgroundColor: '#F1B86C',
        pointHoverBorderColor: '#FFFFFF',
        pointHoverBorderWidth: 2,
        tension: 0.38,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: { left: 4, right: 12, top: 10, bottom: 2 } },
    interaction: { intersect: false, mode: 'index' },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#173A5A',
        borderColor: 'rgba(255,255,255,.16)',
        borderWidth: 1,
        titleColor: '#CBE9FF',
        bodyColor: '#FFFFFF',
        padding: 12,
        displayColors: false,
        callbacks: {
          label: (context) => ` ${context.parsed.y.toFixed(1)}°${temperatureUnit === 'fahrenheit' ? 'F' : 'C'}`,
        },
      },
    },
    scales: {
      x: {
        border: { display: false },
        grid: { display: false },
        ticks: {
          color: '#7890A6',
          font: { family: 'Manrope', size: 11, weight: '600' },
          maxRotation: 0,
          autoSkip: true,
          maxTicksLimit: 7,
        },
      },
      y: {
        min: minTemp,
        max: maxTemp,
        border: { display: false },
        grid: { color: 'rgba(61, 105, 143, 0.11)', drawTicks: false },
        ticks: {
          color: '#7890A6',
          font: { family: 'DM Mono', size: 10 },
          padding: 10,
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
          <span className="section-heading__index">04 / TEMPERATURE PATTERN</span>
          <h3 id="trend-title">Follow the curve</h3>
        </div>
        <span className="chart-section__unit">DAILY MEAN · °{temperatureUnit === 'fahrenheit' ? 'F' : 'C'}</span>
      </div>
      <div className="chart-wrapper">
        <Line data={data} options={options} aria-label="Temperature trend chart" />
      </div>
    </section>
  );
}
