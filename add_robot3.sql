-- 3번 로봇 추가를 위한 SQL 스크립트

-- 1. 설비 정보에 3번 로봇 추가
INSERT INTO tb_facility_info (fa_idx, fa_name, fa_group) 
VALUES (3, '직교로봇3', 'robot') 
ON DUPLICATE KEY UPDATE fa_name = '직교로봇3';

-- 2. 3번 로봇을 위한 주소 정보 추가 (기존 1,2번과 동일한 패턴)
INSERT INTO tb_address_info (plc_idx, ad_function_code, ad_address, ad_info, ad_formula, ad_complement, ad_type, ad_mode) VALUES
-- Z축 관련
(3, '04', '496', 'z축_가수', '', 0, 'double', 'plc'),
(3, '04', '497', 'z축', '*0.01', 0, 'double', 'plc'),
-- X축 관련
(3, '04', '498', 'x축_가수', '', 0, 'double', 'plc'),
(3, '04', '499', 'x축', '*0.01', 0, 'double', 'plc'),
-- Y축 관련
(3, '04', '502', 'y축_가수', '', 0, 'double', 'plc'),
(3, '04', '503', 'y축', '*0.01', 0, 'double', 'plc'),
-- XS축 관련
(3, '04', '500', 'xs축_가수', '', 0, 'double', 'plc'),
(3, '04', '501', 'xs축', '*0.01', 0, 'double', 'plc'),
-- YS축 관련
(3, '04', '504', 'ys축_가수', '', 0, 'double', 'plc'),
(3, '04', '505', 'ys축', '*0.01', 0, 'double', 'plc'),
-- 취출횟수
(3, '03', '1791', '취출횟수', '', 0, 'word', 'plc'),
-- 생산수량
(3, '04', '725', '생산수량', '', 0, 'word', 'plc'),
-- 작동모드
(3, '03', '442', '작동모드', '', 0, 'word', 'plc');

-- 3. 센서 정보 확인 및 추가 (필요한 경우)
INSERT INTO tb_sensor_info (sn_name, sn_abbreviation, sn_unit) VALUES
('XS축', 'XS_AXIS', 'mm'),
('YS축', 'YS_AXIS', 'mm'),
('취출횟수', 'OUT_CNT', '회')
ON DUPLICATE KEY UPDATE sn_abbreviation = VALUES(sn_abbreviation);

-- 4. 3번 로봇을 위한 매칭 정보 추가
INSERT INTO tb_matching_list (fa_idx, plc_idx, sn_idx, plc_ad_idx, mt_mode)
SELECT 
    3 as fa_idx,
    3 as plc_idx,
    tsi.sn_idx,
    tai.ad_idx,
    'plc' as mt_mode
FROM tb_sensor_info tsi
CROSS JOIN tb_address_info tai
WHERE tai.plc_idx = 3
AND (
    (tsi.sn_name = '작동모드' AND tai.ad_info = '작동모드') OR
    (tsi.sn_name = '생산수량' AND tai.ad_info = '생산수량') OR
    (tsi.sn_name = 'X축' AND tai.ad_info = 'x축') OR
    (tsi.sn_name = 'Y축' AND tai.ad_info = 'y축') OR
    (tsi.sn_name = 'Z축' AND tai.ad_info = 'z축') OR
    (tsi.sn_name = 'XS축' AND tai.ad_info = 'xs축') OR
    (tsi.sn_name = 'YS축' AND tai.ad_info = 'ys축') OR
    (tsi.sn_name = '취출횟수' AND tai.ad_info = '취출횟수')
)
ON DUPLICATE KEY UPDATE mt_mode = 'plc';

-- 5. 3번 로봇을 위한 실시간 데이터 초기화
INSERT INTO tb_real_time_list (mt_idx, sn_data)
SELECT mt_idx, 0
FROM tb_matching_list
WHERE fa_idx = 3
ON DUPLICATE KEY UPDATE sn_data = 0; 