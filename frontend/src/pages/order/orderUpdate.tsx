import { MobileView, BrowserView } from 'react-device-detect'
import { forwardRef, ReactElement, Ref, useEffect, useState } from 'react'
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Slide, Grid, Stack, IconButton } from '@mui/material'
import { TransitionProps } from '@mui/material/transitions';
import ItemList from './itemList'
import { useAuthContext } from '../../auth/useAuthContext'
import moment from 'moment'
import axios from 'axios'

const Transition = forwardRef(function Transition(
    props: TransitionProps & {
        children: ReactElement<any, any>;
    },
    ref: Ref<unknown>,
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

export default function useItemRegister(props: any) {
    const [error, setError] = useState<any>([])
    const [open, setOpen] = useState(false);
    const [item, setItem] = useState<any>([])
    const [btnState, setBtnState] = useState(0)
    const [defaultData, setDefaultData] = useState<any>({})
    const [saveData, setSaveData] = useState<any>({})

    const { user } = useAuthContext()

    useEffect(() => {
        if (props.rows.length > 0) {
            setDefaultData(props.rows[0])
            setSaveData(props.rows[0])
            setBtnState(props.rows[0].or_state)
        }
    }, [props.rows, open])

    useEffect(() => {
        if (item.length > 0) {
            setSaveData({
                ...saveData,
                it_idx: item[0].it_idx,
                it_times: item[0].it_times,
                or_cnt: 0,
                or_auto_cnt: 0,
                or_good_cnt: defaultData.or_good_cnt || 0,
                or_bad_cnt: 0
            })
        } else {
            setSaveData({ ...saveData, it_idx: 0 })
        }
    }, [item])

    useEffect(() => {
        if (btnState == 0) {
            setSaveData({ ...saveData, or_start_time: defaultData.or_start_time })
        }

        setSaveData({ ...saveData, or_end_time: defaultData.or_end_time, or_cnt: defaultData.or_cnt, or_auto_cnt: defaultData.or_auto_cnt, or_bad_cnt: defaultData.or_bad_cnt, or_note: defaultData.or_note, or_state: btnState })

        setError([])

    }, [btnState, open])


    const handleClickOpen = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setSaveData(defaultData)
        setOpen(false);

    };

    const onBtnClick = (data: any) => {
        setBtnState(data)
    }

    const onChange = (e: any) => {
        let { id, value } = e.target
        setSaveData({ ...saveData, [id]: value })

        if (id == 'or_bad_cnt') {
            setSaveData({ ...saveData, or_good_cnt: saveData.or_cnt - value, or_bad_cnt: value })
        }
    }

    const onSaveClick = () => {
        let dataArr = new Array()
    // 예상 작업 시간 검증
    const startTime = new Date(saveData.or_em_start_time);
    const endTime = saveData.or_em_end_time ? new Date(saveData.or_em_end_time) : null;

    // endTime이 null이 아닐 경우에만 비교
    if (endTime && startTime >= endTime) {
        dataArr.push('예상작업시간설정이 올바르지 않거나 예상작업시간이'); // 시작 시간이 종료 시간보다 크거나 같은 경우
    }

    if (btnState == 1 || btnState == 2) {
        // 실제 작업 시간 검증
        const actualStartTime = new Date(saveData.or_start_time);
        const actualEndTime = saveData.or_end_time ? new Date(saveData.or_end_time) : null;

        // 종료 시간이 입력된 경우에만 검증
        if (actualEndTime && actualStartTime >= actualEndTime) {
            dataArr.push('작업시간설정이 올바르지 않거나 작업시간이'); // 실제 작업 시작 시간이 종료 시간보다 크거나 같은 경우
        }
    }
        if (saveData.or_name == '') {
            dataArr.push('작업지시명')
        }
        if (saveData.it_idx == 0) {
            dataArr.push('품목')
        }
        if (saveData.fa_idx == 0) {
            dataArr.push('생산설비')
        }
        if (saveData.or_worker == '') {
            dataArr.push('작업자')
        }
        if (saveData.or_em_start_time == '' || saveData.or_em_start_time == null) {
            dataArr.push('예상작업시작시간')
        }
        if (saveData.or_em_end_time == '' || saveData.or_em_end_time == null) {
            dataArr.push('예상작업종료시간')
        }

        if (btnState == 1) {
            if (saveData.or_start_time == '' || saveData.or_start_time == null) {
                dataArr.push('작업시작시간')
            }
        }

        if (btnState == 2) {
            if (saveData.or_start_time == '' || saveData.or_start_time == null) {
                dataArr.push('작업시작시간')
            }
            if (saveData.or_end_time == '' || saveData.or_end_time == null) {
                dataArr.push('작업종료시간')
            }
            if (saveData.or_cnt == '') {
                dataArr.push('입력생산수량')
            }
        }

        if (dataArr.length == 0) {
            let setting = Object.assign({}, saveData, { or_idx: props.id[0] })
            axios.put('/api/order', [setting]).then((res) => {
                props.setUpdate(!props.update)
                handleClose()
            })
        } else {
            setError(dataArr)
        }
    }

    const onSelectCount = () => {
        let dataArr = new Array()

        if (saveData.it_idx == 0) {
            dataArr.push('품목')
        }
        if (saveData.fa_idx == 0) {
            dataArr.push('생산설비')
        }
        if (saveData.or_start_time == '' || saveData.or_start_time == null) {
            dataArr.push('작업시작시간')
        }
        if (saveData.or_end_time == '' || saveData.or_end_time == null) {
            dataArr.push('작업종료시간')
        }
        if (dataArr.length == 0) {
            let setting = Object.assign({}, saveData)
            axios.post('/api/order/selectCount', [setting]).then((res) => {
                setSaveData({ ...saveData, or_auto_cnt: res.data[0].or_auto_cnt })
            })
        } else {
            setError(dataArr)
        }
    }

    return (
        <div>
            <Button variant="contained" color="warning" size="small" onClick={handleClickOpen} >
                작업지시수정
            </Button>

            {
                props.rows.length == 1
                    ? <Dialog
                        open={open}
                        TransitionComponent={Transition}
                        keepMounted
                        onClose={handleClose}
                        aria-describedby="alert-dialog-slide-description"
                        maxWidth="md"
                        fullWidth
                    >
                        <DialogTitle>{"작업지시서등록"}</DialogTitle>
                        <DialogContent >
                            <BrowserView>
                                <p style={customp} >작업지시서정보</p>
                                <Grid container columns={16}>
                                    <Grid sx={customColumn1} item xs={3}>작업지시명</Grid>
                                    <Grid sx={customRow1} item xs={5}>
                                        <input style={customInput1} id="or_name" onChange={onChange} value={saveData?.or_name || ''} />
                                    </Grid>
                                    <Grid sx={customColumn1} item xs={3}>작성자</Grid>
                                    <Grid sx={customRow4} item xs={5}>
                                        <input style={customInput2} id="or_writer" value={saveData.or_writer || ''} readOnly />
                                    </Grid>
                                </Grid>
                                <Grid container columns={16}>
                                    <Grid sx={customColumn2} item xs={3}>작성일자</Grid>
                                    <Grid sx={customRow3} item xs={13}>
                                        <input style={customInput2} id="or_write_time" value={saveData.or_write_time || ''} readOnly />
                                    </Grid>
                                </Grid>


                                <p style={customp}>품목</p>
                                <Grid container columns={16}>
                                    <Grid sx={customColumn1} item xs={3}>품목명</Grid>
                                    <Grid sx={customRow1} item xs={5}>
                                        <Stack direction="row" sx={{ height: '100%' }}>
                                            <input style={customInput2} id="it_name" value={item[0]?.it_name || ''} readOnly />
                                            <ItemList setItem={setItem} id={defaultData?.it_idx || ''} />
                                        </Stack>
                                    </Grid>
                                    <Grid sx={customColumn1} item xs={3}>규격</Grid>
                                    <Grid sx={customRow4} item xs={5}>
                                        <input style={customInput2} id="it_standard" value={item[0]?.it_standard || ''} readOnly />
                                    </Grid>
                                </Grid>
                                <Grid container columns={16}>
                                    <Grid sx={customColumn2} item xs={3}>단위</Grid>
                                    <Grid sx={customRow2} item xs={5}>
                                        <input style={customInput2} id="it_unit" value={item[0]?.it_unit || ''} readOnly />
                                    </Grid>
                                    <Grid sx={customColumn2} item xs={3}>배수</Grid>
                                    <Grid sx={customRow3} item xs={5}>
                                        <input style={customInput2} id="it_times" value={item[0]?.it_times || ''} readOnly />
                                    </Grid>
                                </Grid>


                                <p style={customp}>생산</p>
                                <Grid container columns={16}>
                                    <Grid sx={customColumn1} item xs={3}>생산설비</Grid>
                                    <Grid sx={customRow1} item xs={5}>
                                        <select style={customInput2} id="fa_idx" onChange={onChange} value={saveData.fa_idx || 0} >
                                            <option key={0} value={0}></option>
                                            {props.faList.map((i: any) => <option key={i.fa_idx} value={i.fa_idx}  >{i.fa_name}</option>)}
                                        </select>
                                    </Grid>
                                    <Grid sx={customColumn1} item xs={3}>작업자</Grid>
                                    <Grid sx={customRow4} item xs={5}>
                                        <input style={customInput1} id="or_worker" onChange={onChange} value={saveData.or_worker || ''} />
                                    </Grid>
                                </Grid>
                                <Grid container columns={16}>
                                    <Grid sx={customColumn2} item xs={3}>작업상태</Grid>
                                    <Grid sx={customRow3} item xs={13}>
                                        <Stack direction="row" spacing={0.5} justifyContent="flex-start">
                                            <Button
                                                size="small"
                                                variant={btnState == 0 ? 'soft' : 'text'}
                                                color="warning"
                                                onClick={() => onBtnClick(0)}
                                            >
                                                미진행
                                                </Button>
                                            <Button
                                                size="small"
                                                variant={btnState == 1 ? 'soft' : 'text'}
                                                color="primary"
                                                onClick={() => onBtnClick(1)}
                                            >
                                                작업시작
                                                </Button>
                                            <Button
                                                size="small"
                                                variant={btnState == 2 ? 'soft' : 'text'}
                                                color="error"
                                                onClick={() => onBtnClick(2)}
                                            >
                                                작업종료
                                        </Button>
                                        </Stack>
                                    </Grid>
                                </Grid>

                                <Grid container columns={16}>
                                    <Grid sx={customColumn2} item xs={3}>예상작업시작시간</Grid>
                                    <Grid sx={customRow2} item xs={5}>
                                        <Stack direction="row" sx={{ height: '100%' }}>
                                            <input type="datetime-local" style={customInput2} id="or_em_start_time" onChange={onChange} value={saveData.or_em_start_time || ''} />
                                        </Stack>
                                    </Grid>
                                    <Grid sx={customColumn2} item xs={3}>예상작업종료시간</Grid>
                                    <Grid sx={customRow3} item xs={5}>
                                        <Stack direction="row" sx={{ height: '100%' }}>
                                            <input type="datetime-local" style={customInput2} id="or_em_end_time" onChange={onChange} value={saveData.or_em_end_time || ''} />
                                        </Stack>
                                    </Grid>
                                </Grid>
                                {
                                    btnState == 1
                                        ? <>
                                            <Grid container columns={16}>
                                                <Grid sx={customColumn2} item xs={3}>작업시작시간</Grid>
                                                <Grid sx={customRow3} item xs={13}>
                                                    <Stack direction="row" sx={{ height: '100%' }}>
                                                        <input type="datetime-local" style={customInput2} id="or_start_time" onChange={onChange} value={saveData.or_start_time || ''} />
                                                    </Stack>
                                                </Grid>
                                            </Grid>
                                        </>
                                        : <></>
                                }
                                {
                                    btnState == 2
                                        ? <>
                                            <Grid container columns={16}>
                                                <Grid sx={customColumn2} item xs={3}>작업시작시간</Grid>
                                                <Grid sx={customRow2} item xs={5}>
                                                    <Stack direction="row" sx={{ height: '100%' }}>
                                                        <input type="datetime-local" style={customInput2} id="or_start_time" onChange={onChange} value={saveData.or_start_time || ''} />
                                                    </Stack>
                                                </Grid>
                                                <Grid sx={customColumn2} item xs={3}>작업종료시간</Grid>
                                                <Grid sx={customRow3} item xs={5}>
                                                    <Stack direction="row" sx={{ height: '100%' }}>
                                                        <input type="datetime-local" style={customInput2} id="or_end_time" onChange={onChange} value={saveData.or_end_time || ''} />
                                                    </Stack>
                                                </Grid>
                                            </Grid>
                                            <Grid container columns={16}>
                                                <Grid sx={customColumn2} item xs={3}>입력생산수량</Grid>
                                                <Grid sx={customRow2} item xs={5}>
                                                    <input type="number" style={customInput1} id="or_cnt" onChange={onChange} value={saveData.or_cnt || 0} />
                                                </Grid>
                                                <Grid sx={customColumn2} item xs={3}>자동생산수량</Grid>
                                                <Grid sx={customRow3} item xs={5}>
                                                    <Stack direction="row" sx={{ height: '100%' }}>
                                                        <input style={customInput2} id="or_auto_cnt" readOnly value={saveData.or_auto_cnt || ''} />
                                                        <IconButton
                                                            sx={{
                                                                borderRadius: 0,
                                                                backgroundColor: 'primary.main',
                                                                '&:hover': {
                                                                    backgroundColor: "primary.main"
                                                                }
                                                            }}
                                                            onClick={() => onSelectCount()}
                                                        >
                                                            <span style={{ fontSize: 'small', color: 'white' }}>조회</span>
                                                        </IconButton>
                                                    </Stack>
                                                </Grid>
                                            </Grid>

                                            <p style={customp}>검사내역</p>
                                            <Grid container columns={16}>
                                                <Grid sx={customColumn1} item xs={3}>정상수량</Grid>
                                                <Grid sx={customRow1} item xs={5}>
                                                <input style={customInput2} id="or_good_cnt"  value={saveData.or_good_cnt || 0} readOnly />
                                                </Grid>
                                                <Grid sx={customColumn1} item xs={3}>불량수량</Grid>
                                                <Grid sx={customRow4} item xs={5}>
                                                    <input type="number" style={customInput1} id="or_bad_cnt" onChange={onChange} value={saveData.or_bad_cnt || 0} />
                                                </Grid>
                                            </Grid>
                                            <Grid container columns={16}>
                                                <Grid sx={customColumn2} item xs={3}>비고</Grid>
                                                <Grid sx={customRow3} item xs={13}>
                                                    <input style={customInput1} id="or_note" onChange={onChange} value={saveData.or_note || ''} />
                                                </Grid>
                                            </Grid>
                                        </>
                                        : <></>
                                }
                                {
                                    error.length > 0
                                        ? <>
                                            <p style={customp}></p>
                                            <Grid container columns={16}>
                                                <Grid sx={customRow5} item xs={16}>{error.join(', ') + "이 입력되지 않았습니다"}</Grid>
                                            </Grid>
                                        </>
                                        : <></>

                                }
                            </BrowserView>
                            <MobileView>
                                <p style={customp} >작업지시서정보</p>
                                <Grid container columns={16}>
                                    <Grid sx={customColumn1} item xs={6}>작업지시명</Grid>
                                    <Grid sx={customRow4} item xs={10}>
                                        <input style={customInput1} id="or_name" onChange={onChange} value={saveData?.or_name || ''} />
                                    </Grid>
                                    <Grid sx={customColumn2} item xs={6}>작성자</Grid>
                                    <Grid sx={customRow3} item xs={10}>
                                        <input style={customInput2} id="or_writer" value={saveData.or_writer || ''} readOnly />
                                    </Grid>
                                </Grid>
                                <Grid container columns={16}>
                                    <Grid sx={customColumn2} item xs={6}>작성일자</Grid>
                                    <Grid sx={customRow3} item xs={10}>
                                        <input style={customInput2} id="or_write_time" value={saveData.or_write_time || ''} readOnly />
                                    </Grid>
                                </Grid>


                                <p style={customp}>품목</p>
                                <Grid container columns={16}>
                                    <Grid sx={customColumn1} item xs={6}>품목명</Grid>
                                    <Grid sx={customRow4} item xs={10}>
                                        <Stack direction="row" sx={{ height: '100%' }}>
                                            <input style={customInput2} id="it_name" value={item[0]?.it_name || ''} readOnly />
                                            <ItemList setItem={setItem} id={defaultData?.it_idx || ''} />
                                        </Stack>
                                    </Grid>
                                    <Grid sx={customColumn2} item xs={6}>규격</Grid>
                                    <Grid sx={customRow3} item xs={10}>
                                        <input style={customInput2} id="it_standard" value={item[0]?.it_standard || ''} readOnly />
                                    </Grid>
                                </Grid>
                                <Grid container columns={16}>
                                    <Grid sx={customColumn2} item xs={6}>단위</Grid>
                                    <Grid sx={customRow3} item xs={10}>
                                        <input style={customInput2} id="it_unit" value={item[0]?.it_unit || ''} readOnly />
                                    </Grid>
                                    <Grid sx={customColumn2} item xs={6}>배수</Grid>
                                    <Grid sx={customRow3} item xs={10}>
                                        <input style={customInput2} id="it_times" value={item[0]?.it_times || ''} readOnly />
                                    </Grid>
                                </Grid>


                                <p style={customp}>생산</p>
                                <Grid container columns={16}>
                                    <Grid sx={customColumn1} item xs={6}>생산설비</Grid>
                                    <Grid sx={customRow4} item xs={10}>
                                        <select style={customInput2} id="fa_idx" onChange={onChange} value={saveData.fa_idx || 0} >
                                            <option key={0} value={0}></option>
                                            {props.faList.map((i: any) => <option key={i.fa_idx} value={i.fa_idx}  >{i.fa_name}</option>)}
                                        </select>
                                    </Grid>
                                    <Grid sx={customColumn2} item xs={6}>작업자</Grid>
                                    <Grid sx={customRow3} item xs={10}>
                                        <input style={customInput1} id="or_worker" onChange={onChange} value={saveData.or_worker || ''} />
                                    </Grid>
                                </Grid>
                                <Grid container columns={16}>
                                    <Grid sx={customColumn2} item xs={6}>작업상태</Grid>
                                    <Grid sx={customRow3} item xs={10}>
                                        <Stack direction="row" spacing={0.5} justifyContent="flex-start">
                                            <Button
                                                size="small"
                                                variant={btnState == 0 ? 'soft' : 'text'}
                                                color="warning"
                                                onClick={() => onBtnClick(0)}
                                            >
                                                미진행
                                        </Button>
                                            <Button
                                                size="small"
                                                variant={btnState == 1 ? 'soft' : 'text'}
                                                color="primary"
                                                onClick={() => onBtnClick(1)}
                                            >
                                                작업시작
                                        </Button>
                                            <Button
                                                size="small"
                                                variant={btnState == 2 ? 'soft' : 'text'}
                                                color="error"
                                                onClick={() => onBtnClick(2)}
                                            >
                                                작업종료
                                        </Button>
                                        </Stack>
                                    </Grid>
                                </Grid>

                                <Grid container columns={16}>
                                    <Grid sx={customColumn2} item xs={6}>예상작업시작시간</Grid>
                                    <Grid sx={customRow3} item xs={10}>
                                        <Stack direction="row" sx={{ height: '100%' }}>
                                            <input type="datetime-local" style={customInput2} id="or_em_start_time" onChange={onChange} value={saveData.or_em_start_time || ''} />
                                        </Stack>
                                    </Grid>
                                    <Grid sx={customColumn2} item xs={6}>예상작업종료시간</Grid>
                                    <Grid sx={customRow3} item xs={10}>
                                        <Stack direction="row" sx={{ height: '100%' }}>
                                            <input type="datetime-local" style={customInput2} id="or_em_end_time" onChange={onChange} value={saveData.or_em_end_time || ''} />
                                        </Stack>
                                    </Grid>
                                </Grid>
                                {
                                    btnState == 1
                                        ? <>
                                            <Grid container columns={16}>
                                                <Grid sx={customColumn2} item xs={6}>작업시작시간</Grid>
                                                <Grid sx={customRow3} item xs={10}>
                                                    <Stack direction="row" sx={{ height: '100%' }}>
                                                        <input type="datetime-local" style={customInput2} id="or_start_time" onChange={onChange} value={saveData.or_start_time || ''} />
                                                    </Stack>
                                                </Grid>
                                            </Grid>
                                        </>
                                        : <></>
                                }
                                {
                                    btnState == 2
                                        ? <>
                                            <Grid container columns={16}>
                                                <Grid sx={customColumn2} item xs={6}>작업시작시간</Grid>
                                                <Grid sx={customRow3} item xs={10}>
                                                    <Stack direction="row" sx={{ height: '100%' }}>
                                                        <input type="datetime-local" style={customInput2} id="or_start_time" onChange={onChange} value={saveData.or_start_time || ''} />
                                                    </Stack>
                                                </Grid>
                                                <Grid sx={customColumn2} item xs={6}>작업종료시간</Grid>
                                                <Grid sx={customRow3} item xs={10}>
                                                    <Stack direction="row" sx={{ height: '100%' }}>
                                                        <input type="datetime-local" style={customInput2} id="or_end_time" onChange={onChange} value={saveData.or_end_time || ''} />
                                                    </Stack>
                                                </Grid>
                                            </Grid>
                                            <Grid container columns={16}>
                                                <Grid sx={customColumn2} item xs={6}>입력생산수량</Grid>
                                                <Grid sx={customRow3} item xs={10}>
                                                    <input type="number" style={customInput1} id="or_cnt" onChange={onChange} value={saveData.or_cnt || 0} />
                                                </Grid>
                                                <Grid sx={customColumn2} item xs={6}>자동생산수량</Grid>
                                                <Grid sx={customRow3} item xs={10}>
                                                    <Stack direction="row" sx={{ height: '100%' }}>
                                                        <input style={customInput2} id="or_auto_cnt" readOnly value={saveData.or_auto_cnt || 0} />
                                                        <IconButton
                                                            sx={{
                                                                borderRadius: 0,
                                                                backgroundColor: 'primary.main',
                                                                '&:hover': {
                                                                    backgroundColor: "primary.main"
                                                                }
                                                            }}
                                                            onClick={() => onSelectCount()}
                                                        >
                                                            <span style={{ fontSize: 'small', color: 'white' }}>조회</span>
                                                        </IconButton>
                                                    </Stack>
                                                </Grid>
                                            </Grid>

                                            <p style={customp}>검사내역</p>
                                            <Grid container columns={16}>
                                                <Grid sx={customColumn1} item xs={6}>정상수량</Grid>
                                                <Grid sx={customRow4} item xs={10}>
                                                    <input style={customInput2} id="or_good_cnt"  value={saveData.or_good_cnt || 0}  readOnly/>
                                                </Grid>
                                                <Grid sx={customColumn2} item xs={6}>불량수량</Grid>
                                                <Grid sx={customRow3} item xs={10}>
                                                    <input type="number" style={customInput1} id="or_bad_cnt" onChange={onChange} value={saveData.or_bad_cnt || 0} />
                                                </Grid>
                                            </Grid>
                                            <Grid container columns={16}>
                                                <Grid sx={customColumn2} item xs={6}>비고</Grid>
                                                <Grid sx={customRow3} item xs={10}>
                                                    <input style={customInput1} id="or_note" onChange={onChange} value={saveData.or_note || ''} />
                                                </Grid>
                                            </Grid>
                                        </>
                                        : <></>
                                }
                                {
                                    error.length > 0
                                        ? <>
                                            <p style={customp}></p>
                                            <Grid container columns={16}>
                                                <Grid sx={customRow5} item xs={16}>{error.join(', ') + "이 입력되지 않았습니다"}</Grid>
                                            </Grid>
                                        </>
                                        : <></>

                                }
                            </MobileView>
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={handleClose}>취소</Button>
                            <Button onClick={onSaveClick}>저장</Button>
                        </DialogActions>
                    </Dialog>
                    : <Dialog
                        open={open}
                        TransitionComponent={Transition}
                        keepMounted
                        onClose={handleClose}
                        aria-describedby="alert-dialog-slide-description"
                        maxWidth="xs"
                        fullWidth
                    >
                        <DialogTitle>{"오류"}</DialogTitle>
                        <DialogContent >
                            <Grid container sx={{ paddingBottom: '10px' }} >
                                <Grid item xs={12}>
                                    1개 이상의 행을 선택해야합니다.
                                </Grid>
                            </Grid>
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={handleClose} >취소</Button>
                        </DialogActions>
                    </Dialog>
            }

        </div>
    );
}

const customColumn1 = {
    backgroundColor: '#efefef',
    padding: '4px',
    paddingLeft: '8px',
    fontWeight: 600,
    border: '0.5px solid #cbcbcb'
}

const customColumn2 = {
    backgroundColor: '#efefef',
    padding: '4px',
    paddingLeft: '8px',
    fontWeight: 600,
    border: '0.5px solid #cbcbcb',
    borderTop: 0
}
const customRow1 = {
    borderTop: '0.5px solid #cbcbcb',
    borderBottom: '0.5px solid #cbcbcb',
}

const customRow2 = {
    borderBottom: '0.5px solid #cbcbcb',
}

const customRow3 = {
    borderRight: '0.5px solid #cbcbcb',
    borderBottom: '0.5px solid #cbcbcb',
}

const customRow4 = {
    border: '0.5px solid #cbcbcb',
    borderLeft: 0
}

const customRow5 = {
    border: 0,
    lineHeight: 1.5,
    fontSize: "1rem",
    fontFamily: "Public Sans, sans-serif",
    color: 'red'
}

const customp = {
    padding: '4px',
    paddingLeft: '8px',
    fontWeight: 600,
    color: 'black',
    margin: 0,
    marginTop: '8px'
}

const customInput1 = {
    width: '100%',
    height: '100%',
    border: 0,
    outline: 0,
    backgroundColor: 'lightyellow',
    lineHeight: 1.5,
    fontSize: "1rem",
    fontFamily: "Public Sans, sans-serif",
    color: '#637381'
}

const customInput2 = {
    width: '100%',
    height: '100%',
    border: 0,
    outline: 0,
    lineHeight: 1.5,
    fontSize: "1rem",
    fontFamily: "Public Sans, sans-serif",
    color: '#637381'
}