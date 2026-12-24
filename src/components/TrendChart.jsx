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
          if (!chartArea) return 'rgba(102, 140, 113, 0.08)';
          const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          gradient.addColorStop(0, 'rgba(102, 140, 113, 0.18)');
          gradient.addColorStop(1, 'rgba(102, 140, 113, 0.015)');
          return gradient;
        },
        borderColor: '#668C71',
        borderWidth: 2.5,
        pointBackgroundColor: '#fffefa',
        pointBorderColor: '#315b46',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointHoverBackgroundColor: '#c6d86a',
        pointHoverBorderColor: '#18382d',
        pointHoverBorderWidth: 2,
        tension: 0.28,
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
        backgroundColor: '#202b27',
        borderColor: 'rgba(255,255,255,.2)',
        borderWidth: 1,
        titleColor: '#dce6d8',
        bodyColor: '#fffefa',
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
          color: '#727c72',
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
        grid: { color: 'rgba(32, 43, 39, 0.11)', drawTicks: false },
        ticks: {
          color: '#727c72',
          font: { family: 'IBM Plex Mono', size: 10 },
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
