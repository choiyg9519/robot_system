// ----------------------------------------------------------------------

function path(root: string, sublink: string) {
  return `${root}${sublink}`;
}

const ROOTS_DASHBOARD = '/dashboard';

// ----------------------------------------------------------------------

export const PATH_AUTH = {
  login: '/login',
};

export const PATH_DASHBOARD = {
  root: ROOTS_DASHBOARD,
  one: path(ROOTS_DASHBOARD, '/one'),
  two: path(ROOTS_DASHBOARD, '/two'),
  three: path(ROOTS_DASHBOARD, '/three'),
  kpi: path(ROOTS_DASHBOARD, '/kpi'),
  four: path(ROOTS_DASHBOARD, '/logout'),
  test: path(ROOTS_DASHBOARD, '/test'),

  user: {
    root: path(ROOTS_DASHBOARD, '/user'),
    four: path(ROOTS_DASHBOARD, '/user/four'),
    five: path(ROOTS_DASHBOARD, '/user/five'),
    six: path(ROOTS_DASHBOARD, '/user/six'),
    seven: path(ROOTS_DASHBOARD, '/user/seven'),
  },

  group2: {
    root: path(ROOTS_DASHBOARD, '/group2'),
    eight: path(ROOTS_DASHBOARD, '/group2/eight'),
    nine: path(ROOTS_DASHBOARD, '/group2/nine'),
  },

  group3: {
    root: path(ROOTS_DASHBOARD, '/group3'),
    ten: path(ROOTS_DASHBOARD, '/group3/ten'),
    eleven: path(ROOTS_DASHBOARD, '/group3/eleven'),
  },

  group4: {
    root: path(ROOTS_DASHBOARD, '/group4'),
    twelve: path(ROOTS_DASHBOARD, '/group4/twelve'),
    thirteen: path(ROOTS_DASHBOARD, '/group4/thirteen'),
  },

  fourteen: path(ROOTS_DASHBOARD, '/fourteen'),
};
