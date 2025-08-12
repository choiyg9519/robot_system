// routes
import { PATH_DASHBOARD } from '../../../routes/paths';
// components
import SvgColor from '../../../components/svg-color';
import Iconify from '../../../components/iconify';

// ----------------------------------------------------------------------

const icon = (name: string) => (
  <SvgColor src={`/assets/icons/navbar/${name}.svg`} sx={{ width: 1, height: 1 }} />
);

const iconify = (name: string) => (
  <Iconify icon={name} sx={{ width: 1, height: 1 }} />
)

const ICONS = {
  user: icon('ic_user'),
  ecommerce: icon('ic_ecommerce'),
  analytics: icon('ic_analytics'),
  dashboard: icon('ic_dashboard'),
};

const ICONIFY = {
  item: iconify('material-symbols:wysiwyg'),
  order: iconify('ph:clipboard')

}

const navConfig = [
  // GENERAL
  // ----------------------------------------------------------------------
  {
    subheader: '실시간관제시스템',
    items: [
      { title: '로봇관제시스템', path: PATH_DASHBOARD.one, icon: ICONS.dashboard },
    ],
  },

  {
    subheader: '관리',
    items: [
      { title: '품목등록', path: PATH_DASHBOARD.two, icon: ICONIFY.item },
      { title: '작업지시서', path: PATH_DASHBOARD.three, icon: ICONIFY.order },
      { title: 'KPI', path: PATH_DASHBOARD.kpi, icon: ICONIFY.item },
      // { title: 'TEST', path: PATH_DASHBOARD.test, icon: ICONIFY.item }
    ],
  },

  // {
  //   subheader: '설정',
  //   items: [
  //     { title: '로그아웃', path: PATH_DASHBOARD.four, icon: ICONS.user },
  //   ],
  // },

];

export default navConfig;
