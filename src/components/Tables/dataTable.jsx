import React, { useEffect, useState } from 'react';
import {
  styled,
  useTheme,
  Stack,
  TablePagination,
  useStepContext,
} from '@mui/material';
import PropTypes from 'prop-types';

const Table = styled('table')(({ theme }) => ({
  minWidth: '100%',
  width: '100%',
  borderCollapse: 'collapse',
  backgroundColor: theme.palette.secondary.light,
}));

const Head = styled('thead')(({ theme }) => ({
  backgroundColor: theme.palette.secondary.main,
  color: theme.palette.common.white,
}));

const Header = styled('th')(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  padding: '4px 10px',
  textAlign: 'left',
  fontSize: theme.typography.pxToRem(13),
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  '&:first-child': { borderLeft: 'none' },
  '&:last-child': { borderRight: 'none' },
}));

const Footer = styled('div')(({ theme }) => ({
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  boxSizing: 'border-box',
}));

const Row = styled('tr')(() => ({
  padding: '1px',
}));

const Data = styled('td')(({ theme }) => ({
  textTransform: 'uppercase',
  padding: '2px 10px',
  border: `1px solid ${theme.palette.divider}`,
  fontSize: theme.typography.pxToRem(13),
  fontWeight: theme.typography.fontWeightRegular,
  color: theme.palette.text.primary,
  backgroundColor: theme.palette.background.paper,
  whiteSpace: 'nowrap',
  '&:first-child': { borderLeft: 'none' },
  '&:last-child': { borderRight: 'none' },
}));

/**
 * Reusable DataTable component with sorting and pagination.
 *
 * @param {object} props - Component props.
 * @param {Array<object>} props.sourceData - The data to display in the table.
 * @param {Array<Column>} props.columnStructure - Configuration for table columns.
 * @param {boolean} [props.pagination=false] - Enables pagination.
 * @param {string} [props.headerBgColor] - Header background color.
 * @param {string} [props.headerFontColor] - Header font color.
 * @param {number} [props.currentPage=0] - Current page number (zero-based index).
 * @param {number} [props.totalPages=1] - Total number of pages.
 * @param {number} [props.totalDocs=10] - Total number of documents.
 * @param {Function} [props.onPageChange] - Function to handle page changes.
 * @param {Function} [props.onRowsPerPageChange] - Function to handle rows per page change.
 * @returns {JSX.Element} Rendered DataTable component.
 */

/**
 * @typedef {Object} Column
 * @property {string} dataIndex - The key in the row data object.
 * @property {string} title - The column header title.
 * @property {Function} [sort] - Optional sorting function `(a, b) => number`.
 * @property {Function} [render] - Function to customize rendering `(value, row, rowIndex) => JSX.Element`.
 */

const DataTable = ({
  sourceData = [],
  columnStructure,
  pagination = false,
  headerBgColor,
  headerFontColor,
  currentPage = 0,
  totalPages = 1,
  totalDocs = 10,
  onPageChange = (page) => {},
  onRowsPerPageChange = (rows) => {},
  rowsPerPage = null,
  loading = false,
}) => {
  const theme = useTheme();
  const [data, setData] = useState([...sourceData]);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: null });

  useEffect(() => {
    setData([...sourceData]);
  }, [sourceData]);

  const onSort = (column) => {
    if (!column.sort) return;

    let direction = 'ascending';
    if (
      sortConfig.key === column.dataIndex &&
      sortConfig.direction === 'ascending'
    ) {
      direction = 'descending';
    }

    const sortedData = [...sourceData].sort((a, b) =>
      direction === 'ascending' ? column.sort(a, b) : column.sort(b, a),
    );

    setSortConfig({ key: column.dataIndex, direction });
    setData([...sortedData]);
  };

  const handlePageChange = (_, page) => {
    if (page >= 0 && page < totalPages) onPageChange(page);
  };

  const handleRowsPerPageChange = (event) => {
    const newLimit = parseInt(event.target.value, 10);
    onRowsPerPageChange(newLimit);
  };

  return (
    <Stack
      style={{
        width: '100%',
        overflow: 'auto',
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
      }}
      className="hide-scrollbar"
    >
      <Table>
        <Head
          style={{
            backgroundColor: headerBgColor ?? theme.palette.secondary.light,
            color: headerFontColor ?? theme.palette.common.white,
          }}
        >
          <Row>
            {columnStructure.map((column, index) => (
              <Header key={column.dataIndex} onClick={() => onSort(column)}>
                {column.title}
                {column.sort && sortConfig.key === column.dataIndex && (
                  <span>
                    {sortConfig.direction === 'ascending' ? ' ▲' : ' ▼'}
                  </span>
                )}
              </Header>
            ))}
          </Row>
        </Head>
        <tbody>
          {data.length > 0 ? (
            data.map((row, rowIndex) => (
              <Row key={rowIndex}>
                {columnStructure.map((column) => (
                  <Data key={column.dataIndex}>
                    {column.render
                      ? column.render(row[column.dataIndex], row, rowIndex)
                      : row[column.dataIndex]}
                  </Data>
                ))}
              </Row>
            ))
          ) : (
            <tr>
              <Data
                colSpan={columnStructure.length}
                style={{ textAlign: 'center' }}
              >
                No data available
              </Data>
            </tr>
          )}
        </tbody>
      </Table>
      {pagination && (
        <Footer>
          <TablePagination
            nextIconButtonProps={{
              disabled: loading || currentPage === totalPages-1,
            }}
            backIconButtonProps={{ disabled: loading || currentPage <= 0 }}
            component="div"
            count={totalDocs}
            rowsPerPage={rowsPerPage}
            page={currentPage}
            onPageChange={handlePageChange}
            onRowsPerPageChange={handleRowsPerPageChange}
          />
        </Footer>
      )}
    </Stack>
  );
};

DataTable.propTypes = {
  sourceData: PropTypes.arrayOf(PropTypes.object).isRequired,
  columnStructure: PropTypes.arrayOf(
    PropTypes.shape({
      dataIndex: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
      sort: PropTypes.func, // Optional sorting function
      render: PropTypes.func, // Optional render function
    }),
  ).isRequired,
  pagination: PropTypes.bool,
  headerBgColor: PropTypes.string,
  headerFontColor: PropTypes.string,
  currentPage: PropTypes.number,
  totalPages: PropTypes.number,
  totalDocs: PropTypes.number,
  onPageChange: PropTypes.func,
  onRowsPerPageChange: PropTypes.func,
};

export default DataTable;
