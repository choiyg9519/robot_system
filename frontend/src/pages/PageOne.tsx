import { Helmet } from 'react-helmet-async';
import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
// component 
import RobotTotal from './robot/robotTotal'
import RobotDetail from './robot/robotDetail'

export default function PageOne() {
  const [socketConnected, setSocketConnected] = useState(false);
  const [robotMove, setRobotMove] = useState([]); // 로봇 움직임
  const [faList, setFaList] = useState([]) //설비리스트
  const [todayData, setTodayData] = useState([]) //오늘 데이터 
  const [chartData, setChartData] = useState([]) //차트 데이터(시간당, 일별 생산량, 불량수량)
  const [id, setId] = useState(0) //창 화면

  const wsUrl = "ws://192.168.1.21:8001"
  let ws: any = useRef(null);

  useEffect(() => {
    axios.get('/api/robot').then((res) => {
      setFaList(res.data)

    })
  }, [])

  // 처음 불러올 데이터 조회
  useEffect(() => {
    if (faList.length > 0) {
      // 
      axios.post('/api/robot', faList).then((res) => { setTodayData(res.data) })
      axios.post('/api/robot/chart', faList).then((res) => { setChartData(res.data) })
    }
  }, [faList])

  useEffect(() => {
    if (!ws.current) {
      ws.current = new WebSocket(wsUrl)

      ws.current.onopen = () => {
        console.log("connected to " + wsUrl);
        setSocketConnected(true);
      };
      ws.current.onclose = (error: any) => {
        setSocketConnected(false);
        console.log("disconnect from " + wsUrl);
        console.log(error);
      };
      ws.current.onerror = (error: any) => {
        console.log("connection error " + wsUrl);
        console.log(error);
      };

      ws.current.onmessage = (evt: any) => {
        const data = evt.data
        if (data.includes('machinemove')) {
          const machinemove = data.split('/')
          const jsonData = JSON.parse(machinemove[1])

          if (jsonData.length > 0) {

            const moveData = jsonData.filter((i: any) => i.sensor.includes('축'))
            setRobotMove(moveData)
          }
        }
      }

      return () => {
        if (!ws.current) {
          ws.current.close()
        }
      }
    }
  }, [])

  const useInterval = (callback: any, delay: any) => {
    const savedCallback: any = useRef(null);

    useEffect(() => {
      savedCallback.current = callback;
    }, [callback]);

    useEffect(() => {
      const executeCallback = () => { savedCallback.current() }
      const timerId = setInterval(executeCallback, delay);

      return () => clearInterval(timerId);
    }, []);
  };

  // 5초 후 데이터 갱신
  useInterval(() => {
    if (faList.length > 0) {
      axios.post('/api/robot', faList).then((res) => { setTodayData(res.data) })
      axios.post('/api/robot/chart', faList).then((res) => { setChartData(res.data) })
    }
  }, 1000 * 5);


  useInterval(() => {
    if (socketConnected) {
      ws.current.send(`machinemove>>1`)
    }
  }, 1000);




  return (
    <>
      {id == 0
        ? <RobotTotal faList={faList} todayData={todayData} chartData={chartData} setId={setId} robotMove={robotMove} />
        : <RobotDetail faList={faList} todayData={todayData} chartData={chartData} setId={setId} id={id} robotMove={robotMove} />
      }

    </>
  );
}
