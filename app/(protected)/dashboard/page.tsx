'use client';
import { BreadCrumb } from 'primereact/breadcrumb';
import { Chart } from 'primereact/chart';
import { MenuItem } from 'primereact/menuitem';
import { useEffect, useState } from 'react';

const Dashboard = () => {
  const items: MenuItem[] = [{ label: 'Dashboard' }];
  const home: MenuItem = { icon: 'pi pi-home', url: '/' };
  
  const [chartData, setChartData] = useState({});
  const [chartOptions, setChartOptions] = useState({});

  useEffect(() => {
    const documentStyle = getComputedStyle(document.documentElement);
    const textColor = documentStyle.getPropertyValue('--text-color');
    const textColorSecondary = documentStyle.getPropertyValue(
      '--text-color-secondary'
    );
    const surfaceBorder = documentStyle.getPropertyValue('--surface-border');
    const data = {
      labels: ['Remote', 'Office', 'Manual', 'Fingerprint', 'Late'],
      datasets: [
        {
          type: 'bar',
          label: 'Remote',
          backgroundColor: documentStyle.getPropertyValue('--blue-500'),
          data: [50, 25, 12, 48, 90],
        },
        {
          type: 'bar',
          label: 'Office',
          backgroundColor: documentStyle.getPropertyValue('--green-500'),
          data: [21, 84, 24, 75, 37],
        },
        {
          type: 'bar',
          label: 'Manual',
          backgroundColor: documentStyle.getPropertyValue('--green-500'),
          data: [41, 52, 24, 74, 23],
        },
        {
          type: 'bar',
          label: 'Fingerprint',
          backgroundColor: documentStyle.getPropertyValue('--green-500'),
          data: [41, 52, 24, 74, 24],
        },
        {
          type: 'bar',
          label: 'Late',
          backgroundColor: documentStyle.getPropertyValue('--red-500'),
          data: [38, 18, 20, 74, 24],
        },
      ],
    };
    const options = {
      maintainAspectRatio: false,
      aspectRatio: 0.8,
      plugins: {
        tooltips: {
          mode: 'index',
          intersect: false,
        },
        legend: {
          labels: {
            color: textColor,
          },
        },
      },
      scales: {
        x: {
          stacked: true,
          ticks: {
            color: textColorSecondary,
          },
          grid: {
            color: surfaceBorder,
          },
        },
        y: {
          stacked: true,
          ticks: {
            color: textColorSecondary,
          },
          grid: {
            color: surfaceBorder,
          },
        },
      },
    };

    setChartData(data);
    setChartOptions(options);
  }, []);

  return (
    <>
      <BreadCrumb model={items} home={home} />
      <div className='grid  gap-10'>
        <div className='card'>
          <h2>Card System Report</h2>
          <Chart type='bar' data={chartData} options={chartOptions} />
        </div>
      </div>
    </>
  );
};

export default Dashboard;
