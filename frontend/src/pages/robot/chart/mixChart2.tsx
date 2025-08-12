import { useTheme } from '@mui/material/styles'
import Chart, { useChart } from '../../../components/chart'
import ko from 'apexcharts/dist/locales/ko.json'
import { useEffect, useState } from 'react'

export default function useBarChart(props: any) {
    const theme = useTheme()
    const [chartData, setChartData] = useState([])
    const [chartTime, setChartTime] = useState([])
    const [chartTitle, setChartTitle] = useState('')

    useEffect(() => {
        if (!!props.chartData) { setChartData(props.chartData) }
        if (!!props.chartTime) { setChartTime(props.chartTime) }
        if (!!props.chartTitle) { setChartTitle(props.chartTitle) }

    }, [props])


    const chartOptions = useChart({
        colors: [theme.palette.primary.main],
        chart: {
            defaultLocale: 'ko',
            locales: [ko]
        },
        stroke: {
            curve: 'straight'
        },
        title: {
            text: chartTitle,
            align: 'left'
        },
        xaxis: {
            type: 'datetime',
            categories: chartTime,
            labels: {
                datetimeUTC: false,
                datetimeFormatter: {
                    year: 'yyyy',
                    month: 'MM월',
                    day: 'dd일',
                    hour: ' HH시 '
                }
            }
        },
        yaxis: [
            {
                show: false
            }, {
            }, {
                opposite: true,
                max: 100,
                min: 0,
                tickAmount: 5,
            }, {
                show: false,
                opposite: true,
                max: 100,
                min: 0,
                tickAmount: 5,
            }
        ],
        tooltip: {
            x: {
                format: "MM월 dd일 HH시"
            }
        },
    });

    return <Chart type="line" series={chartData} options={chartOptions} width={"100%"} height={'100%'} />;
}