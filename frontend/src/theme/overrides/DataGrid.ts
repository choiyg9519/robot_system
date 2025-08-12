// import { Theme } from '@mui/material/styles';

// // ----------------------------------------------------------------------

// export default function DataGrid(theme: Theme) {
//   return {
//     MuiDataGrid: {
//       styleOverrides: {
//         root: {
//           borderRadius: 0,
//           border: `1px solid transparent`,
//           '& .MuiTablePagination-root': {
//             borderTop: 0,
//           },
//           '.MuiDataGrid-cell.MuiDataGrid-cell--editing:focus-within': {
//             outline: '1px dashed red',
//             boxShadow: 'none',
//             backgroundColor: 'lightyellow'
//           },
//           '.css-1ewui17-MuiInputBase-root-MuiDataGrid-editInputCell input': {
//             textAlign: 'center'
//           }
//         },
//         cell: {
//           borderBottom: `1px solid ${theme.palette.divider}`,
//         },
//         columnSeparator: {
//           color: theme.palette.divider,
//         },
//         toolbarContainer: {
//           padding: theme.spacing(2),
//           backgroundColor: theme.palette.background.neutral,
//           '& .MuiButton-root': {
//             marginRight: theme.spacing(1.5),
//             color: theme.palette.text.primary,
//             '&:hover': {
//               backgroundColor: theme.palette.action.hover,
//             },
//           },
//         },
//         paper: {
//           boxShadow: theme.customShadows.dropdown,
//         },
//         menu: {
//           '& .MuiPaper-root': {
//             boxShadow: theme.customShadows.dropdown,
//           },
//           '& .MuiMenuItem-root': {
//             ...theme.typography.body2,
//             '& .MuiListItemIcon-root': {
//               minWidth: 'auto',
//             },
//           },
//         },
//         panelFooter: {
//           padding: theme.spacing(2),
//           justifyContent: 'flex-end',
//           borderTop: `1px solid ${theme.palette.divider}`,
//           '& .MuiButton-root': {
//             '&:first-of-type': {
//               marginRight: theme.spacing(1.5),
//               color: theme.palette.text.primary,
//               '&:hover': {
//                 backgroundColor: theme.palette.action.hover,
//               },
//             },
//             '&:last-of-type': {
//               color: theme.palette.common.white,
//               backgroundColor: theme.palette.primary.main,
//               '&:hover': {
//                 backgroundColor: theme.palette.primary.dark,
//               },
//             },
//           },
//         },
//         filterForm: {
//           padding: theme.spacing(1.5, 0),
//           '& .MuiFormControl-root': {
//             margin: theme.spacing(0, 0.5),
//           },
//           '& .MuiInput-root': {
//             marginTop: theme.spacing(3),
//             '&::before, &::after': {
//               display: 'none',
//             },
//             '& .MuiNativeSelect-select, .MuiInput-input': {
//               ...theme.typography.body2,
//               padding: theme.spacing(0.75, 1),
//               borderRadius: theme.shape.borderRadius,
//               backgroundColor: theme.palette.background.neutral,
//             },
//             '& .MuiSvgIcon-root': {
//               right: 4,
//             },
//           },
//         },

//       },
//     },
//   };
// }

import { Theme } from '@mui/material/styles';

// ----------------------------------------------------------------------

export default function DataGrid(theme: Theme) {
  return {
    MuiDataGrid: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          border: `1px solid ${theme.palette.divider}`,
          '& .MuiTablePagination-root': {
            borderTop: 0,
          },
          '.MuiDataGrid-cell.MuiDataGrid-cell--editing:focus-within': {
            outline: '1px dashed red',
            boxShadow: 'none',
            backgroundColor: 'lightyellow',
          },
          '.css-1ewui17-MuiInputBase-root-MuiDataGrid-editInputCell input': {
            textAlign: 'center',
          },
          '.MuiDataGrid-booleanCell[data-value="true"]': {
            color: theme.palette.text.primary,
          },
          '.MuiDataGrid-booleanCell[data-value="false"]': {
            color: theme.palette.text.primary,
          },
          '.MuiDataGrid-cell:focus': {
            backgroundColor: theme.palette.success.lighter,
          },
        },
        cell: {
          borderBottom: `1px solid ${theme.palette.divider}`,
          whiteSpace: 'normal',
          wordWrap: 'break-word',
          textAlign: 'center',
          padding: '2px', // Added padding to cells
          borderRight: `1px solid ${theme.palette.divider}`, // Added border to right of cells
        },
        columnSeparator: {
          color: theme.palette.divider,
        },
        columnHeaders: {

          borderBottom: `1px solid ${theme.palette.divider}`, // Thicker bottom border for headers
          borderRadius: 0,
          fontWeight: 'bold', // Added bold text for headers
          textAlign: 'center', // Centered text in headers
        },
        footerContainer: {
          borderTop: `2px solid ${theme.palette.divider}`, // Added border to top of footer
          backgroundColor: '#f5f5f5', // Match the background color to the headers
          "& > td > div": {
            height: 20,
            minHeight: 20,
          },
          height: 20,
        },
        toolbarContainer: {
          padding: theme.spacing(2),
          backgroundColor: theme.palette.background.neutral,
          '& .MuiButton-root': {
            marginRight: theme.spacing(1.5),
            color: theme.palette.text.primary,
            '&:hover': {
              backgroundColor: theme.palette.action.hover,
            },
          },
        },
        paper: {
          boxShadow: theme.customShadows.dropdown,
        },
        menu: {
          '& .MuiPaper-root': {
            boxShadow: theme.customShadows.dropdown,
          },
          '& .MuiMenuItem-root': {
            ...theme.typography.body2,
            '& .MuiListItemIcon-root': {
              minWidth: 'auto',
            },
          },
        },
        panelFooter: {
          padding: theme.spacing(2),
          justifyContent: 'flex-end',
          borderTop: `1px solid ${theme.palette.divider}`,
          '& .MuiButton-root': {
            '&:first-of-type': {
              marginRight: theme.spacing(1.5),
              color: theme.palette.text.primary,
              '&:hover': {
                backgroundColor: theme.palette.action.hover,
              },
            },
            '&:last-of-type': {
              color: theme.palette.common.white,
              backgroundColor: theme.palette.primary.main,
              '&:hover': {
                backgroundColor: theme.palette.primary.dark,
              },
            },
          },
        },
        filterForm: {
          '& .MuiFormControl-root': {
            margin: theme.spacing(0, 0.5),
          },
          '& .MuiInput-root': {
            '&::before, &::after': {
              display: 'none',
            },
            '& .MuiNativeSelect-select, .MuiInput-input': {
              ...theme.typography.body2,
              padding: theme.spacing(0.75, 1),
              borderRadius: theme.shape.borderRadius,
              backgroundColor: theme.palette.background.neutral,
            },
            '& .MuiSvgIcon-root': {
              right: 4,
            },
          },
        },
      },
    },
  };
}
