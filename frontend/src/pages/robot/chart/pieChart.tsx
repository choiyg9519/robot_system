import { useTheme } from '@mui/material/styles'
import Chart, { useChart } from '../../../components/chart'
import { useEffect, useState } from 'react'

export default function useBarChart(props: any) {
    const theme = useTheme()
    const [chartData, setChartData] = useState([])
    const [chartLabel, setChartLabel] = useState([])
    const [chartTitle, setChartTitle] = useState('')

    useEffect(() => {
        if (!!props.chartData) { setChartData(props.chartData) }
        if (!!props.chartLabel) { setChartLabel(props.chartLabel) }
        if (!!props.chartTitle) { setChartTitle(props.chartTitle) }

    }, [props])

    const chartOptions = useChart({
        colors: [theme.palette.primary.main],
        chart: {
            // sparkline: { enabled: true }
        },
        labels: chartLabel,
        title: {
            text: chartTitle,
            align: 'left'
        },
        legend: {
            show: true,
            position: 'top',
            horizontalAlign: 'center',
            floating: true,
            offsetY: 0
        },
        plotOptions: {
            pie: {
                customScale: 0.9,
                donut: {
                    labels: {
                        total: {
                            label: '불량률',
                            formatter: function (w) {
                                return w.globals.seriesTotals[1]
                            }
                        }
                    }
                }
            }
        }
    });

    return (
        <>
            <Chart type="donut" series={chartData} options={chartOptions} width={"100%"} height={"100%"} />
        </>
    );
}